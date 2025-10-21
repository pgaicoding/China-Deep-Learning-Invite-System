/**
 * 常量定义
 */

// 错误代码
export const ErrorCodes = {
  // 邀请码相关错误
  INVITE_CODE_NOT_FOUND: 'INVITE_CODE_NOT_FOUND',
  INVITE_CODE_EXPIRED: 'INVITE_CODE_EXPIRED',
  INVITE_CODE_DISABLED: 'INVITE_CODE_DISABLED',
  INVITE_CODE_FORMAT_INVALID: 'INVITE_CODE_FORMAT_INVALID',

  // 设备相关错误
  DEVICE_LIMIT_EXCEEDED: 'DEVICE_LIMIT_EXCEEDED',
  DEVICE_FINGERPRINT_INVALID: 'DEVICE_FINGERPRINT_INVALID',
  DEVICE_NOT_AUTHORIZED: 'DEVICE_NOT_AUTHORIZED',

  // 应用相关错误
  APP_NOT_FOUND: 'APP_NOT_FOUND',
  APP_DISABLED: 'APP_DISABLED',
  APP_PERMISSION_DENIED: 'APP_PERMISSION_DENIED',

  // 网络和系统错误
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  INVALID_REQUEST_FORMAT: 'INVALID_REQUEST_FORMAT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

// 邀请码状态枚举
export const InviteCodeStatusEnum = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  DISABLED: 'disabled',
} as const;

// 平台枚举
export const PlatformEnum = {
  XIAOHONGSHU: 'xiaohongshu',
  WECHAT: 'wechat',
  DOUYIN: 'douyin',
  DIRECT: 'direct',
} as const;

// 日志操作类型
export const LogActionEnum = {
  VALIDATE: 'validate',
  ACCESS: 'access',
  COMPLETE: 'complete',
  ERROR: 'error',
} as const;

// SDK默认配置
export const DEFAULT_CONFIG = {
  CACHE_TIMEOUT: 300000, // 5分钟
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1秒
  REQUEST_TIMEOUT: 10000, // 10秒
} as const;

// API版本
export const API_VERSION = 'v1' as const;

// 支持的错误提示信息
export const ERROR_MESSAGES = {
  [ErrorCodes.INVITE_CODE_NOT_FOUND]: '邀请码不存在，请检查输入是否正确',
  [ErrorCodes.INVITE_CODE_EXPIRED]: '邀请码已过期，请重新购买',
  [ErrorCodes.INVITE_CODE_DISABLED]: '邀请码已被禁用，请联系客服',
  [ErrorCodes.DEVICE_LIMIT_EXCEEDED]: '设备数量已达上限，如需更换设备请联系客服',
  [ErrorCodes.DEVICE_NOT_AUTHORIZED]: '当前设备未授权，请使用正确的设备访问',
  [ErrorCodes.APP_NOT_FOUND]: '应用不存在或已下线',
  [ErrorCodes.APP_DISABLED]: '应用已暂停服务，请稍后再试',
  [ErrorCodes.NETWORK_ERROR]: '网络连接失败，请检查网络设置',
  [ErrorCodes.TIMEOUT_ERROR]: '请求超时，请稍后再试',
  [ErrorCodes.RATE_LIMIT_EXCEEDED]: '请求过于频繁，请稍后再试',
  [ErrorCodes.UNAUTHORIZED]: '认证失败，请联系客服',
  [ErrorCodes.UNKNOWN_ERROR]: '发生未知错误，请稍后重试或联系客服',
} as const;