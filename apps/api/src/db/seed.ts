import { loadEnv } from '../config/env';
import { ComponentModel } from '../library/library.model';
import { connectDatabase, disconnectDatabase } from './connection';

const env = loadEnv(process.env);
if (env.NODE_ENV === 'production') throw new Error('Never seed the production database.');

const components = [
  {
    slug: 'simple-hero',
    name: 'Simple hero',
    category: 'hero',
    access: 'free',
    code: '<section>Free hero</section>',
  },
  {
    slug: 'pricing-table',
    name: 'Pricing table',
    category: 'pricing',
    access: 'premium',
    code: '<section>Premium pricing</section>',
  },
];

await connectDatabase(env.MONGODB_URI);
for (const component of components) {
  await ComponentModel.updateOne({ slug: component.slug }, component, { upsert: true });
}
await disconnectDatabase();
console.log(`Seeded ${components.length} components`);
