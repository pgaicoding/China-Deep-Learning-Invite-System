import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { requestId } from 'hono/request-id';

import { inviteRoutes } from './routes/invite';
import { adminRoutes } from './routes/admin';
import { healthRoutes } from './routes/health';
import { errorHandler } from './middleware/error-handler';
import { rateLimiter } from './middleware/rate-limiter';
import { apiKeyAuth } from './middleware/auth';
import { requestLogger } from './middleware/request-logger';
import { config } from './config';
import { logger as appLogger } from './lib/logger';

const app = new Hono();

// 全局中间件
app.use('*', requestId());
app.use('*', logger());
app.use('*', prettyJSON());
app.use('*', cors({
  origin: ['https://www.chinadeeplearning.com', 'https://chinadeeplearning.com'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,
}));

// 自定义中间件
app.use('*', requestLogger);
app.use('/api/*', rateLimiter);

// 健康检查路由 (不需要认证)
app.route('/health', healthRoutes);

// API路由 (需要认证)
app.use('/api/*', apiKeyAuth);
app.route('/api/v1/invite', inviteRoutes);
app.route('/api/v1/admin', adminRoutes);

// 根路径
app.get('/', (c) => {
  return c.json({
    success: true,
    data: {
      service: 'China Deep Learning Invite System',
      version: '1.0.0',
      status: 'running',
      timestamp: new Date().toISOString(),
    },
  });
});

// 404处理
app.notFound((c) => {
  return c.json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'API endpoint not found',
    },
    metadata: {
      request_id: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  }, 404);
});

// 错误处理
app.onError(errorHandler);

const port = config.port;

appLogger.info(`Starting server on port ${port}`);

serve({
  fetch: app.fetch,
  port,
});

appLogger.info(`🚀 China Deep Learning Invite System API is running on http://localhost:${port}`);

export default app;