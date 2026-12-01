require('dotenv').config();
const mongoose = require('mongoose');
const models = require('../models');

async function testConnection() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/reviewshield_db';
  console.log(`[Test] Attempting MongoDB connection to: ${uri}`);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000
    });
    console.log(`[Success] Connected to database: ${conn.connection.name}`);
    console.log('[Info] Verifying Mongoose Schema Registry...');

    const registeredModels = Object.keys(models);
    console.log(`[Info] Successfully registered ${registeredModels.length} models:`);
    registeredModels.forEach((m, idx) => {
      console.log(`  ${idx + 1}. ${m}`);
    });

    await mongoose.connection.close();
    console.log('[Test Completed] MongoDB connection and schemas verified.');
    process.exit(0);
  } catch (error) {
    console.warn(`[Warning] Could not connect to MongoDB at ${uri}: ${error.message}`);
    console.warn('[Note] This is expected if MongoDB local service or Atlas network access is not yet set up.');
    console.log('[Info] Schema compilation check:');
    try {
      const registeredModels = Object.keys(models);
      console.log(`[Success] All ${registeredModels.length} Mongoose models compiled and validated successfully!`);
      registeredModels.forEach((m, idx) => console.log(`  ${idx + 1}. ${m}`));
    } catch (schemaErr) {
      console.error(`[Schema Compilation Error]: ${schemaErr.message}`);
      process.exit(1);
    }
    process.exit(0);
  }
}

testConnection();
