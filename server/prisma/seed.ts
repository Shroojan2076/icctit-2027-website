import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env';
import {
  initialConferenceConfig,
  initialImportantDates,
  initialTracks,
  initialCommitteeMembers,
  initialRegistrationTiers
} from '../src/config/seedData';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting ICCTIT 2027 database seed...');

  // 1. Seed Conference Config
  console.log('Seeding ConferenceConfig...');
  await prisma.conferenceConfig.upsert({
    where: { id: 1 },
    update: initialConferenceConfig,
    create: {
      id: 1,
      ...initialConferenceConfig
    }
  });

  // 2. Clear & Seed Important Dates
  console.log('Seeding Important Dates...');
  await prisma.importantDate.deleteMany();
  for (const dateItem of initialImportantDates) {
    await prisma.importantDate.create({
      data: {
        label: dateItem.label,
        dateText: dateItem.dateText,
        isoDate: dateItem.isoDate ? new Date(dateItem.isoDate) : null,
        extendedText: dateItem.extendedText,
        category: dateItem.category,
        displayOrder: dateItem.displayOrder,
        isActive: dateItem.isActive
      }
    });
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

  // 4. Clear & Seed Committee Members
  console.log(`Seeding ${initialCommitteeMembers.length} Committee Members...`);
  await prisma.committeeMember.deleteMany();
  for (const member of initialCommitteeMembers) {
    await prisma.committeeMember.create({
      data: {
        fullName: member.fullName,
        roleOrAffiliation: member.roleOrAffiliation,
        category: member.category,
        categoryLabel: member.categoryLabel,
        displayOrder: member.displayOrder
      }
    });
  }

  // 5. Clear & Seed Registration Tiers
  console.log('Seeding Registration Tiers...');
  for (const tier of initialRegistrationTiers) {
    await prisma.registrationTier.upsert({
      where: { memberCategory: tier.memberCategory },
      update: {
        indianFeeDisplay: tier.indianFeeDisplay,
        indianBaseFeeInr: tier.indianBaseFeeInr,
        gstPercent: tier.gstPercent,
        indianTotalFeeInr: tier.indianTotalFeeInr,
        foreignFeeUsd: tier.foreignFeeUsd,
        isIeeeMember: tier.isIeeeMember,
        participantType: tier.participantType,
        displayOrder: tier.displayOrder
      },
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

  // 6. Seed Default Admin User
  console.log('Seeding Admin User (admin@vit.edu)...');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@vit.edu';
  const adminPassword = process.env.ADMIN_PASSWORD || env.ADMIN_PASSWORD;
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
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
