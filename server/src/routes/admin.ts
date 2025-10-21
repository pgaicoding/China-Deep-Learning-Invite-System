import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { z } from 'zod';

import { adminService } from '../services/admin-service';
import { logger } from '../lib/logger';
import { createSuccessResponse, createErrorResponse } from '../lib/response';
import { requireAdminAuth } from '../middleware/admin-auth';

const app = new Hono();

// 应用管理员认证中间件
app.use('*', requireAdminAuth);

// 验证模式
const generateCodesSchema = z.object({
  app_id: z.string().min(1, 'App ID is required'),
  count: z.number().min(1).max(1000, 'Count must be between 1 and 1000'),
  batch_name: z.string().optional(),
  valid_days: z.number().min(1).max(365).optional(),
  max_devices: z.number().min(1).max(10).optional(),
  metadata: z.any().optional(),
});

const analyticsQuerySchema = z.object({
  app_id: z.string().optional(),
  date_range: z.enum(['7d', '30d', '90d']).default('30d'),
  metrics: z.string().optional(),
  group_by: z.enum(['day', 'week', 'month']).default('day'),
});

const batchesQuerySchema = z.object({
  app_id: z.string().optional(),
  page: z.string().transform(val => parseInt(val, 10) || 1),
  limit: z.string().transform(val => Math.min(parseInt(val, 10) || 20, 100)),
  status: z.enum(['active', 'expired', 'disabled']).optional(),
});

// 批量生成邀请码
app.post('/invite/generate', validator('json', generateCodesSchema), async (c) => {
  const requestId = c.get('requestId');

  try {
    const body = c.req.valid('json');
    const { app_id, count, batch_name, valid_days, max_devices, metadata } = body;

    logger.info('Generating invite codes batch', {
      requestId,
      app_id,
      count,
      batch_name,
    });

    const result = await adminService.generateInviteCodes({
      appId: app_id,
      count,
      batchName: batch_name,
      validDays: valid_days,
      maxDevices: max_devices,
      metadata,
    });

    return c.json(createSuccessResponse({
      batch_id: result.batchId,
      app_id: result.appId,
      total_count: result.totalCount,
      codes: result.codes,
      batch_info: {
        valid_days: result.validDays,
        max_devices: result.maxDevices,
        valid_until: result.validUntil,
        created_at: result.createdAt,
      },
      download_url: `/api/v1/admin/batches/${result.batchId}/download`,
    }, {
      request_id: requestId,
    }), 201);
  } catch (error) {
    logger.error('Generate invite codes error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'Failed to generate invite codes',
      null,
      { request_id: requestId }
    ), 500);
  }
});

// 查询邀请码详情
app.get('/invite/:code', async (c) => {
  const requestId = c.get('requestId');

  try {
    const code = c.req.param('code');

    logger.info('Querying invite code details', {
      requestId,
      code: code.substring(0, 8) + '***',
    });

    const details = await adminService.getInviteCodeDetails(code);

    if (!details) {
      return c.json(createErrorResponse(
        'INVITE_CODE_NOT_FOUND',
        'Invite code not found',
        null,
        { request_id: requestId }
      ), 404);
    }

    return c.json(createSuccessResponse(details, {
      request_id: requestId,
    }));
  } catch (error) {
    logger.error('Query invite code details error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'Failed to query invite code details',
      null,
      { request_id: requestId }
    ), 500);
  }
});

// 应用统计分析
app.get('/analytics', validator('query', analyticsQuerySchema), async (c) => {
  const requestId = c.get('requestId');

  try {
    const query = c.req.valid('query');
    const { app_id, date_range, metrics, group_by } = query;

    logger.info('Generating analytics report', {
      requestId,
      app_id,
      date_range,
      metrics,
      group_by,
    });

    const analytics = await adminService.getAnalytics({
      appId: app_id,
      dateRange: date_range,
      metrics: metrics?.split(',') || ['usage', 'revenue', 'devices'],
      groupBy: group_by,
    });

    return c.json(createSuccessResponse(analytics, {
      request_id: requestId,
    }));
  } catch (error) {
    logger.error('Generate analytics error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'Failed to generate analytics',
      null,
      { request_id: requestId }
    ), 500);
  }
});

// 批次管理
app.get('/batches', validator('query', batchesQuerySchema), async (c) => {
  const requestId = c.get('requestId');

  try {
    const query = c.req.valid('query');
    const { app_id, page, limit, status } = query;

    logger.info('Querying invite batches', {
      requestId,
      app_id,
      page,
      limit,
      status,
    });

    const result = await adminService.getInviteBatches({
      appId: app_id,
      page,
      limit,
      status,
    });

    return c.json(createSuccessResponse({
      batches: result.batches,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(result.totalCount / limit),
        total_count: result.totalCount,
        limit,
      },
    }, {
      request_id: requestId,
    }));
  } catch (error) {
    logger.error('Query invite batches error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'Failed to query invite batches',
      null,
      { request_id: requestId }
    ), 500);
  }
});

// 批次下载
app.get('/batches/:batchId/download', async (c) => {
  const requestId = c.get('requestId');

  try {
    const batchId = c.req.param('batchId');

    logger.info('Downloading batch codes', {
      requestId,
      batchId,
    });

    const csvContent = await adminService.exportBatchCodes(batchId);

    if (!csvContent) {
      return c.json(createErrorResponse(
        'BATCH_NOT_FOUND',
        'Batch not found',
        null,
        { request_id: requestId }
      ), 404);
    }

    c.header('Content-Type', 'text/csv');
    c.header('Content-Disposition', `attachment; filename="invite_codes_${batchId}.csv"`);

    return c.body(csvContent);
  } catch (error) {
    logger.error('Download batch codes error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'Failed to download batch codes',
      null,
      { request_id: requestId }
    ), 500);
  }
});

export { app as adminRoutes };