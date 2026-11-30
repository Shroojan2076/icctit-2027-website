import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env';
import {
  initialConferenceConfig,
  initialImportantDates,
  initialTracks,
  initialCommitteeMembers,
  initialRegistrationTiers,
  initialHotels,
  initialAttractions,
  initialSpeakers
} from '../src/config/seedData';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting ICCTIT 2027 database seed...');

  // 1. Seed Conference Config
  console.log('Seeding ConferenceConfig...');
  await prisma.conferenceConfig.upsert({
    where: { id: 1 },
    // Conference configuration is administrator-managed after its first creation.
    update: {},
    create: {
      id: 1,
      ...initialConferenceConfig
    }
  });

  // 2. Seed Important Dates only when the database has no dates.
  // Never delete or overwrite content managed through the administrator panel.
  console.log('Checking Important Dates...');
  const existingDateCount = await prisma.importantDate.count();
  if (existingDateCount === 0) {
    await prisma.importantDate.createMany({
      data: initialImportantDates.map((dateItem) => ({
        label: dateItem.label,
        dateText: dateItem.dateText,
        isoDate: dateItem.isoDate ? new Date(dateItem.isoDate) : null,
        extendedText: dateItem.extendedText,
        category: dateItem.category,
        displayOrder: dateItem.displayOrder,
        isActive: dateItem.isActive
      }))
    });
  } else {
    console.log(`Preserving ${existingDateCount} existing admin-managed important dates.`);
  }

  // 3. Seed the initial Tracks and Topics only for an empty catalogue.
  // Existing database records are admin-managed and must never be replaced by a seed run.
  const existingTrackCount = await prisma.track.count();
  if (existingTrackCount === 0) {
    console.log('No research tracks found; creating the initial track catalogue...');
    for (const trackItem of initialTracks) {
      const createdTrack = await prisma.track.create({
        data: {
          trackNumber: trackItem.trackNumber,
          title: trackItem.title,
          slug: trackItem.slug,
          iconName: trackItem.iconName
        }
      });

      for (let i = 0; i < trackItem.topics.length; i++) {
        await prisma.trackTopic.create({
          data: {
            trackId: createdTrack.id,
            topicText: trackItem.topics[i],
            displayOrder: i + 1
          }
        });
      }
    }
  } else {
    console.log(`Preserving ${existingTrackCount} existing admin-managed research tracks.`);
  }

  // 4. Seed Committee Members only when the database has no committee records.
  console.log('Checking Committee Members...');
  const existingCommitteeCount = await prisma.committeeMember.count();
  if (existingCommitteeCount === 0) {
    await prisma.committeeMember.createMany({
      data: initialCommitteeMembers
    });
  } else {
    console.log(`Preserving ${existingCommitteeCount} existing admin-managed committee members.`);
  }

  // 5. Seed only missing Registration Tiers
  console.log('Seeding Registration Tiers...');
  for (const tier of initialRegistrationTiers) {
    await prisma.registrationTier.upsert({
      where: { memberCategory: tier.memberCategory },
      // Existing tier values belong to the administrator; only insert missing tiers.
      update: {},
      create: {
        memberCategory: tier.memberCategory,
        indianFeeDisplay: tier.indianFeeDisplay,
        indianBaseFeeInr: tier.indianBaseFeeInr,
        gstPercent: tier.gstPercent,
        indianTotalFeeInr: tier.indianTotalFeeInr,
        foreignFeeUsd: tier.foreignFeeUsd,
        isIeeeMember: tier.isIeeeMember,
        participantType: tier.participantType,
        displayOrder: tier.displayOrder
      }
    });
  }

  // 6. Seed Hotels, Attractions and Speakers only when their tables are empty.
  // These records are editable in the admin CMS after initial setup.
  const existingHotelCount = await prisma.accommodationHotel.count();
  if (existingHotelCount === 0) {
    await prisma.accommodationHotel.createMany({
      data: initialHotels.map(({ id, ...hotel }) => ({
        ...hotel,
        updatedAt: new Date()
      }))
    });
  } else {
    console.log(`Preserving ${existingHotelCount} existing admin-managed hotels.`);
  }

  const existingAttractionCount = await prisma.attraction.count();
  if (existingAttractionCount === 0) {
    await prisma.attraction.createMany({
      data: initialAttractions.map(({ id, name, ...attraction }) => ({
        ...attraction,
        name,
        title: name,
        updatedAt: new Date()
      }))
    });
  } else {
    console.log(`Preserving ${existingAttractionCount} existing admin-managed attractions.`);
  }

  const existingSpeakerCount = await prisma.speaker.count();
  if (existingSpeakerCount === 0) {
    await prisma.speaker.createMany({
      data: initialSpeakers.map(({ id, ...speaker }, index) => ({
        ...speaker,
        imageUrl: speaker.photoUrl,
        displayOrder: index,
        updatedAt: new Date()
      }))
    });
  } else {
    console.log(`Preserving ${existingSpeakerCount} existing admin-managed speakers.`);
  }

  // 7. Seed Default Admin User
  console.log('Seeding Admin User (admin@vit.edu)...');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@vit.edu';
  const adminPassword = process.env.ADMIN_PASSWORD || env.ADMIN_PASSWORD;
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    // Do not reset an administrator's password every time the seed runs.
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      role: 'ADMIN'
    }
  });

  console.log('✅ ICCTIT 2027 database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
