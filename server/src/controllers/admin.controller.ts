import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/db';
import { env } from '../config/env';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Admin authentication always uses persisted, hashed database credentials.
    const user = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
    const isValid = Boolean(user && await bcrypt.compare(password, user.passwordHash));

    if (!isValid || !user || user.role !== 'ADMIN') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Admin login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Invalid credentials format' });
    }
    console.error('Admin login failed:', error);
    return res.status(503).json({ success: false, message: 'Admin authentication is temporarily unavailable.' });
  }
};

export const getAdminStats = async (_req: Request, res: Response) => {
  try {
    const [proposalCount, tutorialProposals, specialSessionProposals, verificationCount, verifiedCount, tracksCount, committeeCount] = await Promise.all([
      prisma.proposalSubmission.count(),
      prisma.proposalSubmission.count({ where: { proposalType: 'TUTORIAL' } }),
      prisma.proposalSubmission.count({ where: { proposalType: 'SPECIAL_SESSION' } }),
      prisma.paymentVerification.count(),
      prisma.paymentVerification.count({ where: { verified: true } }),
      prisma.track.count(),
      prisma.committeeMember.count()
    ]);
    return res.json({
      success: true,
      data: { proposalCount, tutorialProposals, specialSessionProposals, verificationCount, verifiedCount, tracksCount, committeeCount, isDbConnected: true }
    });
  } catch (error) {
    console.error('Admin statistics query failed:', error);
    return res.status(503).json({ success: false, message: 'Dashboard statistics are temporarily unavailable.' });
  }
};

export const getAdminProposals = async (req: Request, res: Response) => {
  const filters = z.object({
    status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']).optional(),
    type: z.enum(['TUTORIAL', 'SPECIAL_SESSION']).optional()
  }).safeParse(req.query);
  if (!filters.success) return res.status(400).json({ success: false, message: 'Invalid proposal filters.' });

  try {
    const proposals = await prisma.proposalSubmission.findMany({
      where: {
        ...(filters.data.status ? { status: filters.data.status } : {}),
        ...(filters.data.type ? { proposalType: filters.data.type } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json({ success: true, data: proposals });
  } catch (error) {
    console.error('Admin proposal query failed:', error);
    return res.status(503).json({ success: false, message: 'Proposal records are temporarily unavailable.' });
  }
};

export const updateProposalStatus = async (req: Request, res: Response) => {
  const id = z.coerce.number().int().positive().safeParse(req.params.id);
  const body = z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']) }).safeParse(req.body);
  if (!id.success || !body.success) {
    return res.status(400).json({ success: false, message: 'A valid proposal ID and status are required.' });
  }

  try {
    const updated = await prisma.proposalSubmission.update({
      where: { id: id.data },
      data: { status: body.data.status }
    });
    return res.json({ success: true, message: `Proposal status updated to ${body.data.status}`, data: updated });
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ success: false, message: 'Proposal not found.' });
    console.error('Proposal status update failed:', error);
    return res.status(503).json({ success: false, message: 'Proposal status could not be updated right now.' });
  }
};

export const getAdminPaymentVerifications = async (_req: Request, res: Response) => {
  try {
    const verifications = await prisma.paymentVerification.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.json({ success: true, data: verifications });
  } catch (error) {
    console.error('Admin payment-verification query failed:', error);
    return res.status(503).json({ success: false, message: 'Payment verification records are temporarily unavailable.' });
  }
};

export const toggleVerificationStatus = async (req: Request, res: Response) => {
  const id = z.coerce.number().int().positive().safeParse(req.params.id);
  const body = z.object({ verified: z.boolean() }).safeParse(req.body);
  if (!id.success || !body.success) {
    return res.status(400).json({ success: false, message: 'A valid verification ID and boolean status are required.' });
  }

  try {
    const updated = await prisma.paymentVerification.update({
      where: { id: id.data },
      data: { verified: body.data.verified }
    });
    return res.json({ success: true, message: `Payment verification status set to ${body.data.verified}`, data: updated });
  } catch (error: any) {
    if (error?.code === 'P2025') return res.status(404).json({ success: false, message: 'Verification record not found.' });
    console.error('Payment verification update failed:', error);
    return res.status(503).json({ success: false, message: 'Payment verification could not be updated right now.' });
  }
};
