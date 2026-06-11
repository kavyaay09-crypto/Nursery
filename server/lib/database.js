import mongoose from 'mongoose';

export let mongoConnected = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('MONGODB_URI not set. Using local JSON storage.');
    return;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    mongoConnected = true;
    console.log('✅ Connected to MongoDB.');
  } catch (error) {
    console.warn(`⚠️ MongoDB unavailable (${error.message}). Falling back to local storage.`);
  }
}
