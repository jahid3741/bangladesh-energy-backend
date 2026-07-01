import mongoose from 'mongoose';
import { env } from '../config/env';
import { logger } from '../helpers/logger';

export const connectDatabase = async (): Promise<void> => {
  try {
    mongoose.connection.on('connected', () => {
      logger.info('🔌 [database]: MongoDB connection established successfully');
    });

    mongoose.connection.on('error', (err) => {
      logger.error(`❌ [database]: MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('🔌 [database]: MongoDB connection disconnected');
    });

    await mongoose.connect(env.MONGODB_URI);
  } catch (error) {
    logger.error('❌ [database]: Initial MongoDB connection failed:', error);
    process.exit(1);
  }
};
