import http from 'http';
import app from './app';
import { env } from './config/env';
import { logger } from './helpers/logger';
import { connectDatabase } from './database/connection';

const server = http.createServer(app);

const startServer = async () => {
  try {
    await connectDatabase();
    server.listen(env.PORT, () => {
      logger.info(`⚡ [server]: Server is running in ${env.NODE_ENV} mode on port ${env.PORT}`);
      logger.info(`🔗 [server]: API client endpoint expected at ${env.CLIENT_URL}`);
    });
  } catch (error) {
    logger.error('❌ [server]: Failed to start server due to connection error:', error);
    process.exit(1);
  }
};

const gracefulShutdown = (signal: string) => {
  logger.warn(`Received ${signal}. Shutting down HTTP server gracefully...`);
  server.close(() => {
    logger.info('HTTP server closed successfully.');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}`);
  logger.error(error.stack || 'No stack trace available');
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason instanceof Error ? reason.message : reason}`);
  if (reason instanceof Error && reason.stack) {
    logger.error(reason.stack);
  }
  gracefulShutdown('UNHANDLED_REJECTION');
});

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer();
