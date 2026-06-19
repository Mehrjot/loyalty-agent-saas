import mongoose from 'mongoose';
import { config } from './index';

export async function connectMongo(): Promise<void> {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('[mongo] connected:', config.mongoUri);
  } catch (err) {
    console.error('[mongo] connection failed:', (err as Error).message);
    throw err;
  }
}
