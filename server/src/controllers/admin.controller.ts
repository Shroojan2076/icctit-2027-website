import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma, FallbackStore } from '../config/db';
import { env } from '../config/env';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    let isValid = false;
    let userId = 1;

    if (FallbackStore.isDbConnected) {
      try {
        const user = await prisma.adminUser.findUnique({ where: { email } });
        if (user) {
          const match = await bcrypt.compare(password, user.passwordHash);
          if (match) {
            isValid = true;
            userId = user.id;
          }
        }
      } catch (dbErr) {
        console.warn('DB login check error:', (dbErr as Error).message);
      }
    }

    // Default fallback credentials check
    if (!isValid) {
      if (email.toLowerCase() === env.ADMIN_EMAIL.toLowerCase() && password === env.ADMIN_PASSWORD) {
        isValid = true;
        userId = 1;
      }
    }

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        userId,
        email,
        role: 'ADMIN'
      },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Admin login successful',
      token,
      user: {
        id: userId,
        email,
        role: 'ADMIN'
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Invalid credentials format' });
    }
    return res.status(500).json({ success: false, message: error.message || 'Login failed' });
  }
};

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    let proposalCount = FallbackStore.proposals.length;
    let tutorialProposals = FallbackStore.proposals.filter(p => p.proposalType === 'TUTORIAL').length;
    let specialSessionProposals = FallbackStore.proposals.filter(p => p.proposalType === 'SPECIAL_SESSION').length;
    let verificationCount = FallbackStore.paymentVerifications.length;
    let verifiedCount = FallbackStore.paymentVerifications.filter(p => p.verified).length;
    let tracksCount = FallbackStore.tracks.length;
    let committeeCount = FallbackStore.committeeMembers.length;

    if (FallbackStore.isDbConnected) {
      try {
        const [pCount, tutCount, specCount, vCount, vDoneCount, tCount, cCount] = await Promise.all([
          prisma.proposalSubmission.count(),
          prisma.proposalSubmission.count({ where: { proposalType: 'TUTORIAL' } }),
          prisma.proposalSubmission.count({ where: { proposalType: 'SPECIAL_SESSION' } }),
          prisma.paymentVerification.count(),
          prisma.paymentVerification.count({ where: { verified: true } }),
          prisma.track.count(),
          prisma.committeeMember.count()
        ]);
        proposalCount = pCount;
        tutorialProposals = tutCount;
        specialSessionProposals = specCount;
        verificationCount = vCount;
        verifiedCount = vDoneCount;
        tracksCount = tCount;
        committeeCount = cCount;
      } catch (err) {
        console.warn('DB stats failed, using fallback:', (err as Error).message);
      }
    }

    return res.json({
      success: true,
      data: {
        proposalCount,
        tutorialProposals,
        specialSessionProposals,
        verificationCount,
        verifiedCount,
        tracksCount,
        committeeCount,
        isDbConnected: FallbackStore.isDbConnected
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminProposals = async (req: Request, res: Response) => {
  try {
    const { status, type } = req.query;

    if (FallbackStore.isDbConnected) {
      const where: any = {};
      if (status) where.status = status;
      if (type) where.proposalType = type;

      const proposals = await prisma.proposalSubmission.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });
      return res.json({ success: true, data: proposals });
    }

    let results = [...FallbackStore.proposals];
    if (status) results = results.filter(p => p.status === status);
    if (type) results = results.filter(p => p.proposalType === type);

    return res.json({ success: true, data: results });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProposalStatus = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (FallbackStore.isDbConnected) {
      const updated = await prisma.proposalSubmission.update({
        where: { id },
        data: { status }
      });
      return res.json({ success: true, message: `Proposal status updated to ${status}`, data: updated });
    }

    const index = FallbackStore.proposals.findIndex(p => p.id === id);
    if (index !== -1) {
      FallbackStore.proposals[index].status = status;
      FallbackStore.proposals[index].updatedAt = new Date();
      return res.json({ success: true, message: `Proposal status updated to ${status}`, data: FallbackStore.proposals[index] });
    }

    return res.status(404).json({ success: false, message: 'Proposal not found' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Payment Verifications Review
export const getAdminPaymentVerifications = async (req: Request, res: Response) => {
  try {
    if (FallbackStore.isDbConnected) {
      const verifications = await prisma.paymentVerification.findMany({
        orderBy: { createdAt: 'desc' }
      });
      return res.json({ success: true, data: verifications });
    }

    return res.json({ success: true, data: FallbackStore.paymentVerifications });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleVerificationStatus = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { verified } = req.body;

    if (FallbackStore.isDbConnected) {
      const updated = await prisma.paymentVerification.update({
        where: { id },
        data: { verified: Boolean(verified) }
      });
      return res.json({ success: true, message: `Payment verification status set to ${verified}`, data: updated });
    }

    const index = FallbackStore.paymentVerifications.findIndex(p => p.id === id);
    if (index !== -1) {
      FallbackStore.paymentVerifications[index].verified = Boolean(verified);
      return res.json({ success: true, message: `Payment verification status set to ${verified}`, data: FallbackStore.paymentVerifications[index] });
    }

    return res.status(404).json({ success: false, message: 'Verification record not found' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
