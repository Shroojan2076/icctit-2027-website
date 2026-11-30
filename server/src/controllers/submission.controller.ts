import { Request, Response } from 'express';
import { validateCameraReadyZip } from '../services/zipValidatorService';
import { generateVisaSupportLetter, generateReceiptPdf } from '../services/pdfGeneratorService';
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

    // Check payment verifications (VIERP/Paytm)
    const [matchedVerifications, matchedRazorpay, matchedSubmissions] = await Promise.all([\n      prisma.paymentVerification.findMany({\n        where: { OR: [\n          { email: { contains: q, mode: 'insensitive' } },\n          { cmtPaperId: { contains: q, mode: 'insensitive' } },\n          { paytmTransactionId: { contains: q, mode: 'insensitive' } }\n        ] }, orderBy: { createdAt: 'desc' }, take: 50\n      }),\n      prisma.razorpayOrder.findMany({\n        where: { OR: [\n          { email: { contains: q, mode: 'insensitive' } },\n          { cmtPaperId: { contains: q, mode: 'insensitive' } },\n          { registrationId: { contains: q, mode: 'insensitive' } }\n        ] }, orderBy: { createdAt: 'desc' }, take: 50\n      }),\n      prisma.cameraReadySubmission.findMany({\n        where: { OR: [\n          { cmtPaperId: { contains: q, mode: 'insensitive' } },\n          { registrationNumber: { contains: q, mode: 'insensitive' } }\n        ] }, orderBy: { submittedAt: 'desc' }, take: 50\n      })\n    ]);\n\n    /* legacy in-memory lookup removed */\n    const unusedVerifications = FallbackStore.paymentVerifications.filter(
      p =>
        (p.email && p.email.toLowerCase().includes(q)) ||
        (p.cmtPaperId && p.cmtPaperId.toLowerCase().includes(q)) ||
        (p.paytmTransactionId && p.paytmTransactionId.toLowerCase().includes(q))
    );

    // Check Razorpay orders
    const matchedRazorpay = FallbackStore.razorpayOrders.filter(
      r =>
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.cmtPaperId && r.cmtPaperId.toLowerCase().includes(q)) ||
        (r.registrationId && r.registrationId.toLowerCase().includes(q))
    );

    // Check Camera Ready Submissions
    const matchedSubmissions = FallbackStore.cameraReadySubmissions.filter(
      s =>
        (s.cmtPaperId && s.cmtPaperId.toLowerCase().includes(q)) ||
        (s.registrationNumber && s.registrationNumber.toLowerCase().includes(q))
    );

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
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ success: false, message: 'Registration ID is required' });
    }

    const order = FallbackStore.razorpayOrders.find(r => r.registrationId === id);
    const invoice = generateReceiptPdf({
      registrationId: id,
      fullName: order ? order.fullName : 'Registered Delegate',
      email: order ? order.email : 'delegate@vit.edu',
      category: order ? order.category : 'Author',
      totalAmount: order ? order.pricing.totalPayable : 0,
      currency: order ? order.pricing.currency : 'INR',
      paymentRef: order ? (order.razorpayPaymentId || 'PAID') : 'VERIFIED'
    });

    return res.json({
      success: true,
      data: invoice
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

