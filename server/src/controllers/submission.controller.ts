import { Request, Response } from 'express';
import { validateCameraReadyZip } from '../services/zipValidatorService';
import { generateVisaSupportLetter, createReceiptPdfBytes } from '../services/pdfGeneratorService';
import { prisma } from '../config/db';
import { Prisma } from '@prisma/client';

export const submitCameraReady = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your camera-ready ZIP archive.'
      });
    }

    const { cmtPaperId, registrationNumber, authors, similarityIndex, sourceFormat } = req.body;

    if (!cmtPaperId) {
      return res.status(400).json({
        success: false,
        message: 'Microsoft CMT Paper ID is required.'
      });
    }

    const simIndexNum = Number(similarityIndex || 0);
    // Similarity thresholds and page limits are not part of the published ICCTIT 2027 data yet.
    // Run structural ZIP inspection only; official compliance checks remain pending.
    //
    const validationResult = await validateCameraReadyZip(req.file.path, req.file.originalname);

    const submissionRecord = await prisma.cameraReadySubmission.create({
      data: {
        cmtPaperId: cmtPaperId.trim(),
        registrationNumber: registrationNumber || null,
        authors: authors || null,
        sourceFormat: sourceFormat || validationResult.sourceType,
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
    console.error('Camera ready submission validation failed:', err.message);
    return res.status(400).json({
      success: false,
      message: err.message || 'Validation error while inspecting camera-ready zip archive.'
    });
  }
};

export const requestVisaLetter = async (req: Request, res: Response) => {
  try {
    const { fullName, passportNumber, institution, country, paperTitle, paperId } = req.body;

    if (!fullName || !passportNumber || !country) {
      return res.status(400).json({
        success: false,
        message: 'Full Name, Passport Number, and Country are required for official Visa Support Letter issuance.'
      });
    }

    const letter = generateVisaSupportLetter({
      fullName,
      passportNumber,
      institution: institution || 'Academic Institution',
      country,
      paperTitle: paperTitle || 'ICCTIT 2027 Conference Paper',
      paperId: paperId || 'N/A'
    });

    return res.status(200).json({
      success: true,
      message: 'ICCTIT 2027 visa support letter generated successfully.',
      data: letter
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Error generating Visa Support Letter.'
    });
  }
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
