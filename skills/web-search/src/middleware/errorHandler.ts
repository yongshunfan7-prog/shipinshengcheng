import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types';
import { logger } from '../utils/logger';

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  logger.error(`错误: ${err.message}`, { stack: err.stack });

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      status: 'error',
      error: err.message,
      code: err.code
    });
  }

  res.status(500).json({
    status: 'error',
    error: '内部服务器错误'
  });
}
