import { Hono } from 'hono';
import { createSuccessResponse } from '../lib/response';
import { db } from '../lib/database';
import { config } from '../config';

const app = new Hono();

// 基础健康检查
app.get('/', async (c) => {
  try {
    // 检查数据库连接
    await db.$queryRaw`SELECT 1`;

    const healthData = {
      status: 'healthy',
      service: 'China Deep Learning Invite System',
      version: '1.0.0',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      database: 'connected',
    };

    return c.json(createSuccessResponse(healthData));
  } catch (error) {
    const healthData = {
      status: 'unhealthy',
      service: 'China Deep Learning Invite System',
      version: '1.0.0',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
    };

    return c.json({
      success: false,
      data: healthData,
    }, 503);
  }
});

// 详细健康检查 (需要token)
app.get('/detailed', async (c) => {
  const token = c.req.query('token');

  if (token !== config.healthCheckToken) {
    return c.json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid health check token',
      },
    }, 401);
  }

  try {
    // 检查数据库连接和基本查询
    const dbStart = Date.now();
    await db.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - dbStart;

    // 检查数据库表状态
    const tableChecks = await Promise.all([
      db.application.count(),
      db.inviteCode.count(),
      db.deviceBinding.count(),
    ]);

    const healthData = {
      status: 'healthy',
      service: 'China Deep Learning Invite System',
      version: '1.0.0',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      database: {
        status: 'connected',
        latency_ms: dbLatency,
        tables: {
          applications: tableChecks[0],
          invite_codes: tableChecks[1],
          device_bindings: tableChecks[2],
        },
      },
      api: {
        port: config.port,
        rate_limit: config.rateLimit,
      },
    };

    return c.json(createSuccessResponse(healthData));
  } catch (error) {
    const healthData = {
      status: 'unhealthy',
      service: 'China Deep Learning Invite System',
      version: '1.0.0',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      database: {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    };

    return c.json({
      success: false,
      data: healthData,
    }, 503);
  }
});

// 就绪检查 (Kubernetes readiness probe)
app.get('/ready', async (c) => {
  try {
    // 快速数据库连接检查
    await db.$queryRaw`SELECT 1`;

    return c.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return c.json({
      status: 'not ready',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    }, 503);
  }
});

// 存活检查 (Kubernetes liveness probe)
app.get('/live', (c) => {
  return c.json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export { app as healthRoutes };