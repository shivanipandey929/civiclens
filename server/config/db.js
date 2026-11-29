import mongoose from 'mongoose';
import dns from 'dns';
import { MongoMemoryServer } from 'mongodb-memory-server';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Use reliable DNS servers for Atlas SRV resolution on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in environments where setting DNS is restricted
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const memDbPath = path.join(__dirname, '../.mongo-tmp');

let mongodInstance = null;

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI?.trim();

    if (uri && uri !== 'mongodb://localhost:27017/civiclens') {
      try {
        console.log(`📡 Connecting to configured MongoDB...`);
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 10000
        });
        console.log(`✅ MongoDB Connected to Atlas/External: ${conn.connection.host}`);
        return conn;
      } catch (externalErr) {
        console.warn(`⚠️ Configured MongoDB connection failed: ${externalErr.message}`);
        console.log(`🔄 Falling back to in-memory MongoDB instance for zero-friction demo...`);
      }
    } else if (uri) {
      try {
        console.log(`📡 Attempting local MongoDB connection...`);
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 3000
        });
        console.log(`✅ MongoDB Connected locally: ${conn.connection.host}`);
        return conn;
      } catch (localErr) {
        console.warn(`⚠️ Local MongoDB not running (${localErr.message}).`);
        console.log(`🔄 Starting embedded MongoDB Memory Server for seamless hackathon run...`);
      }
    }

    // Zero-friction fallback: Start MongoMemoryServer with dedicated workspace storage path
    if (!fs.existsSync(memDbPath)) {
      fs.mkdirSync(memDbPath, { recursive: true });
    }

    mongodInstance = await MongoMemoryServer.create({
      instance: {
        dbPath: memDbPath
      }
    });
    const memoryUri = mongodInstance.getUri();
    const conn = await mongoose.connect(memoryUri);
    console.log(`🚀 In-Memory MongoDB Server running at: ${memoryUri}`);
    console.log(`💡 Tip: For persistent production storage, set MONGODB_URI in server/.env`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export const closeDB = async () => {
  try {
    if (mongoose.connection && mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongodInstance) {
      await mongodInstance.stop({ doCleanup: true, force: true });
      mongodInstance = null;
    }
  } catch (err) {
    // Silent catch on shutdown
  }
};

process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeDB();
  process.exit(0);
});
