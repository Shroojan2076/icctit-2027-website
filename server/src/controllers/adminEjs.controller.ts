import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma, FallbackStore, withDbRetry } from '../config/db';
import { env } from '../config/env';

const COOKIE_NAME = 'icscsd_admin_session';

const parseCookies = (cookieHeader?: string): Record<string, string> => {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const val = decodeURIComponent(part.slice(idx + 1).trim());
      acc[key] = val;
    }
    return acc;
  }, {});
};

const redirectWithMsg = (res: Response, path: string, msg?: string, err?: string) => {
  const params = new URLSearchParams();
  if (msg) params.set('msg', msg);
  if (err) params.set('err', err);
  const qs = params.toString();
  return res.redirect(qs ? `${path}?${qs}` : path);
};

export const requireAdminSession = (req: Request, res: Response, next: NextFunction) => {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  if (!token) {
    return res.redirect('/admin/login');
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { email: string; role: string };
    if (decoded.role !== 'ADMIN') {
      return res.redirect('/admin/login');
    }
    (req as any).adminUser = decoded;
    return next();
  } catch {
    res.clearCookie(COOKIE_NAME);
    return res.redirect('/admin/login');
  }
};

export const renderLogin = (req: Request, res: Response) => {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  if (token) {
    try {
      jwt.verify(token, env.JWT_SECRET);
      return res.redirect('/admin');
    } catch {
      // invalid cookie, fall through
    }
  }
  return res.render('admin/login', {
    err: req.query.err as string | undefined,
    msg: req.query.msg as string | undefined
  });
};

export const handleLogin = async (req: Request, res: Response) => {
  try {
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');
    if (!email || !password) {
      return redirectWithMsg(res, '/admin/login', undefined, 'Email and password are required.');
    }

    let isValid = false;
    let userId = 1;

    try {
      const user = await prisma.adminUser.findUnique({ where: { email } });
      if (user && (await bcrypt.compare(password, user.passwordHash))) {
        isValid = true;
        userId = user.id;
      }
    } catch (err) {
      console.warn('Admin DB lookup skipped:', (err as Error).message);
    }

    if (!isValid && email.toLowerCase() === env.ADMIN_EMAIL.toLowerCase() && password === env.ADMIN_PASSWORD) {
      isValid = true;
    }

    if (!isValid) {
      return redirectWithMsg(res, '/admin/login', undefined, 'Invalid email or password.');
    }

    const token = jwt.sign({ userId, email, role: 'ADMIN' }, env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });
    return res.redirect('/admin');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/login', undefined, err.message || 'Login failed');
  }
};

export const handleLogout = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME);
  return redirectWithMsg(res, '/admin/login', 'Signed out successfully.');
};

export const renderOverview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [dates, tracks, committee, tiers, speakers, hotels, attractions, proposals, verifications, inquiries] =
      await withDbRetry(() =>
        Promise.all([
          prisma.importantDate.count(),
          prisma.track.count(),
          prisma.committeeMember.count(),
          prisma.registrationTier.count(),
          prisma.speaker.count(),
          prisma.accommodationHotel.count(),
          prisma.attraction.count(),
          prisma.proposalSubmission.count(),
          prisma.paymentVerification.count(),
          prisma.contactInquiry.count()
        ])
      );
    FallbackStore.isDbConnected = true;

    return res.render('admin/overview', {
      activeTab: 'overview',
      adminEmail: (req as any).adminUser?.email,
      isDbConnected: FallbackStore.isDbConnected,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      counts: { dates, tracks, committee, tiers, speakers, hotels, attractions, proposals, verifications, inquiries }
    });
  } catch (err: any) {
    return next(err);
  }
};

export const renderConfig = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const config = await withDbRetry(() => prisma.conferenceConfig.findFirst({ where: { id: 1 } }));
    return res.render('admin/config', {
      activeTab: 'config',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      config
    });
  } catch (err) {
    return next(err);
  }
};

export const saveConfig = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const toLines = (val?: string) =>
      String(val || '')
        .split(/\r?\n\s*\r?\n|\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);

    const data = {
      conferenceName: String(b.conferenceName || '').trim(),
      shortName: String(b.shortName || '').trim(),
      ieeeRecordNumber: String(b.ieeeRecordNumber || '').trim(),
      isbn: String(b.isbn || '').trim(),
      instituteName: String(b.instituteName || '').trim(),
      instituteSubtitle: String(b.instituteSubtitle || '').trim(),
      conferenceDatesText: String(b.conferenceDatesText || '').trim(),
      contactEmail: String(b.contactEmail || '').trim(),
      cmtSubmissionUrl: String(b.cmtSubmissionUrl || '').trim(),
      cmtGuidelinesUrl: String(b.cmtGuidelinesUrl || '').trim(),
      authorGuidelinesUrl: String(b.authorGuidelinesUrl || '').trim(),
      tutorialFormUrl: String(b.tutorialFormUrl || '').trim(),
      specialSessionUrl: String(b.specialSessionUrl || '').trim(),
      reviewerFormUrl: String(b.reviewerFormUrl || '').trim(),
      vierpStudentUrl: String(b.vierpStudentUrl || '').trim(),
      vierpExternalUrl: String(b.vierpExternalUrl || '').trim(),
      aboutConference: toLines(b.aboutConference),
      aboutInstitute: toLines(b.aboutInstitute),
      cmtAcknowledgment: String(b.cmtAcknowledgment || '').trim()
    };

    await prisma.conferenceConfig.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data }
    });
    return redirectWithMsg(res, '/admin/config', 'Conference configuration saved to Neon DB.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/config', undefined, err.message);
  }
};

export const renderDates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const dates = await withDbRetry(() => prisma.importantDate.findMany({ orderBy: { displayOrder: 'asc' } }));
    return res.render('admin/dates', {
      activeTab: 'dates',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      dates
    });
  } catch (err) {
    return next(err);
  }
};

export const createDateItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.importantDate.create({
      data: {
        label: String(b.label || '').trim(),
        dateText: String(b.dateText || '').trim(),
        extendedText: b.extendedText ? String(b.extendedText).trim() : null,
        category: (b.category || 'PAPER') as any,
        displayOrder: Number(b.displayOrder) || 0,
        isActive: b.isActive === 'on' || b.isActive === 'true'
      }
    });
    return redirectWithMsg(res, '/admin/dates', 'Important date added.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/dates', undefined, err.message);
  }
};

export const updateDateItem = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    await prisma.importantDate.update({
      where: { id },
      data: {
        label: String(b.label || '').trim(),
        dateText: String(b.dateText || '').trim(),
        extendedText: b.extendedText ? String(b.extendedText).trim() : null,
        category: (b.category || 'PAPER') as any,
        displayOrder: Number(b.displayOrder) || 0,
        isActive: b.isActive === 'on' || b.isActive === 'true'
      }
    });
    return redirectWithMsg(res, '/admin/dates', 'Important date updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/dates', undefined, err.message);
  }
};

export const deleteDateItem = async (req: Request, res: Response) => {
  try {
    await prisma.importantDate.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/dates', 'Important date deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/dates', undefined, err.message);
  }
};

export const renderTracks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tracks = await withDbRetry(() =>
      prisma.track.findMany({
        include: { topics: { orderBy: { displayOrder: 'asc' } } },
        orderBy: { trackNumber: 'asc' }
      })
    );
    return res.render('admin/tracks', {
      activeTab: 'tracks',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      tracks
    });
  } catch (err) {
    return next(err);
  }
};

const parseTopics = (raw?: string) =>
  String(raw || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

export const createTrackItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const trackNumber = Number(b.trackNumber);
    const title = String(b.title || '').trim();
    const slug = String(b.slug || '').trim() || `track-${trackNumber}`;
    const topics = parseTopics(b.topics);
    await prisma.track.create({
      data: {
        trackNumber,
        title,
        slug,
        iconName: String(b.iconName || 'Cpu').trim(),
        topics: {
          create: topics.map((topicText, idx) => ({ topicText, displayOrder: idx + 1 }))
        }
      }
    });
    return redirectWithMsg(res, '/admin/tracks', 'Track created.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/tracks', undefined, err.message);
  }
};

export const updateTrackItem = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    const topics = parseTopics(b.topics);
    await prisma.track.update({
      where: { id },
      data: {
        trackNumber: Number(b.trackNumber),
        title: String(b.title || '').trim(),
        slug: String(b.slug || '').trim(),
        iconName: String(b.iconName || 'Cpu').trim()
      }
    });
    await prisma.trackTopic.deleteMany({ where: { trackId: id } });
    if (topics.length > 0) {
      await prisma.trackTopic.createMany({
        data: topics.map((topicText, idx) => ({ trackId: id, topicText, displayOrder: idx + 1 }))
      });
    }
    return redirectWithMsg(res, '/admin/tracks', 'Track updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/tracks', undefined, err.message);
  }
};

export const deleteTrackItem = async (req: Request, res: Response) => {
  try {
    await prisma.track.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/tracks', 'Track deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/tracks', undefined, err.message);
  }
};

export const renderCommittee = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const members = await withDbRetry(() => prisma.committeeMember.findMany({ orderBy: { displayOrder: 'asc' } }));
    return res.render('admin/committee', {
      activeTab: 'committee',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      members
    });
  } catch (err) {
    return next(err);
  }
};

export const createCommitteeItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.committeeMember.create({
      data: {
        fullName: String(b.fullName || '').trim(),
        roleOrAffiliation: String(b.roleOrAffiliation || '').trim(),
        category: b.category as any,
        categoryLabel: String(b.categoryLabel || '').trim(),
        displayOrder: Number(b.displayOrder) || 0
      }
    });
    return redirectWithMsg(res, '/admin/committee', 'Committee member added.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/committee', undefined, err.message);
  }
};

export const updateCommitteeItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.committeeMember.update({
      where: { id: Number(req.params.id) },
      data: {
        fullName: String(b.fullName || '').trim(),
        roleOrAffiliation: String(b.roleOrAffiliation || '').trim(),
        category: b.category as any,
        categoryLabel: String(b.categoryLabel || '').trim(),
        displayOrder: Number(b.displayOrder) || 0
      }
    });
    return redirectWithMsg(res, '/admin/committee', 'Committee member updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/committee', undefined, err.message);
  }
};

export const deleteCommitteeItem = async (req: Request, res: Response) => {
  try {
    await prisma.committeeMember.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/committee', 'Committee member deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/committee', undefined, err.message);
  }
};

export const renderTiers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tiers = await withDbRetry(() => prisma.registrationTier.findMany({ orderBy: { displayOrder: 'asc' } }));
    return res.render('admin/tiers', {
      activeTab: 'tiers',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      tiers
    });
  } catch (err) {
    return next(err);
  }
};

export const createTierItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const base = Number(b.indianBaseFeeInr) || 0;
    const gst = b.gstPercent !== undefined && b.gstPercent !== '' ? Number(b.gstPercent) : 0;
    const total = Number(b.indianTotalFeeInr) || Math.round(base * (1 + gst / 100));
    await prisma.registrationTier.create({
      data: {
        memberCategory: String(b.memberCategory || '').trim(),
        indianFeeDisplay: String(b.indianFeeDisplay || `${base} + ${gst}% GST`).trim(),
        indianBaseFeeInr: base,
        gstPercent: gst,
        indianTotalFeeInr: total,
        foreignFeeUsd: Number(b.foreignFeeUsd) || 0,
        isIeeeMember: b.isIeeeMember === 'on' || b.isIeeeMember === 'true',
        participantType: String(b.participantType || 'PROFESSIONAL').trim(),
        displayOrder: Number(b.displayOrder) || 0
      }
    });
    return redirectWithMsg(res, '/admin/tiers', 'Registration tier added.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/tiers', undefined, err.message);
  }
};

export const updateTierItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const base = Number(b.indianBaseFeeInr) || 0;
    const gst = b.gstPercent !== undefined && b.gstPercent !== '' ? Number(b.gstPercent) : 0;
    const total = Number(b.indianTotalFeeInr) || Math.round(base * (1 + gst / 100));
    await prisma.registrationTier.update({
      where: { id: Number(req.params.id) },
      data: {
        memberCategory: String(b.memberCategory || '').trim(),
        indianFeeDisplay: String(b.indianFeeDisplay || '').trim(),
        indianBaseFeeInr: base,
        gstPercent: gst,
        indianTotalFeeInr: total,
        foreignFeeUsd: Number(b.foreignFeeUsd) || 0,
        isIeeeMember: b.isIeeeMember === 'on' || b.isIeeeMember === 'true',
        participantType: String(b.participantType || 'PROFESSIONAL').trim(),
        displayOrder: Number(b.displayOrder) || 0
      }
    });
    return redirectWithMsg(res, '/admin/tiers', 'Registration tier updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/tiers', undefined, err.message);
  }
};

export const deleteTierItem = async (req: Request, res: Response) => {
  try {
    await prisma.registrationTier.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/tiers', 'Registration tier deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/tiers', undefined, err.message);
  }
};

export const renderSpeakers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const speakers = await withDbRetry(() => prisma.speaker.findMany({ orderBy: { displayOrder: 'asc' } }));
    return res.render('admin/speakers', {
      activeTab: 'speakers',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      speakers
    });
  } catch (err) {
    return next(err);
  }
};

export const createSpeakerItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.speaker.create({
      data: {
        name: String(b.name || '').trim(),
        role: String(b.role || 'Keynote Speaker').trim(),
        title: b.title ? String(b.title).trim() : null,
        affiliation: String(b.affiliation || '').trim(),
        talkTitle: b.talkTitle ? String(b.talkTitle).trim() : null,
        topic: b.topic ? String(b.topic).trim() : null,
        bio: String(b.bio || '').trim(),
        photoUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        imageUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        scholarUrl: b.scholarUrl ? String(b.scholarUrl).trim() : null,
        isKeynote: b.isKeynote === 'on' || b.isKeynote === 'true',
        displayOrder: Number(b.displayOrder) || 0,
        updatedAt: new Date()
      }
    });
    return redirectWithMsg(res, '/admin/speakers', 'Speaker added.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/speakers', undefined, err.message);
  }
};

export const updateSpeakerItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.speaker.update({
      where: { id: Number(req.params.id) },
      data: {
        name: String(b.name || '').trim(),
        role: String(b.role || 'Keynote Speaker').trim(),
        title: b.title ? String(b.title).trim() : null,
        affiliation: String(b.affiliation || '').trim(),
        talkTitle: b.talkTitle ? String(b.talkTitle).trim() : null,
        topic: b.topic ? String(b.topic).trim() : null,
        bio: String(b.bio || '').trim(),
        photoUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        imageUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        scholarUrl: b.scholarUrl ? String(b.scholarUrl).trim() : null,
        isKeynote: b.isKeynote === 'on' || b.isKeynote === 'true',
        displayOrder: Number(b.displayOrder) || 0,
        updatedAt: new Date()
      }
    });
    return redirectWithMsg(res, '/admin/speakers', 'Speaker updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/speakers', undefined, err.message);
  }
};

export const deleteSpeakerItem = async (req: Request, res: Response) => {
  try {
    await prisma.speaker.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/speakers', 'Speaker deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/speakers', undefined, err.message);
  }
};

export const renderTravel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [hotels, attractions] = await withDbRetry(() =>
      Promise.all([
        prisma.accommodationHotel.findMany({ orderBy: { displayOrder: 'asc' } }),
        prisma.attraction.findMany({ orderBy: { displayOrder: 'asc' } })
      ])
    );
    return res.render('admin/travel', {
      activeTab: 'travel',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      hotels,
      attractions
    });
  } catch (err) {
    return next(err);
  }
};

export const createHotelItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.accommodationHotel.create({
      data: {
        name: String(b.name || '').trim(),
        location: b.location ? String(b.location).trim() : null,
        locationArea: b.location ? String(b.location).trim() : null,
        distanceKm: Number(b.distanceKm) || 0,
        distanceLabel: b.distanceLabel ? String(b.distanceLabel).trim() : null,
        mapUrl: String(b.mapUrl || '').trim(),
        rating: b.rating ? String(b.rating).trim() : null,
        photoUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        displayOrder: Number(b.displayOrder) || 0,
        updatedAt: new Date()
      }
    });
    return redirectWithMsg(res, '/admin/travel', 'Hotel added.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/travel', undefined, err.message);
  }
};

export const updateHotelItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    await prisma.accommodationHotel.update({
      where: { id: Number(req.params.id) },
      data: {
        name: String(b.name || '').trim(),
        location: b.location ? String(b.location).trim() : null,
        locationArea: b.location ? String(b.location).trim() : null,
        distanceKm: Number(b.distanceKm) || 0,
        distanceLabel: b.distanceLabel ? String(b.distanceLabel).trim() : null,
        mapUrl: String(b.mapUrl || '').trim(),
        rating: b.rating ? String(b.rating).trim() : null,
        photoUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        displayOrder: Number(b.displayOrder) || 0,
        updatedAt: new Date()
      }
    });
    return redirectWithMsg(res, '/admin/travel', 'Hotel updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/travel', undefined, err.message);
  }
};

export const deleteHotelItem = async (req: Request, res: Response) => {
  try {
    await prisma.accommodationHotel.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/travel', 'Hotel deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/travel', undefined, err.message);
  }
};

export const createAttractionItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const title = String(b.title || '').trim();
    await prisma.attraction.create({
      data: {
        name: title,
        title,
        description: String(b.description || '').trim(),
        distanceKm: Number(b.distanceKm) || 0,
        distanceLabel: b.distanceLabel ? String(b.distanceLabel).trim() : null,
        photoUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        photoAuthor: b.photoAuthor ? String(b.photoAuthor).trim() : null,
        license: b.license ? String(b.license).trim() : null,
        displayOrder: Number(b.displayOrder) || 0,
        updatedAt: new Date()
      }
    });
    return redirectWithMsg(res, '/admin/travel', 'Attraction added.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/travel', undefined, err.message);
  }
};

export const updateAttractionItem = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const title = String(b.title || '').trim();
    await prisma.attraction.update({
      where: { id: Number(req.params.id) },
      data: {
        name: title,
        title,
        description: String(b.description || '').trim(),
        distanceKm: Number(b.distanceKm) || 0,
        distanceLabel: b.distanceLabel ? String(b.distanceLabel).trim() : null,
        photoUrl: b.photoUrl ? String(b.photoUrl).trim() : null,
        photoAuthor: b.photoAuthor ? String(b.photoAuthor).trim() : null,
        license: b.license ? String(b.license).trim() : null,
        displayOrder: Number(b.displayOrder) || 0,
        updatedAt: new Date()
      }
    });
    return redirectWithMsg(res, '/admin/travel', 'Attraction updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/travel', undefined, err.message);
  }
};

export const deleteAttractionItem = async (req: Request, res: Response) => {
  try {
    await prisma.attraction.delete({ where: { id: Number(req.params.id) } });
    return redirectWithMsg(res, '/admin/travel', 'Attraction deleted.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/travel', undefined, err.message);
  }
};

export const renderSubmissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [proposals, verifications, inquiries] = await withDbRetry(() =>
      Promise.all([
        prisma.proposalSubmission.findMany({ orderBy: { createdAt: 'desc' } }),
        prisma.paymentVerification.findMany({ orderBy: { createdAt: 'desc' } }),
        prisma.contactInquiry.findMany({ orderBy: { createdAt: 'desc' } })
      ])
    );
    return res.render('admin/submissions', {
      activeTab: 'submissions',
      adminEmail: (req as any).adminUser?.email,
      msg: req.query.msg as string | undefined,
      err: req.query.err as string | undefined,
      proposals,
      verifications,
      inquiries
    });
  } catch (err) {
    return next(err);
  }
};

export const updateProposalStatusEjs = async (req: Request, res: Response) => {
  try {
    await prisma.proposalSubmission.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status as any }
    });
    return redirectWithMsg(res, '/admin/submissions', 'Proposal status updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/submissions', undefined, err.message);
  }
};

export const toggleVerificationEjs = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.paymentVerification.findUnique({ where: { id } });
    if (!existing) return redirectWithMsg(res, '/admin/submissions', undefined, 'Verification not found.');
    await prisma.paymentVerification.update({
      where: { id },
      data: { verified: !existing.verified }
    });
    return redirectWithMsg(res, '/admin/submissions', 'Payment verification updated.');
  } catch (err: any) {
    return redirectWithMsg(res, '/admin/submissions', undefined, err.message);
  }
};
