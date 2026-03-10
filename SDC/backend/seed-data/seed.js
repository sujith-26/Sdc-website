import { readFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import Event from '../models/Event.js';
import Team from '../models/Team.js';
import Gallery from '../models/Gallery.js';
import ClubInfo from '../models/ClubInfo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const UPLOADS = path.join(__dirname, '..', 'uploads');
const ASSETS = path.join(__dirname, '..', '..', 'frontend', 'src', 'assets', 'images');

// ---------- helpers ----------
function ensureDir(dir) {
  mkdirSync(dir, { recursive: true });
}

function copyImages(srcDir, destSubDir) {
  const dest = path.join(UPLOADS, destSubDir);
  ensureDir(dest);
  if (!existsSync(srcDir)) {
    console.log(`  ⚠ Source not found: ${srcDir}`);
    return 0;
  }
  const files = readdirSync(srcDir);
  let count = 0;
  for (const file of files) {
    const src = path.join(srcDir, file);
    const target = path.join(dest, file);
    try {
      copyFileSync(src, target);
      count++;
    } catch {
      console.log(`  ⚠ Failed to copy: ${file}`);
    }
  }
  return count;
}

function loadJSON(name) {
  return JSON.parse(readFileSync(path.join(__dirname, name), 'utf-8'));
}

// ---------- main ----------
async function seed() {
  console.log('\n══════════════════════════════════════');
  console.log('  SDC Database Seed Script');
  console.log('══════════════════════════════════════\n');

  // Connect
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB\n');

  // 1) Copy images into uploads/
  console.log('📁 Copying images to uploads/ …');
  const teamCount = copyImages(path.join(ASSETS, 'team'), 'team');
  const eventCount = copyImages(path.join(ASSETS, 'events'), 'events');
  const galleryCount = copyImages(path.join(ASSETS, 'gallery'), 'gallery');
  const logoCount = copyImages(path.join(ASSETS, 'logo'), 'logo');
  const bannerCount = copyImages(path.join(ASSETS, 'banners'), 'banners');
  console.log(`   team: ${teamCount}  events: ${eventCount}  gallery: ${galleryCount}  logo: ${logoCount}  banners: ${bannerCount}\n`);

  // 2) Seed ClubInfo (upsert — only one document)
  console.log('🏫 Seeding ClubInfo …');
  const clubData = loadJSON('clubInfo.json');
  await ClubInfo.deleteMany({});
  await ClubInfo.create(clubData);
  console.log('   ✅ ClubInfo seeded\n');

  // 3) Seed Events
  console.log('📅 Seeding Events …');
  const eventsData = loadJSON('events.json');
  await Event.deleteMany({});
  const events = await Event.insertMany(eventsData);
  console.log(`   ✅ ${events.length} events seeded\n`);

  // 4) Seed Team
  console.log('👥 Seeding Team …');
  const teamData = loadJSON('team.json');
  await Team.deleteMany({});
  const members = await Team.insertMany(teamData);
  console.log(`   ✅ ${members.length} team members seeded\n`);

  // 5) Seed Gallery
  console.log('🖼️  Seeding Gallery …');
  const galleryData = loadJSON('gallery.json');
  await Gallery.deleteMany({});
  const images = await Gallery.insertMany(galleryData);
  console.log(`   ✅ ${images.length} gallery images seeded\n`);

  // Summary
  console.log('══════════════════════════════════════');
  console.log(`  Done! ${events.length} events | ${members.length} members | ${images.length} gallery | 1 clubInfo`);
  console.log('══════════════════════════════════════\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
