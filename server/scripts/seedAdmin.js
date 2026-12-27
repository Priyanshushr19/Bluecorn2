import '../config/loadEnv.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';
import CompanySettings from '../models/CompanySettings.js';
import Category from '../models/Category.js';

const INITIAL_CATEGORIES = [
  {
    name: 'Natural Herbs',
    description: 'Carefully selected whole natural herbs harvested for botanical applications.',
    image: { url: '/images/cat-natural-herbs.jpg', format: 'jpg' },
    displayOrder: 1,
    published: true,
  },
  {
    name: 'Herbal Seeds',
    description: 'Aromatic and earthy herbal seeds curated for diverse botanical needs.',
    image: { url: '/images/cat-herbal-seeds.jpg', format: 'jpg' },
    displayOrder: 2,
    published: true,
  },
  {
    name: 'Dried Roots',
    description: 'Traditional dried botanical roots and barks preserved with care.',
    image: { url: '/images/cat-dried-roots.jpg', format: 'jpg' },
    displayOrder: 3,
    published: true,
  },
  {
    name: 'Herbal Flowers',
    description: 'Delicate dried blossoms and petals rich in natural botanical character.',
    image: { url: '/images/cat-herbal-flowers.jpg', format: 'jpg' },
    displayOrder: 4,
    published: true,
  },
  {
    name: 'Herbal Leaves',
    description: 'Whole and cut botanical leaves prepared with thoughtful handling.',
    image: { url: '/images/cat-herbal-leaves.jpg', format: 'jpg' },
    displayOrder: 5,
    published: true,
  },
  {
    name: 'Herbal Powders',
    description: 'Finely milled herbal powders ready for formulation and trade enquiries.',
    image: { url: '/images/cat-herbal-powders.jpg', format: 'jpg' },
    displayOrder: 6,
    published: true,
  },
];

async function seed() {
  await connectDB();

  const existingAdmin = await Admin.findOne();
  if (existingAdmin) {
    console.log(`Single admin already exists (${existingAdmin.email}). Skipping admin creation.`);
  } else {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || 'Bluecorn Administrator';

    if (!email || !password) {
      throw new Error(
        'Please set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running the seed script.'
      );
    }

    const admin = await Admin.create({ name, email, password, role: 'ADMIN' });
    console.log(`Created single ADMIN account: ${admin.email}`);
  }

  await CompanySettings.getSingleton();
  console.log('Verified singleton CompanySettings document.');

  for (const cat of INITIAL_CATEGORIES) {
    const exists = await Category.findOne({ name: cat.name });
    if (!exists) {
      await Category.create(cat);
      console.log(`Seeded category: ${cat.name}`);
    }
  }

  console.log('Seed completed.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
