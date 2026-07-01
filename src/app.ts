import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { requestLogger } from './middlewares/requestLogger';
import { errorHandler } from './middlewares/errorHandler';
import { NotFoundError } from './errors/appError';
import { sendResponse } from './helpers/apiResponse';
import categoryRoutes from './routes/categoryRoutes';
import brandRoutes from './routes/brandRoutes';
import productRoutes from './routes/productRoutes';
import reviewRoutes from './routes/reviewRoutes';
import favoriteRoutes from './routes/favoriteRoutes';
import blogRoutes from './routes/blogRoutes';
import aiRoutes from './routes/aiRoutes';
import authRoutes from './routes/authRoutes';
import { authenticate } from './middlewares/authMiddleware';
import dashboardRoutes from './routes/dashboardRoutes';

const app = express();

// 1. Security Headers
app.use(helmet());

// 2. Access Rules
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

// 3. Data Parsers
app.use(
  express.json({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    verify: (req: any, _res: any, buf: Buffer) => {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: true }));

// 4. Logging
app.use(requestLogger);

// Global Authentication parser middleware
app.use(authenticate);

// 5. Route Dispatchers (Health check and modular APIs)
app.get('/health', (_req: Request, res: Response) => {
  sendResponse({
    res,
    statusCode: 200,
    message: 'Backend API service is healthy and operational',
  });
});

app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/brands', brandRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/favorites', favoriteRoutes);
app.use('/api/v1/blogs', blogRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// 6. Catch-All Fallback for unhandled paths
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError('The requested path does not exist on this server'));
});

// 7. Global Exception Interceptor
app.use(errorHandler);

export default app;
