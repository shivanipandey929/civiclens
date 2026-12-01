import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectDB, closeDB } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const runSeed = async () => {
  try {
    console.log('🚀 Running CivicLens standalone database seed script...');
    await connectDB();
    await seedDatabase();
    console.log('🎉 Seed completed successfully!');
    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error('❌ Standalone seed failed:', error);
    process.exit(1);
  }
};

runSeed();
