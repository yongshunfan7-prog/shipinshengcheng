import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { logger } from '../utils/logger';

const searchSchema = Joi.object({
  query: Joi.string().required().trim().min(1).max(500),
  type: Joi.string().required().valid('general', 'code', 'documentation'),
  limit: Joi.number().optional().min(1).max(100).default(10),
  offset: Joi.number().optional().min(0).default(0),
  filters: Joi.object({
    language: Joi.string().optional(),
    since: Joi.string().optional(),
    until: Joi.string().optional(),
    source: Joi.array().items(Joi.string()).optional(),
    sortBy: Joi.string().optional().valid('relevance', 'date', 'popularity')
  }).optional()
});

export function validateSearch(req: Request, res: Response, next: NextFunction) {
  const { error, value } = searchSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    logger.warn(`验证失败: ${error}`);
    return res.status(400).json({
      status: 'error',
      error: '请求验证失败',
      details: error.details.map(d => ({
        field: d.path.join('.'),
        message: d.message
      }))
    });
  }

  req.body = value;
  next();
}
