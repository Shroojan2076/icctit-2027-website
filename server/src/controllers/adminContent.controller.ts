import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';

const idSchema = z.coerce.number().int().positive();
const resourceSchema = z.enum(['dates', 'tracks', 'committee', 'tiers', 'speakers', 'hotels', 'attractions']);

const stringValue = (value: unknown) => String(value ?? '').trim();
const optionalString = (value: unknown) => stringValue(value) || null;
const numberValue = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const booleanValue = (value: unknown) => value === true || value === 'true' || value === 'on';

const sendError = (res: Response, error: unknown, message: string) => {
  const detail = error instanceof Error ? error.message : message;
  return res.status(400).json({ success: false, message: detail });
};

export const getAdminContent = async (_req: Request, res: Response) => {
  try {
    const [config, dates, tracks, committee, tiers, speakers, hotels, attractions] = await Promise.all([
      prisma.conferenceConfig.findUnique({ where: { id: 1 } }),
      prisma.importantDate.findMany({ orderBy: { displayOrder: 'asc' } }),
      prisma.track.findMany({ include: { topics: { orderBy: { displayOrder: 'asc' } } }, orderBy: { trackNumber: 'asc' } }),
      prisma.committeeMember.findMany({ orderBy: { displayOrder: 'asc' } }),
      prisma.registrationTier.findMany({ orderBy: { displayOrder: 'asc' } }),
      prisma.speaker.findMany({ orderBy: { displayOrder: 'asc' } }),
      prisma.accommodationHotel.findMany({ orderBy: { displayOrder: 'asc' } }),
      prisma.attraction.findMany({ orderBy: { displayOrder: 'asc' } })
    ]);
    return res.json({ success: true, data: { config, dates, tracks, committee, tiers, speakers, hotels, attractions } });
  } catch (error) {
    return sendError(res, error, 'Unable to load administrator content.');
  }
};

export const updateAdminConfig = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const toLines = (value: unknown) => Array.isArray(value)
      ? value.map(stringValue).filter(Boolean)
      : String(value ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const data = {
      conferenceName: stringValue(body.conferenceName),
      shortName: stringValue(body.shortName),
      ieeeRecordNumber: stringValue(body.ieeeRecordNumber),
      isbn: stringValue(body.isbn),
      instituteName: stringValue(body.instituteName),
      instituteSubtitle: stringValue(body.instituteSubtitle),
      conferenceDatesText: stringValue(body.conferenceDatesText),
      startDate: body.startDate ? new Date(body.startDate) : new Date('2027-07-29T09:00:00'),
      endDate: body.endDate ? new Date(body.endDate) : new Date('2027-07-31T18:00:00'),
      contactEmail: stringValue(body.contactEmail),
      cmtSubmissionUrl: stringValue(body.cmtSubmissionUrl),
      cmtGuidelinesUrl: stringValue(body.cmtGuidelinesUrl),
      authorGuidelinesUrl: stringValue(body.authorGuidelinesUrl),
      tutorialFormUrl: stringValue(body.tutorialFormUrl),
      specialSessionUrl: stringValue(body.specialSessionUrl),
      reviewerFormUrl: stringValue(body.reviewerFormUrl),
      vierpStudentUrl: stringValue(body.vierpStudentUrl),
      vierpExternalUrl: stringValue(body.vierpExternalUrl),
      aboutConference: toLines(body.aboutConference),
      aboutInstitute: toLines(body.aboutInstitute),
      cmtAcknowledgment: stringValue(body.cmtAcknowledgment)
    };
    if (Number.isNaN(data.startDate.getTime()) || Number.isNaN(data.endDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Conference dates must be valid dates.' });
    }
    const config = await prisma.conferenceConfig.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data }
    });
    return res.json({ success: true, data: config, message: 'Conference configuration saved.' });
  } catch (error) {
    return sendError(res, error, 'Unable to save conference configuration.');
  }
};

export const createAdminContent = async (req: Request, res: Response) => {
  const parsed = resourceSchema.safeParse(req.params.resource);
  if (!parsed.success) return res.status(404).json({ success: false, message: 'Unknown content type.' });
  const resource = parsed.data;
  const b = req.body ?? {};
  try {
    let data: unknown;
    switch (resource) {
      case 'dates':
        data = await prisma.importantDate.create({ data: {
          label: stringValue(b.label), dateText: stringValue(b.dateText), isoDate: b.isoDate ? new Date(b.isoDate) : null,
          extendedText: optionalString(b.extendedText), category: b.category || 'PAPER',
          displayOrder: numberValue(b.displayOrder), isActive: booleanValue(b.isActive)
        }});
        break;
      case 'tracks':
        data = await prisma.track.create({ data: {
          trackNumber: numberValue(b.trackNumber), title: stringValue(b.title),
          slug: stringValue(b.slug) || `track-${numberValue(b.trackNumber)}`, iconName: stringValue(b.iconName) || 'Cpu',
          topics: { create: (Array.isArray(b.topics) ? b.topics : String(b.topics ?? '').split('\n')).map(stringValue).filter(Boolean).map((topicText: string, index: number) => ({ topicText, displayOrder: index + 1 })) }
        }, include: { topics: true }});
        break;
      case 'committee':
        data = await prisma.committeeMember.create({ data: {
          fullName: stringValue(b.fullName), roleOrAffiliation: stringValue(b.roleOrAffiliation),
          category: b.category, categoryLabel: stringValue(b.categoryLabel), displayOrder: numberValue(b.displayOrder)
        }});
        break;
      case 'tiers': {
        const base = numberValue(b.indianBaseFeeInr);
        const gst = numberValue(b.gstPercent);
        data = await prisma.registrationTier.create({ data: {
          memberCategory: stringValue(b.memberCategory), indianFeeDisplay: stringValue(b.indianFeeDisplay) || `${base} + ${gst}% GST`,
          indianBaseFeeInr: base, gstPercent: gst,
          indianTotalFeeInr: numberValue(b.indianTotalFeeInr, Math.round(base * (1 + gst / 100))),
          foreignFeeUsd: numberValue(b.foreignFeeUsd), isIeeeMember: booleanValue(b.isIeeeMember),
          participantType: stringValue(b.participantType) || 'PROFESSIONAL', displayOrder: numberValue(b.displayOrder)
        }});
        break;
      }
      case 'speakers':
        data = await prisma.speaker.create({ data: {
          name: stringValue(b.name), role: stringValue(b.role) || 'Keynote Speaker', title: optionalString(b.title),
          affiliation: stringValue(b.affiliation), talkTitle: optionalString(b.talkTitle), topic: optionalString(b.topic),
          bio: stringValue(b.bio), photoUrl: optionalString(b.photoUrl), imageUrl: optionalString(b.photoUrl),
          scholarUrl: optionalString(b.scholarUrl), isKeynote: booleanValue(b.isKeynote),
          displayOrder: numberValue(b.displayOrder), updatedAt: new Date()
        }});
        break;
      case 'hotels':
        data = await prisma.accommodationHotel.create({ data: {
          name: stringValue(b.name), location: optionalString(b.location), locationArea: optionalString(b.location),
          distanceKm: numberValue(b.distanceKm), distanceLabel: optionalString(b.distanceLabel),
          mapUrl: stringValue(b.mapUrl), description: optionalString(b.description), rating: optionalString(b.rating),
          photoUrl: optionalString(b.photoUrl), attribution: optionalString(b.attribution),
          displayOrder: numberValue(b.displayOrder), updatedAt: new Date()
        }});
        break;
      case 'attractions':
        data = await prisma.attraction.create({ data: {
          name: stringValue(b.title), title: stringValue(b.title), description: stringValue(b.description),
          distanceKm: numberValue(b.distanceKm), distanceLabel: optionalString(b.distanceLabel),
          photoUrl: optionalString(b.photoUrl), photoAuthor: optionalString(b.photoAuthor),
          photoCredit: optionalString(b.photoCredit), license: optionalString(b.license),
          licenseType: optionalString(b.licenseType), displayOrder: numberValue(b.displayOrder), updatedAt: new Date()
        }});
        break;
    }
    return res.status(201).json({ success: true, data, message: 'Content created.' });
  } catch (error) {
    return sendError(res, error, 'Unable to create content.');
  }
};

export const updateAdminContent = async (req: Request, res: Response) => {
  const resourceResult = resourceSchema.safeParse(req.params.resource);
  const idResult = idSchema.safeParse(req.params.id);
  if (!resourceResult.success || !idResult.success) return res.status(400).json({ success: false, message: 'Invalid content resource or ID.' });
  const resource = resourceResult.data;
  const id = idResult.data;
  const b = req.body ?? {};
  try {
    let data: unknown;
    switch (resource) {
      case 'dates':
        data = await prisma.importantDate.update({ where: { id }, data: {
          label: stringValue(b.label), dateText: stringValue(b.dateText), isoDate: b.isoDate ? new Date(b.isoDate) : null,
          extendedText: optionalString(b.extendedText), category: b.category || 'PAPER',
          displayOrder: numberValue(b.displayOrder), isActive: booleanValue(b.isActive)
        }});
        break;
      case 'tracks': {
        const topics = (Array.isArray(b.topics) ? b.topics : String(b.topics ?? '').split('\n')).map(stringValue).filter(Boolean);
        data = await prisma.$transaction(async (tx) => {
          await tx.track.update({ where: { id }, data: {
            trackNumber: numberValue(b.trackNumber), title: stringValue(b.title),
            slug: stringValue(b.slug), iconName: stringValue(b.iconName) || 'Cpu'
          }});
          await tx.trackTopic.deleteMany({ where: { trackId: id } });
          if (topics.length) await tx.trackTopic.createMany({ data: topics.map((topicText: string, index: number) => ({ trackId: id, topicText, displayOrder: index + 1 })) });
          return tx.track.findUnique({ where: { id }, include: { topics: { orderBy: { displayOrder: 'asc' } } } });
        });
        break;
      }
      case 'committee':
        data = await prisma.committeeMember.update({ where: { id }, data: {
          fullName: stringValue(b.fullName), roleOrAffiliation: stringValue(b.roleOrAffiliation),
          category: b.category, categoryLabel: stringValue(b.categoryLabel), displayOrder: numberValue(b.displayOrder)
        }});
        break;
      case 'tiers': {
        const base = numberValue(b.indianBaseFeeInr);
        const gst = numberValue(b.gstPercent);
        data = await prisma.registrationTier.update({ where: { id }, data: {
          memberCategory: stringValue(b.memberCategory), indianFeeDisplay: stringValue(b.indianFeeDisplay),
          indianBaseFeeInr: base, gstPercent: gst,
          indianTotalFeeInr: numberValue(b.indianTotalFeeInr, Math.round(base * (1 + gst / 100))),
          foreignFeeUsd: numberValue(b.foreignFeeUsd), isIeeeMember: booleanValue(b.isIeeeMember),
          participantType: stringValue(b.participantType) || 'PROFESSIONAL', displayOrder: numberValue(b.displayOrder)
        }});
        break;
      }
      case 'speakers':
        data = await prisma.speaker.update({ where: { id }, data: {
          name: stringValue(b.name), role: stringValue(b.role) || 'Keynote Speaker', title: optionalString(b.title),
          affiliation: stringValue(b.affiliation), talkTitle: optionalString(b.talkTitle), topic: optionalString(b.topic),
          bio: stringValue(b.bio), photoUrl: optionalString(b.photoUrl), imageUrl: optionalString(b.photoUrl),
          scholarUrl: optionalString(b.scholarUrl), isKeynote: booleanValue(b.isKeynote),
          displayOrder: numberValue(b.displayOrder), updatedAt: new Date()
        }});
        break;
      case 'hotels':
        data = await prisma.accommodationHotel.update({ where: { id }, data: {
          name: stringValue(b.name), location: optionalString(b.location), locationArea: optionalString(b.location),
          distanceKm: numberValue(b.distanceKm), distanceLabel: optionalString(b.distanceLabel),
          mapUrl: stringValue(b.mapUrl), description: optionalString(b.description), rating: optionalString(b.rating),
          photoUrl: optionalString(b.photoUrl), attribution: optionalString(b.attribution),
          displayOrder: numberValue(b.displayOrder), updatedAt: new Date()
        }});
        break;
      case 'attractions':
        data = await prisma.attraction.update({ where: { id }, data: {
          name: stringValue(b.title), title: stringValue(b.title), description: stringValue(b.description),
          distanceKm: numberValue(b.distanceKm), distanceLabel: optionalString(b.distanceLabel),
          photoUrl: optionalString(b.photoUrl), photoAuthor: optionalString(b.photoAuthor),
          photoCredit: optionalString(b.photoCredit), license: optionalString(b.license),
          licenseType: optionalString(b.licenseType), displayOrder: numberValue(b.displayOrder), updatedAt: new Date()
        }});
        break;
    }
    return res.json({ success: true, data, message: 'Content updated.' });
  } catch (error) {
    return sendError(res, error, 'Unable to update content.');
  }
};

export const deleteAdminContent = async (req: Request, res: Response) => {
  const resourceResult = resourceSchema.safeParse(req.params.resource);
  const idResult = idSchema.safeParse(req.params.id);
  if (!resourceResult.success || !idResult.success) return res.status(400).json({ success: false, message: 'Invalid content resource or ID.' });
  const resource = resourceResult.data;
  const id = idResult.data;
  try {
    switch (resource) {
      case 'dates': await prisma.importantDate.delete({ where: { id } }); break;
      case 'tracks': await prisma.track.delete({ where: { id } }); break;
      case 'committee': await prisma.committeeMember.delete({ where: { id } }); break;
      case 'tiers': await prisma.registrationTier.delete({ where: { id } }); break;
      case 'speakers': await prisma.speaker.delete({ where: { id } }); break;
      case 'hotels': await prisma.accommodationHotel.delete({ where: { id } }); break;
      case 'attractions': await prisma.attraction.delete({ where: { id } }); break;
    }
    return res.json({ success: true, message: 'Content deleted.' });
  } catch (error) {
    return sendError(res, error, 'Unable to delete content.');
  }
};
