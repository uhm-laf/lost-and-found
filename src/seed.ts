import { prisma } from './lib/prisma';
import { Role } from '@prisma/client';
import { hash } from 'bcrypt';
import * as config from '../config/settings.development.json';
import { sampleItems } from './lib/sampleItems';

/** Photos already in public/images/items, matched to sample items by title. */
const samplePhotos: Record<string, string[]> = {
  Wallet: ['/images/items/wallet.jpg'],
  'AirPods (Gen 3)': ['/images/items/airpod.jpg'],
  'Water Bottle': ['/images/items/waterbottle.jpg'],
  Backpack: ['/images/items/backpack.jpg'],
  'Car Keys': ['/images/items/keys.jpg'],
};

/** Rewards the owners of some sample lost items are offering (whole dollars, paid in person). */
const sampleRewards: Record<string, number> = {
  'AirPods (Gen 3)': 20,
  Backpack: 30,
  'Car Keys': 25,
  'ICS 314 Notebook': 10,
};

/** Gives the sample lost items their rewards if they don't have one yet (safe to run again). */
async function seedRewards() {
  for (const item of sampleItems) {
    const reward = sampleRewards[item.title];
    if (item.type === 'lost' && reward) {
      const updated = await prisma.item.updateMany({
        where: { title: item.title, owner: item.owner, type: 'lost', reward: null },
        data: { reward },
      });
      if (updated.count > 0) console.log(`  Adding $${reward} reward to: ${item.title}`);
    }
  }
}

/** Load the sample lost and found items, but only into an empty Item table. */
async function seedItems() {
  const existing = await prisma.item.count();
  if (existing > 0) {
    console.log(`  Items already in the database (${existing}), skipping sample items`);
    await seedRewards();
    return;
  }
  for (const item of sampleItems) {
    console.log(`  Adding item: ${item.type} ${item.title}`);
    await prisma.item.create({
      data: {
        type: item.type,
        title: item.title,
        category: item.category,
        location: item.location,
        postedAt: new Date(`${item.postedAt}:00-10:00`),
        description: item.description,
        status: item.status,
        owner: item.owner,
        photos: samplePhotos[item.title] ?? item.photos,
        reward: item.type === 'lost' ? (sampleRewards[item.title] ?? null) : null,
      },
    });
  }
}

async function main() {
  console.log('Seeding the database');
  const password = await hash('changeme', 10);
  config.defaultAccounts.forEach(async (account) => {
    const role = account.role as Role || Role.USER;
    console.log(`  Creating user: ${account.email} with role: ${role}`);
    await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        email: account.email,
        password,
        role,
      },
    });
    // console.log(`  Created user: ${user.email} with role: ${user.role}`);
  });
  await seedItems();
}
main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
