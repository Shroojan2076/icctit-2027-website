import { Request, Response } from 'express';
import { z } from 'zod';
import fs from 'fs';
import { prisma } from '../config/db';

const proposalSchema = z.object({
  proposalType: z.enum(['TUTORIAL', 'SPECIAL_SESSION']),
  title: z.string().min(3, 'Title is required (minimum 3 characters)'),
  presenterNames: z.string().min(2, 'Presenter / Organizer name(s) required'),
  presenterEmail: z.string().email('Valid presenter email required'),
  affiliations: z.string().min(2, 'Affiliations required'),
  abstract: z.string().min(20, 'Abstract must be at least 20 characters'),
  objectives: z.string().optional(),
  intendedAudience: z.string().optional(),
  outline: z.string().optional(),
  biography: z.string().optional(),
  pastAttendeesCount: z.string().optional(),
  speakerWebpageUrl: z.string().url().optional().or(z.literal('')),
  institutionsList: z.string().optional() // JSON array or comma separated
});

export const submitProposal = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'A PDF proposal document is required (max 10MB).'
      });
    }

    const pdfSignature = Buffer.alloc(5);
    const fd = fs.openSync(req.file.path, 'r');
    let bytesRead = 0;
    try {
      bytesRead = fs.readSync(fd, pdfSignature, 0, 5, 0);
    } finally {
      fs.closeSync(fd);
    }
    if (bytesRead !== 5 || pdfSignature.toString('ascii') !== '%PDF-') {
      fs.unlink(req.file.path, () => undefined);
      return res.status(400).json({ success: false, message: 'The uploaded document is not a valid PDF file.' });
    }

    const validatedData = proposalSchema.parse(req.body);

    // Parse institutionsList
    let parsedInstitutions: string[] = [];
    if (validatedData.institutionsList) {
      try {
        parsedInstitutions = JSON.parse(validatedData.institutionsList);
      } catch {
        parsedInstitutions = validatedData.institutionsList
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
      }
    }

    // Enforce Special Session Rule: Must consist of papers / representation from at least three different institutions
    if (validatedData.proposalType === 'SPECIAL_SESSION') {
      const distinctInstitutions = Array.from(new Set(parsedInstitutions.map(i => i.toLowerCase().trim())));
      if (distinctInstitutions.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Governance Rule Violation: Special Session proposals must represent or involve at least three (3) distinct institutions.',
          details: {
            providedCount: distinctInstitutions.length,
            requiredMinimum: 3,
            institutions: parsedInstitutions
          }
        });
      }
    }

    const pdfRelativePath = `/uploads/proposals/${req.file.filename}`;

    const submissionData = {
      proposalType: validatedData.proposalType,
      title: validatedData.title,
      presenterNames: validatedData.presenterNames,
      presenterEmail: validatedData.presenterEmail,
      affiliations: validatedData.affiliations,
      abstract: validatedData.abstract,
      objectives: validatedData.objectives || null,
      intendedAudience: validatedData.intendedAudience || null,
      outline: validatedData.outline || null,
      biography: validatedData.biography || null,
      pastAttendeesCount: validatedData.pastAttendeesCount || null,
      speakerWebpageUrl: validatedData.speakerWebpageUrl || null,
      institutionsList: parsedInstitutions,
      pdfFilePath: pdfRelativePath,
      status: 'SUBMITTED' as const
    };

    const record = await prisma.proposalSubmission.create({
      data: submissionData
    });

    return res.status(201).json({
      success: true,
      message: `Your ${validatedData.proposalType === 'TUTORIAL' ? 'Tutorial' : 'Special Session'} proposal has been successfully submitted! A copy has been logged with the ICCTIT 2027 organizing committee.`,
      data: {
        proposalId: record.id,
        title: record.title,
        proposalType: record.proposalType,
        status: record.status,
        submittedAt: record.createdAt,
        pdfUrl: record.pdfFilePath
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error in proposal submission',
        errors: error.errors
      });
    }
    console.error('Proposal submission error:', error);
    return res.status(error?.code?.startsWith?.('P1') ? 503 : 500).json({
      success: false,
      message: error?.code?.startsWith?.('P1')
        ? 'Proposal submission is temporarily unavailable because the database cannot be reached. Please retry.'
        : 'Failed to submit proposal. Please retry or contact the conference organizers.'
    });
  }
};
