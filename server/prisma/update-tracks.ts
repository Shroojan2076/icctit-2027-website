import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { initialTracks } from '../src/config/seedData';

const prisma = new PrismaClient();

async function main() {
  if (!process.argv.includes('--confirm')) {
    throw new Error(
      'Refusing to update the database without explicit confirmation. ' +
      'Run: npm run prisma:update-tracks -- --confirm'
    );
  }

  console.log('Updating only the conference Track and TrackTopic tables...');

  await prisma.$transaction(async (tx) => {
    await tx.trackTopic.deleteMany();
    await tx.track.deleteMany();

    for (const track of initialTracks) {
      await tx.track.create({
        data: {
          trackNumber: track.trackNumber,
          title: track.title,
          slug: track.slug,
          iconName: track.iconName,
          topics: {
            create: track.topics.map((topicText, index) => ({
              topicText,
              displayOrder: index + 1
            }))
          }
        }
      });
    }
  });

  console.log(
    `Successfully installed ${initialTracks.length} tracks and ${initialTracks.reduce((count, track) => count + track.topics.length, 0)} topics.`
  );
}

main()
  .catch((error) => {
    console.error('Conference track update failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
