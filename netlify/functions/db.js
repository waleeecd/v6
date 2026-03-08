const mongoose = require('mongoose');

let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb && cachedDb.readyState === 1) {
    return cachedDb;
  }
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;
  if (!uri) {
    throw new Error('No MongoDB connection string found in environment variables');
  }
  const conn = await mongoose.connect(uri);
  cachedDb = conn.connection;
  return cachedDb;
}

module.exports = { connectToDatabase };
