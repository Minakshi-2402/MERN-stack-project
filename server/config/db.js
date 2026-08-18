const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/private_events';

  try {
    // Attempt standard connection with 2.5s timeout
    const conn = await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`✅ MongoDB Connected to Primary Daemon: ${conn.connection.host}/${conn.connection.name}`);
  } catch (primaryErr) {
    console.warn(`⚠️ Could not connect to primary MongoDB at ${primaryUri}: ${primaryErr.message}`);
    console.log('🔄 Initializing in-memory fallback MongoDB instance (MongoMemoryServer)...');

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memoryUri = memoryServer.getUri();
      
      const conn = await mongoose.connect(memoryUri);
      console.log(`✅ MongoDB Connected to In-Memory Fallback: ${memoryUri}`);
    } catch (memErr) {
      console.error(`❌ In-memory MongoDB failed to start: ${memErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
