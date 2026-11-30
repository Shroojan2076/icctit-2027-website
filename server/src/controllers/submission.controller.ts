import { Request, Response } from 'express';
import { z } from 'zod';
import { validateCameraReadyZip } from '../services/zipValidatorService';
import { createReceiptPdfBytes } from '../services/pdfGeneratorService';
import { prisma } from '../config/db';
import { Prisma } from '@prisma/client';
import fs from 'fs';

export const submitCameraReady = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your camera-ready ZIP archive.'
      });
    }

    const submissionInput = z.object({
      cmtPaperId: z.string().trim().min(1).max(80),
      registrationNumber: z.string().trim().max(80).optional().default(''),
      authors: z.string().trim().max(1000).optional().default(''),
      similarityIndex: z.coerce.number().min(0).max(100).default(0)
    }).safeParse(req.body);

    if (!submissionInput.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid camera-ready submission details.',
        errors: submissionInput.error.errors
      });
    }

    const { cmtPaperId, registrationNumber, authors, similarityIndex } = submissionInput.data;
    const simIndexNum = similarityIndex;
    // Similarity thresholds and page limits are not part of the published ICCTIT 2027 data yet.
    // Run structural ZIP inspection only; official compliance checks remain pending.
    //
    const validationResult = await validateCameraReadyZip(req.file.path, req.file.originalname);

    const submissionRecord = await prisma.cameraReadySubmission.create({
      data: {
        cmtPaperId: cmtPaperId.trim(),
        registrationNumber: registrationNumber || null,
        authors: authors || null,
        sourceFormat: validationResult.sourceType || 'UNKNOWN',
        similarityIndex: simIndexNum,
        zipFilename: req.file.originalname,
        zipPath: `/uploads/submissions/${req.file.filename}`,
        pdfFilename: validationResult.pdfFilename,
        pageCount: validationResult.pageCount,
        validationResult: validationResult as unknown as Prisma.InputJsonValue,
        status: 'STRUCTURE_CHECKED',
        ecfStatus: 'PENDING_OFFICIAL_REVIEW'
      }
    });

    return res.status(201).json({
      success: true,
      message: `Camera-ready package received. Structural checks found a ${validationResult.pageCount}-page PDF and ${validationResult.sourceType} source file. Official manuscript compliance requirements are pending.`,
      data: submissionRecord
    });
  } catch (err: any) {
    if (req.file?.path) fs.unlink(req.file.path, () => undefined);
    console.error('Camera ready submission failed:', err);
    if (err?.code?.startsWith?.('P1')) {
      return res.status(503).json({ success: false, message: 'Camera-ready submission is temporarily unavailable because the database cannot be reached. Please retry.' });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'Validation error while inspecting camera-ready ZIP archive.'
    });
  }
};

export const requestVisaLetter = async (_req: Request, res: Response) => {
  // An official visa support letter must only be issued after the organizing
  // committee confirms the delegate's registration and identity. The current
  // application has no approval workflow for that verification, so never
  // manufacture a letter or imply that an unverified request was approved.
  return res.status(503).json({
    success: false,
    message: 'Automated visa-letter issuance is not available yet. Please contact the ICCTIT 2027 organizing committee for manual verification and assistance.'
  });
};

export const lookupAuthor = async (req: Request, res: Response) => {
  try {
    const { query } = req.query;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, message: 'Search query (email, paper ID, or transaction ID) is required.' });
    }

    const q = query.toLowerCase().trim();

    const [matchedVerifications, matchedRazorpay, matchedSubmissions] = await Promise.all([
      prisma.paymentVerification.findMany({
        where: { OR: [
          { email: { equals: q, mode: 'insensitive' } },
          { cmtPaperId: { equals: q, mode: 'insensitive' } },
          { paytmTransactionId: { equals: q, mode: 'insensitive' } }
        ] }, orderBy: { createdAt: 'desc' }, take: 20,
        select: { id: true, fullName: true, email: true, cmtPaperId: true, paytmTransactionId: true, totalPaidAmount: true, currency: true, verified: true, createdAt: true }
      }),
      prisma.razorpayOrder.findMany({
        where: { OR: [
          { email: { equals: q, mode: 'insensitive' } },
          { cmtPaperId: { equals: q, mode: 'insensitive' } },
          { registrationId: { equals: q, mode: 'insensitive' } }
        ] }, orderBy: { createdAt: 'desc' }, take: 20,
        select: { registrationId: true, fullName: true, email: true, category: true, cmtPaperId: true, pricing: true, status: true, createdAt: true }
      }),
      prisma.cameraReadySubmission.findMany({
        where: { OR: [
          { cmtPaperId: { equals: q, mode: 'insensitive' } },
          { registrationNumber: { equals: q, mode: 'insensitive' } }
        ] }, orderBy: { submittedAt: 'desc' }, take: 20,
        select: { cmtPaperId: true, registrationNumber: true, zipFilename: true, sourceFormat: true, pageCount: true, similarityIndex: true, status: true, ecfStatus: true, submittedAt: true }
      })
    ]);

    return res.json({
      success: true,
      data: {
        verifications: matchedVerifications,
        razorpayOrders: matchedRazorpay,
        cameraReadySubmissions: matchedSubmissions
      }
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const downloadReceipt = async (req: Request, res: Response) => {
  try {
    const { id } = req.query;
    if (!id || typeof id !== 'string' || id.length > 64) {
      return res.status(400).json({ success: false, message: 'A valid registration ID is required.' });
    }

    const order = await prisma.razorpayOrder.findUnique({ where: { registrationId: id } });
    if (!order || order.status !== 'PAID' || !order.razorpayPaymentId) {
      return res.status(404).json({ success: false, message: 'No confirmed paid registration was found for this ID.' });
    }

    const pdf = await createReceiptPdfBytes({
      registrationId: order.registrationId,
      fullName: order.fullName,
      email: order.email,
      category: order.category,
      totalAmount: order.totalPayable,
      currency: order.currency,
      paymentRef: order.razorpayPaymentId
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="ICCTIT-2027-Receipt-${order.registrationId}.pdf"`);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).send(Buffer.from(pdf));
  } catch (err: any) {
    console.error('Receipt lookup failed:', err);
    return res.status(503).json({ success: false, message: 'Receipt service is temporarily unavailable.' });
  }
};
