import { prisma } from './lib/prisma';
import { Role, Condition } from '@prisma/client';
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

/** Load the sample lost and found items, but only into an empty Item table. */
async function seedItems() {
  const existing = await prisma.item.count();
  if (existing > 0) {
    console.log(`  Items already in the database (${existing}), skipping sample items`);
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
  for (const data of config.defaultData) {
    const condition = data.condition as Condition || Condition.good;
    console.log(`  Adding stuff: ${JSON.stringify(data)}`);
     
    await prisma.stuff.upsert({
      where: { id: config.defaultData.indexOf(data) + 1 },
      update: {},
      create: {
        name: data.name,
        quantity: data.quantity,
        owner: data.owner,
        condition,
      },
    });
  }
  await seedItems();
}
main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
