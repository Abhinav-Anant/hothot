import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create default admin user for testing (john@doe.com / johndoe123)
  const hashedPasswordTest = await bcrypt?.hash('johndoe123', 10);
  await prisma?.user?.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      password: hashedPasswordTest,
      name: 'Test Admin',
      role: 'admin',
    },
  });

  // Create main admin user (admin@leoprime.com / Admin@LeoPrime2026)
  const hashedPasswordAdmin = await bcrypt?.hash('Admin@LeoPrime2026', 10);
  await prisma?.user?.upsert({
    where: { email: 'admin@leoprime.com' },
    update: {},
    create: {
      email: 'admin@leoprime.com',
      password: hashedPasswordAdmin,
      name: 'Administrator',
      role: 'admin',
    },
  });

  // Create default router from environment variables
  await prisma?.router?.upsert({
    where: { name: 'Default Router' },
    update: {
      host: process.env.MIKROTIK_HOST || '192.168.10.1',
      username: process.env.MIKROTIK_USERNAME || 'Spiderlink',
      password: process.env.MIKROTIK_PASSWORD || 'SpiderSpider@321',
    },
    create: {
      name: 'Default Router',
      host: process.env.MIKROTIK_HOST || '192.168.10.1',
      username: process.env.MIKROTIK_USERNAME || 'Spiderlink',
      password: process.env.MIKROTIK_PASSWORD || 'SpiderSpider@321',
      isActive: true,
      location: 'Main Location',
    },
  });

  console.log('Router seeded successfully!');

  // Create system config defaults
  await prisma?.systemConfig?.upsert({
    where: { key: 'mikrotik_host' },
    update: {},
    create: {
      key: 'mikrotik_host',
      value: '192.168.10.1',
      description: 'MikroTik router IP address',
    },
  });

  await prisma?.systemConfig?.upsert({
    where: { key: 'default_upload_speed' },
    update: {},
    create: {
      key: 'default_upload_speed',
      value: 'unlimited',
      description: 'Default upload speed for codes',
    },
  });

  console.log('Database seeded successfully!');
}

main()
  ?.catch((e) => {
    console.error('Error seeding database:', e);
    process?.exit(1);
  })
  ?.finally(async () => {
    await prisma?.$disconnect();
  });
