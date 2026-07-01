import { Response } from 'express';

interface ApiResponseParams<T> {
  res: Response;
  statusCode: number;
  message: string;
  data?: T;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  meta?: Record<string, any>;
}

export const sendResponse = <T>({
  res,
  statusCode,
  message,
  data = {} as T,
  meta,
}: ApiResponseParams<T>): void => {
  res.status(statusCode).json({
    success: statusCode >= 200 && statusCode < 300,
    message,
    data,
    meta,
  });
};
export type { ApiResponseParams };
