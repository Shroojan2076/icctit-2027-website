import { Request, Response } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { randomBytes, createHmac, timingSafeEqual } from 'crypto';
import Razorpay from 'razorpay';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { calculateRegistrationPricing } from '../services/pricingService';
import { generateReceiptPdf } from '../services/pdfGeneratorService';

const verifyPaymentSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  cmtPaperId: z.string().trim().max(80).optional(),
  isVitStudent: z.preprocess(val => val === 'true' || val === true, z.boolean()).default(false),
  prnNumber: z.string().trim().max(80).optional(),
  tierId: z.coerce.number().int().positive(),
  coAuthorsCount: z.coerce.number().int().min(0).max(10).default(0),
  currency: z.enum(['INR', 'USD']).default('INR'),
  totalPaidAmount: z.coerce.number().int().positive(),
  paytmTransactionId: z.string().trim().min(5).max(120)
});

const createOrderSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(32).optional().default(''),
  affiliation: z.string().trim().max(200).optional().default(''),
  category: z.enum([
    'STUDENT_IEEE',
    'STUDENT_NON_IEEE',
    'PROFESSIONAL_IEEE',
    'PROFESSIONAL_NON_IEEE',
    'INDUSTRY',
    'ATTENDEE'
  ]),
  delegateType: z.enum(['INDIAN_INR', 'INTERNATIONAL_USD']).default('INDIAN_INR'),
  cmtPaperId: z.string().trim().max(80).optional().default(''),
  paperTitle: z.string().trim().max(300).optional().default(''),
  ieeeMembershipNumber: z.string().trim().max(80).optional().default(''),
  coAuthorCount: z.coerce.number().int().min(0).max(5).default(0)
}).superRefine((input, ctx) => {
  if (input.category !== 'ATTENDEE' && !input.cmtPaperId.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cmtPaperId'],
      message: 'Microsoft CMT Paper ID is required for author registration.'
    });
  }
  if (input.category.includes('IEEE') && !input.ieeeMembershipNumber.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['ieeeMembershipNumber'],
      message: 'IEEE membership number is required for IEEE member registration.'
    });
  }
});

const razorpayVerificationSchema = z.object({
  registrationId: z.string().trim().min(8).max(64),
  razorpay_order_id: z.string().trim().min(8).max(64),
  razorpay_payment_id: z.string().trim().min(8).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/i)
});

const ensureDatabase = async () => {
  await prisma.$queryRaw`SELECT 1`;
};

const tierLookup: Record<string, { participantType: string; isIeeeMember: boolean }> = {
  STUDENT_IEEE: { participantType: 'STUDENT', isIeeeMember: true },
  STUDENT_NON_IEEE: { participantType: 'STUDENT', isIeeeMember: false },
  PROFESSIONAL_IEEE: { participantType: 'PROFESSIONAL', isIeeeMember: true },
  PROFESSIONAL_NON_IEEE: { participantType: 'PROFESSIONAL', isIeeeMember: false },
  INDUSTRY: { participantType: 'ATTENDEE', isIeeeMember: false },
  ATTENDEE: { participantType: 'ATTENDEE', isIeeeMember: false }
};

const calculateDatabasePricing = async (input: {
  category: string;
  delegateType: 'INDIAN_INR' | 'INTERNATIONAL_USD';
  coAuthorCount?: number;
  paymentChannel?: 'RAZORPAY' | 'VIERP_PAYTM';
}) => {
  const lookup = tierLookup[input.category];
  if (!lookup) throw new Error('Please select a valid registration category.');
  const tier = await prisma.registrationTier.findFirst({ where: lookup });
  if (!tier) throw new Error('The selected registration fee tier is not configured. Please contact the organizers.');
  return calculateRegistrationPricing({
    ...input,
    tierOverride: {
      indianBaseFeeInr: tier.indianBaseFeeInr,
      gstPercent: tier.gstPercent,
      indianTotalFeeInr: tier.indianTotalFeeInr,
      memberCategory: tier.memberCategory
    }
  });
};

const buildPaymentResponse = (order: {
  registrationId: string;
  fullName: string;
  email: string;
  category: string;
  currency: string;
  totalPayable: number;
  razorpayPaymentId: string;
}) => ({
  registrationId: order.registrationId,
  paymentId: order.razorpayPaymentId,
  status: 'PAID',
  invoice: generateReceiptPdf({
    registrationId: order.registrationId,
    fullName: order.fullName,
    email: order.email,
    category: order.category,
    totalAmount: order.totalPayable,
    currency: order.currency,
    paymentRef: order.razorpayPaymentId
  })
});

export const verifyPayment = async (req: Request, res: Response) => {
  let receiptFilePath: string | null = null;
  try {
    const validatedData = verifyPaymentSchema.parse(req.body);

    if (req.file) {
      receiptFilePath = `/uploads/proposals/${req.file.filename}`;
    }

    await ensureDatabase();
    const record = await prisma.paymentVerification.create({
      data: {
        fullName: validatedData.fullName,
        email: validatedData.email,
        cmtPaperId: validatedData.cmtPaperId || null,
        isVitStudent: validatedData.isVitStudent,
        prnNumber: validatedData.prnNumber || null,
        tierId: validatedData.tierId,
        coAuthorsCount: validatedData.coAuthorsCount,
        currency: validatedData.currency,
        totalPaidAmount: validatedData.totalPaidAmount,
        paytmTransactionId: validatedData.paytmTransactionId,
        receiptFilePath,
        verified: false
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Payment proof submitted and securely recorded. The finance team will reconcile the transaction.',
      data: {
        verificationId: record.id,
        paytmTransactionId: record.paytmTransactionId,
        totalPaidAmount: record.totalPaidAmount,
        currency: record.currency,
        status: 'PENDING_RECONCILIATION',
        submittedAt: record.createdAt
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment verification data',
        errors: error.errors
      });
    }
    if (error?.code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A payment verification with this payment reference has already been submitted.'
      });
    }
    if (error?.code?.startsWith?.('P1')) {
      return res.status(503).json({
        success: false,
        message: 'Payment verification is temporarily unavailable because the database cannot be reached. Please retry.'
      });
    }
    console.error('Payment verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to record payment verification.'
    });
  }
};

export const calculatePricing = async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      category: z.string().trim().min(1),
      delegateType: z.enum(['INDIAN_INR', 'INTERNATIONAL_USD']).default('INDIAN_INR'),
      coAuthorCount: z.coerce.number().int().min(0).max(5).default(0),
      paymentChannel: z.enum(['RAZORPAY', 'VIERP_PAYTM']).default('RAZORPAY')
    });
    const input = schema.parse(req.body);
    await ensureDatabase();
    const pricing = await calculateDatabasePricing(input);
    return res.json({ success: true, data: pricing });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Invalid pricing request.', errors: err.errors });
    }
    if (err?.code?.startsWith?.('P1')) return res.status(503).json({ success: false, message: 'Registration pricing is temporarily unavailable.' });
    return res.status(400).json({ success: false, message: err.message || 'Unable to calculate registration pricing.' });
  }
};

export const createRazorpayOrder = async (req: Request, res: Response) => {
  try {
    const input = createOrderSchema.parse(req.body);

    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Online payment is not configured yet. Please contact the conference organizers.'
      });
    }

    await ensureDatabase();

    const pricing = await calculateDatabasePricing({
      category: input.category,
      delegateType: input.delegateType,
      coAuthorCount: input.coAuthorCount,
      paymentChannel: 'RAZORPAY'
    });

    const registrationId = `REG-ICCTIT2027-${randomBytes(6).toString('hex').toUpperCase()}`;
    const amountInSubunits = Math.round(pricing.totalPayable * 100);
    const razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET
    });

    const gatewayOrder = await razorpay.orders.create({
      amount: amountInSubunits,
      currency: pricing.currency,
      receipt: registrationId,
      notes: {
        registrationId,
        fullName: input.fullName,
        email: input.email,
        category: input.category,
        cmtPaperId: input.cmtPaperId || 'N/A'
      }
    });

    const order = await prisma.razorpayOrder.create({
      data: {
        registrationId,
        razorpayOrderId: gatewayOrder.id,
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone || null,
        affiliation: input.affiliation || null,
        category: input.category,
        delegateType: input.delegateType,
        cmtPaperId: input.cmtPaperId || null,
        paperTitle: input.paperTitle || null,
        ieeeMembershipNumber: input.ieeeMembershipNumber || null,
        coAuthorCount: input.coAuthorCount,
        currency: pricing.currency,
        totalPayable: pricing.totalPayable,
        pricing: pricing as Prisma.InputJsonValue,
        status: 'CREATED',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Razorpay payment order created and saved successfully.',
      data: {
        registrationId: order.registrationId,
        razorpayOrderId: order.razorpayOrderId,
        amount: amountInSubunits,
        displayAmount: pricing.totalPayable,
        currency: pricing.currency,
        keyId: env.RAZORPAY_KEY_ID,
        pricing
      }
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Invalid registration details.', errors: err.errors });
    }
    if (err?.code?.startsWith?.('P1')) {
      return res.status(503).json({ success: false, message: 'Registration is temporarily unavailable because the database cannot be reached. Please retry.' });
    }
    console.error('Razorpay order creation failed:', err);
    return res.status(502).json({
      success: false,
      message: 'Unable to create a payment order. No payment has been initiated. Please try again.'
    });
  }
};

export const verifyRazorpayPayment = async (req: Request, res: Response) => {
  try {
    const input = razorpayVerificationSchema.parse(req.body);

    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ success: false, message: 'Online payment verification is not configured.' });
    }

    await ensureDatabase();

    const order = await prisma.razorpayOrder.findUnique({
      where: { registrationId: input.registrationId }
    });

    if (!order || order.razorpayOrderId !== input.razorpay_order_id) {
      return res.status(404).json({
        success: false,
        message: 'The payment order could not be found. Registration has not been confirmed.'
      });
    }

    const expectedSignature = createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${order.razorpayOrderId}|${input.razorpay_payment_id}`)
      .digest();
    const receivedSignature = Buffer.from(input.razorpay_signature, 'hex');

    if (expectedSignature.length !== receivedSignature.length || !timingSafeEqual(expectedSignature, receivedSignature)) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Registration has not been confirmed.'
      });
    }

    const razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET
    });
    const gatewayPayment = await razorpay.payments.fetch(input.razorpay_payment_id);

    if (
      gatewayPayment.order_id !== order.razorpayOrderId ||
      gatewayPayment.amount !== Math.round(order.totalPayable * 100) ||
      gatewayPayment.currency !== order.currency ||
      gatewayPayment.status !== 'captured'
    ) {
      return res.status(409).json({
        success: false,
        message: 'The gateway has not confirmed a captured payment for this order. Registration remains unconfirmed.'
      });
    }

    const reusedPayment = await prisma.razorpayOrder.findFirst({
      where: {
        razorpayPaymentId: input.razorpay_payment_id,
        NOT: { registrationId: input.registrationId }
      },
      select: { id: true }
    });
    if (reusedPayment) {
      return res.status(409).json({ success: false, message: 'This payment reference is already associated with another registration.' });
    }

    if (order.status === 'PAID') {
      if (order.razorpayPaymentId !== input.razorpay_payment_id) {
        return res.status(409).json({ success: false, message: 'This registration has already been paid using a different payment reference.' });
      }
      return res.json({
        success: true,
        message: 'Payment was already verified.',
        data: buildPaymentResponse({ ...order, razorpayPaymentId: input.razorpay_payment_id })
      });
    }

    const updateResult = await prisma.razorpayOrder.updateMany({
      where: {
        registrationId: input.registrationId,
        razorpayOrderId: input.razorpay_order_id,
        status: 'CREATED'
      },
      data: {
        razorpayPaymentId: input.razorpay_payment_id,
        status: 'PAID',
        verifiedAt: new Date(),
        updatedAt: new Date()
      }
    });

    const updatedOrder = await prisma.razorpayOrder.findUnique({
      where: { registrationId: input.registrationId }
    });

    if (!updatedOrder || updatedOrder.status !== 'PAID' || updatedOrder.razorpayPaymentId !== input.razorpay_payment_id) {
      return res.status(409).json({
        success: false,
        message: 'The registration could not be confirmed. Please contact the conference organizers with your payment reference.'
      });
    }

    return res.json({
      success: true,
      message: updateResult.count === 1 ? 'Payment verified and registration confirmed.' : 'Payment was already verified.',
      data: buildPaymentResponse({ ...updatedOrder, razorpayPaymentId: updatedOrder.razorpayPaymentId! })
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Invalid payment verification details.', errors: err.errors });
    }
    if (err?.code?.startsWith?.('P1')) {
      return res.status(503).json({ success: false, message: 'Payment verification is temporarily unavailable. Your payment has not been confirmed by this application; please retry or contact support.' });
    }
    console.error('Razorpay payment verification failed:', err);
    return res.status(502).json({
      success: false,
      message: 'Payment verification could not be completed. Please retain your payment reference and contact the organizers if the amount was debited.'
    });
  }
};
