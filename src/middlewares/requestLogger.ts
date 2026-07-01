import morgan, { StreamOptions } from 'morgan';
import { env } from '../config/env';
import { logger } from '../helpers/logger';

const stream: StreamOptions = {
  write: (message) => logger.http(message.trim()),
};

const skip = () => {
  return env.NODE_ENV === 'test';
};

const format = env.NODE_ENV === 'development' ? 'dev' : 'combined';

export const requestLogger = morgan(format, { stream, skip });
