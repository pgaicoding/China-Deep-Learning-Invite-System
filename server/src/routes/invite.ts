import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { z } from 'zod';

import { inviteService } from '../services/invite-service';
import { deviceService } from '../services/device-service';
import { logger } from '../lib/logger';
import { createSuccessResponse, createErrorResponse } from '../lib/response';

const app = new Hono();

// 验证请求模式
const validateSchema = z.object({
  code: z.string().min(1, 'Invite code is required'),
  app_id: z.string().min(1, 'App ID is required'),
  device_fingerprint: z.string().min(32, 'Device fingerprint must be at least 32 characters'),
  action: z.enum(['validate', 'access']).default('validate'),
  client_info: z.object({
    ip: z.string().optional(),
    user_agent: z.string().optional(),
    referrer: z.string().optional(),
    language: z.string().optional(),
    timezone: z.string().optional(),
  }).optional(),
});

const statusQuerySchema = z.object({
  include_devices: z.string().transform(val => val === 'true').optional(),
  include_logs: z.string().transform(val => val === 'true').optional(),
});

const unbindSchema = z.object({
  code: z.string().min(1, 'Invite code is required'),
  device_fingerprint: z.string().min(32, 'Device fingerprint is required'),
  reason: z.string().min(1, 'Reason is required'),
  contact_info: z.string().optional(),
});

// 邀请码验证接口
app.post('/validate', validator('json', validateSchema), async (c) => {
  const startTime = Date.now();
  const requestId = c.get('requestId');

  try {
    const body = c.req.valid('json');
    const { code, app_id, device_fingerprint, action, client_info } = body;

    logger.info('Validating invite code', {
      requestId,
      code: code.substring(0, 8) + '***', // 部分隐藏邀请码
      app_id,
      action,
      device_fingerprint: device_fingerprint.substring(0, 8) + '***',
    });

    // 验证邀请码
    const result = await inviteService.validateInviteCode({
      code,
      appId: app_id,
      deviceFingerprint: device_fingerprint,
      action,
      clientInfo: client_info,
      requestId,
    });

    const processingTime = Date.now() - startTime;

    if (result.valid) {
      logger.info('Invite code validation successful', {
        requestId,
        code: code.substring(0, 8) + '***',
        processingTime,
      });

      return c.json(createSuccessResponse(result, {
        request_id: requestId,
        processing_time_ms: processingTime,
      }));
    } else {
      logger.warn('Invite code validation failed', {
        requestId,
        code: code.substring(0, 8) + '***',
        error: result.error,
        processingTime,
      });

      return c.json(createErrorResponse(
        result.error?.code || 'VALIDATION_FAILED',
        result.error?.message || 'Invite code validation failed',
        result.error?.details,
        { request_id: requestId }
      ), 403);
    }
  } catch (error) {
    const processingTime = Date.now() - startTime;

    logger.error('Invite code validation error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
      processingTime,
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'An internal server error occurred',
      null,
      { request_id: requestId }
    ), 500);
  }
});

// 邀请码状态查询接口
app.get('/:code/status', validator('query', statusQuerySchema), async (c) => {
  const requestId = c.get('requestId');

  try {
    const code = c.req.param('code');
    const query = c.req.valid('query');

    logger.info('Querying invite code status', {
      requestId,
      code: code.substring(0, 8) + '***',
      query,
    });

    const status = await inviteService.getInviteCodeStatus(code, {
      includeDevices: query.include_devices,
      includeLogs: query.include_logs,
    });

    if (!status) {
      return c.json(createErrorResponse(
        'INVITE_CODE_NOT_FOUND',
        'Invite code not found',
        null,
        { request_id: requestId }
      ), 404);
    }

    return c.json(createSuccessResponse(status, {
      request_id: requestId,
    }));
  } catch (error) {
    logger.error('Invite code status query error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'An internal server error occurred',
      null,
      { request_id: requestId }
    ), 500);
  }
});

// 设备解绑申请接口
app.post('/unbind-device', validator('json', unbindSchema), async (c) => {
  const requestId = c.get('requestId');

  try {
    const body = c.req.valid('json');
    const { code, device_fingerprint, reason, contact_info } = body;

    logger.info('Processing device unbind request', {
      requestId,
      code: code.substring(0, 8) + '***',
      device_fingerprint: device_fingerprint.substring(0, 8) + '***',
      reason,
    });

    const result = await deviceService.createUnbindRequest({
      inviteCode: code,
      deviceFingerprint: device_fingerprint,
      reason,
      contactInfo: contact_info,
    });

    return c.json(createSuccessResponse({
      unbind_request_id: result.id,
      status: result.status,
      estimated_processing_time: '24小时内',
      message: '解绑申请已提交，我们将在24小时内处理',
    }, {
      request_id: requestId,
    }));
  } catch (error) {
    logger.error('Device unbind request error', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json(createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'An internal server error occurred',
      null,
      { request_id: requestId }
    ), 500);
  }
});

export { app as inviteRoutes };