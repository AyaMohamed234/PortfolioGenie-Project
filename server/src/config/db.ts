import mongoose from 'mongoose';
import { config } from './env.js';

export const connectDB = async (): Promise<boolean> => {
  try {
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(' MongoDB connected successfully');
    return true;
  } catch (error) {
    console.warn(' MongoDB connection skipped/failed:', (error as Error).message);
    console.warn(' Server is running in in-memory / demo mode. For persistence, start MongoDB or update MONGO_URI.');
    return false;
  }
};
