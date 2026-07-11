# 全网搜索 Skill

## 概述

全网搜索 Skill 为团队提供强大的网络搜索能力，支持通用搜索、文档搜索、代码搜索等多种场景。

## 功能特性

- 🔍 **通用网络搜索** - 基于 Bing Search API
- 📚 **文档搜索** - 搜索技术文档和教程
- 💻 **代码搜索** - 在 GitHub 中搜索代码
- 📊 **结果过滤** - 按时间、语言、类型等过滤
- 💾 **搜索历史** - 保存团队的搜索历史
- 🔐 **权限管理** - 团队成员权限控制
- 📤 **结果共享** - 在团队中分享搜索结果

## 安装

```bash
npm install
cp .env.example .env
# 编辑 .env 文件，添加 API 密钥
```

## 配置

### 环境变量

```env
# Bing Search API
BING_SEARCH_API_KEY=your_bing_api_key
BING_SEARCH_ENDPOINT=https://api.bing.microsoft.com/v7.0/search

# GitHub API
GITHUB_TOKEN=your_github_token

# 数据库
DATABASE_URL=postgresql://user:password@localhost/web_search_db

# 应用配置
NODE_ENV=development
PORT=3000
```

## 使用

### 基础搜索

```typescript
const searchClient = new WebSearchClient();
const results = await searchClient.search('关键词', {
  type: 'general',
  limit: 10,
  language: 'zh-CN'
});
```

### 代码搜索

```typescript
const results = await searchClient.search('关键词', {
  type: 'code',
  repo: 'owner/repo',
  language: 'javascript'
});
```

### 文档搜索

```typescript
const results = await searchClient.search('关键词', {
  type: 'documentation',
  sources: ['mdn', 'official-docs']
});
```

## API 端点

### POST /api/search

搜索接口

**请求体:**

```json
{
  "query": "搜索关键词",
  "type": "general|code|documentation",
  "limit": 10,
  "offset": 0,
  "filters": {
    "language": "zh-CN",
    "since": "2024-01-01"
  }
}
```

**响应:**

```json
{
  "status": "success",
  "data": [
    {
      "id": "result_1",
      "title": "结果标题",
      "url": "https://example.com",
      "description": "结果描述",
      "source": "website|github|documentation",
      "relevance": 0.95
    }
  ],
  "total": 100,
  "pageInfo": {
    "current": 1,
    "size": 10,
    "total": 10
  }
}
```

### POST /api/search/history

获取搜索历史

### POST /api/search/share

分享搜索结果

## 开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 测试
npm test

# 代码检查
npm run lint
```

## 团队协作

### 权限管理

- **查看者** - 可搜索，不可管理
- **编辑者** - 可搜索、创建收藏、管理自己的历史
- **管理员** - 完全访问，可管理团队配置和权限

### 搜索历史共享

团队成员可以：
- 查看共享的搜索历史
- 保存到个人收藏
- 添加备注和标签
- 在讨论中引用

## 最佳实践

1. **精准查询** - 使用关键词和过滤器组合获得最佳结果
2. **保存历史** - 标记重要搜索以便快速复用
3. **团队协作** - 分享有用的搜索结果给团队
4. **定期审查** - 定期检查和整理搜索历史

## 故障排查

### 搜索结果为空

- 检查查询关键词
- 尝试��同的搜索类型
- 调整过滤条件

### API 错误

- 确保 API 密钥正确配置
- 检查网络连接
- 查看日志文件获取详细错误信息

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

Apache License 2.0
