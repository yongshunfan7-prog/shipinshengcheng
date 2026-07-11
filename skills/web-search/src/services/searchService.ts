import axios from 'axios';
import { SearchRequest, SearchResponse, SearchResult } from '../types';
import { logger } from '../utils/logger';

export class SearchService {
  private bingApiKey: string;
  private bingEndpoint: string;

  constructor() {
    this.bingApiKey = process.env.BING_SEARCH_API_KEY || '';
    this.bingEndpoint = process.env.BING_SEARCH_ENDPOINT || 'https://api.bing.microsoft.com/v7.0/search';
  }

  /**
   * 执行搜索
   */
  async search(request: SearchRequest): Promise<SearchResponse> {
    try {
      logger.info(`执行搜索: ${request.query}, 类型: ${request.type}`);

      switch (request.type) {
        case 'general':
          return await this.generalSearch(request);
        case 'code':
          return await this.codeSearch(request);
        case 'documentation':
          return await this.documentationSearch(request);
        default:
          throw new Error(`不支持的搜索类型: ${request.type}`);
      }
    } catch (error) {
      logger.error(`搜索失败: ${error}`);
      return {
        status: 'error',
        data: [],
        total: 0,
        pageInfo: { current: 1, size: 0, total: 0 },
        error: error instanceof Error ? error.message : '搜索失败'
      };
    }
  }

  /**
   * 通用网络搜索
   */
  private async generalSearch(request: SearchRequest): Promise<SearchResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', request.query);
      params.append('count', String(request.limit || 10));
      params.append('offset', String(request.offset || 0));

      if (request.filters?.language) {
        params.append('setLang', request.filters.language);
      }

      const response = await axios.get(this.bingEndpoint, {
        params,
        headers: {
          'Ocp-Apim-Subscription-Key': this.bingApiKey
        }
      });

      const results = this.formatBingResults(response.data.webPages?.value || []);

      return {
        status: 'success',
        data: results,
        total: response.data.webPages?.totalEstimatedMatches || 0,
        pageInfo: {
          current: Math.floor((request.offset || 0) / (request.limit || 10)) + 1,
          size: request.limit || 10,
          total: Math.ceil((response.data.webPages?.totalEstimatedMatches || 0) / (request.limit || 10))
        }
      };
    } catch (error) {
      logger.error(`通用搜索失败: ${error}`);
      throw error;
    }
  }

  /**
   * 代码搜索
   */
  private async codeSearch(request: SearchRequest): Promise<SearchResponse> {
    try {
      // 使用 GitHub Search API
      let query = `${request.query} type:code`;

      if (request.filters?.language) {
        query += ` language:${request.filters.language}`;
      }

      const response = await axios.get('https://api.github.com/search/code', {
        params: {
          q: query,
          per_page: request.limit || 10,
          page: Math.floor((request.offset || 0) / (request.limit || 10)) + 1
        },
        headers: {
          Authorization: `token ${process.env.GITHUB_TOKEN}`,
          Accept: 'application/vnd.github.v3+json'
        }
      });

      const results = this.formatGithubResults(response.data.items || []);

      return {
        status: 'success',
        data: results,
        total: response.data.total_count || 0,
        pageInfo: {
          current: Math.floor((request.offset || 0) / (request.limit || 10)) + 1,
          size: request.limit || 10,
          total: Math.ceil((response.data.total_count || 0) / (request.limit || 10))
        }
      };
    } catch (error) {
      logger.error(`代码搜索失败: ${error}`);
      throw error;
    }
  }

  /**
   * 文档搜索
   */
  private async documentationSearch(request: SearchRequest): Promise<SearchResponse> {
    try {
      // 搜索文档来源
      const docSources = request.filters?.source || ['mdn', 'official'];
      const query = `${request.query} ${docSources.map(s => `site:${this.getDocSite(s)}`).join(' OR ')}`;

      const params = new URLSearchParams();
      params.append('q', query);
      params.append('count', String(request.limit || 10));

      const response = await axios.get(this.bingEndpoint, {
        params,
        headers: {
          'Ocp-Apim-Subscription-Key': this.bingApiKey
        }
      });

      const results = this.formatBingResults(response.data.webPages?.value || []);

      return {
        status: 'success',
        data: results.map(r => ({ ...r, source: 'documentation' as const })),
        total: response.data.webPages?.totalEstimatedMatches || 0,
        pageInfo: {
          current: 1,
          size: request.limit || 10,
          total: Math.ceil((response.data.webPages?.totalEstimatedMatches || 0) / (request.limit || 10))
        }
      };
    } catch (error) {
      logger.error(`文档搜索失败: ${error}`);
      throw error;
    }
  }

  /**
   * 格式化 Bing 结果
   */
  private formatBingResults(items: any[]): SearchResult[] {
    return items.map((item, index) => ({
      id: `bing_${index}`,
      title: item.name,
      url: item.url,
      description: item.snippet,
      source: 'website',
      relevance: 1 - index * 0.05,
      timestamp: item.datePublished
    }));
  }

  /**
   * 格式化 GitHub 结果
   */
  private formatGithubResults(items: any[]): SearchResult[] {
    return items.map((item, index) => ({
      id: `github_${item.id}`,
      title: `${item.repository.full_name}: ${item.name}`,
      url: item.html_url,
      description: `在 ${item.repository.full_name} 中找到的代码文件`,
      source: 'github',
      relevance: 1 - index * 0.05,
      metadata: {
        language: item.language,
        repo: item.repository.full_name,
        path: item.path
      }
    }));
  }

  /**
   * 获取文档网站
   */
  private getDocSite(source: string): string {
    const sites: Record<string, string> = {
      'mdn': 'developer.mozilla.org',
      'official': 'documentation.com',
      'typescript': 'typescriptlang.org',
      'nodejs': 'nodejs.org',
      'react': 'react.dev',
      'vue': 'vuejs.org'
    };
    return sites[source] || source;
  }
}
