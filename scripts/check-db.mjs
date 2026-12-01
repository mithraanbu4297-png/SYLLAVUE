/**
 * SYLLAVUE MongoDB connectivity check.
 *
 * Usage: npm run db:check
 *
 * Reads MONGODB_URI from .env.local (via --env-file-if-exists) or the shell
 * environment. No credentials are stored in this repository.
 */

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/syllavue';
const safeUri = MONGODB_URI.replace(/\/\/[^:@/]+:[^@/]+@/, '//****:****@');

async function main() {
  console.log(`Connecting to ${safeUri} ...`);

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      bufferCommands: false,
    });
  } catch (err) {
    console.error(`❌ MongoDB unreachable: ${String(err.message).split('\n')[0]}`);
    console.error('   Start MongoDB locally, or set MONGODB_URI in .env.local.');
    process.exit(1);
  }

  const db = mongoose.connection.db;
  const ping = await db.admin().ping();
  console.log(`✅ Connected. ping=${ping.ok} db=${db.databaseName}`);

  const collections = (await db.listCollections().toArray()).sort((a, b) => a.name.localeCompare(b.name));
  if (collections.length === 0) {
    console.log('   No collections yet — run `npm run seed`.');
  }
  for (const c of collections) {
    console.log(`   ${c.name}: ${await db.collection(c.name).countDocuments()} docs`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('❌ Check failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
