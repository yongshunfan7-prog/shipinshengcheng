import { Router, Request, Response } from 'express';
import { SearchService } from '../services/searchService';
import { SearchRequest } from '../types';
import { validateSearch } from '../middleware/validation';
import { logger } from '../utils/logger';

const router = Router();
const searchService = new SearchService();

/**
 * POST /api/search
 * 执行搜索
 */
router.post('/', validateSearch, async (req: Request, res: Response) => {
  try {
    const searchRequest: SearchRequest = req.body;
    logger.info(`搜索请求: ${JSON.stringify(searchRequest)}`);

    const result = await searchService.search(searchRequest);
    res.json(result);
  } catch (error) {
    logger.error(`搜索路由错误: ${error}`);
    res.status(500).json({
      status: 'error',
      error: error instanceof Error ? error.message : '搜索失败'
    });
  }
});

/**
 * GET /api/search/types
 * 获取支持的搜索类型
 */
router.get('/types', (req: Request, res: Response) => {
  res.json({
    types: ['general', 'code', 'documentation'],
    descriptions: {
      general: '通用网络搜索',
      code: '代码仓库搜索',
      documentation: '技术文档搜索'
    }
  });
});

export { router as searchRoutes };
