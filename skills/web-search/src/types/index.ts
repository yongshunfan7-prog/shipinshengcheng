/**
 * 搜索类型
 */
export type SearchType = 'general' | 'code' | 'documentation';

/**
 * 搜索请求
 */
export interface SearchRequest {
  query: string;
  type: SearchType;
  limit?: number;
  offset?: number;
  filters?: SearchFilters;
}

/**
 * 搜索过滤器
 */
export interface SearchFilters {
  language?: string;
  since?: string;
  until?: string;
  source?: string[];
  sortBy?: 'relevance' | 'date' | 'popularity';
}

/**
 * 搜索结果
 */
export interface SearchResult {
  id: string;
  title: string;
  url: string;
  description: string;
  source: 'website' | 'github' | 'documentation' | 'video';
  relevance: number;
  metadata?: Record<string, any>;
  timestamp?: string;
}

/**
 * 搜索响应
 */
export interface SearchResponse {
  status: 'success' | 'error';
  data: SearchResult[];
  total: number;
  pageInfo: {
    current: number;
    size: number;
    total: number;
  };
  error?: string;
}

/**
 * 搜索历史
 */
export interface SearchHistory {
  id: string;
  userId: string;
  query: string;
  type: SearchType;
  filters?: SearchFilters;
  resultCount: number;
  createdAt: Date;
  sharedWith?: string[];
  tags?: string[];
}

/**
 * 用户权限
 */
export enum UserRole {
  VIEWER = 'viewer',
  EDITOR = 'editor',
  ADMIN = 'admin'
}

/**
 * API 错误
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
