const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/reviewshield_db';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: process.env.NODE_ENV !== 'production'
    });

    console.log(`[MongoDB Connected] Host: ${conn.connection.host} | Database: ${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error(`[MongoDB Error Event]: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB Disconnected] Attempting reconnection...');
    });

    return conn;
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    console.warn('[MongoDB Notice] Ensure MongoDB is running locally on port 27017 or configure MONGODB_URI with a valid MongoDB Atlas connection string in server/.env');
    // In dev mode, return null instead of throwing unhandled exit so server can still serve health check
    if (process.env.NODE_ENV === 'test') {
      throw error;
    }
    return null;
  }
};

module.exports = connectDB;
