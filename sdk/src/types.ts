/**
 * TypeScript 类型定义
 */

// SDK配置接口
export interface ValidatorConfig {
  /** API服务器URL */
  apiUrl: string;
  /** API密钥 */
  apiKey: string;
  /** 应用ID */
  appId: string;
  /** 是否启用缓存 */
  enableCache?: boolean;
  /** 缓存超时时间(毫秒) */
  cacheTimeout?: number;
  /** 重试次数 */
  retryAttempts?: number;
  /** 重试延迟(毫秒) */
  retryDelay?: number;
  /** 设备指纹盐值 */
  fingerprintSalt?: string;
}

// 验证结果接口
export interface ValidationResult {
  /** 是否验证成功 */
  valid: boolean;
  /** 应用ID */
  app_id?: string;
  /** 应用名称 */
  app_name?: string;
  /** 过期时间 */
  expires_at?: string;
  /** 已使用设备数 */
  devices_used?: number;
  /** 设备数限制 */
  devices_limit?: number;
  /** 是否首次访问 */
  first_access?: boolean;
  /** 剩余天数 */
  remaining_days?: number;
  /** 权限列表 */
  permissions?: string[];
  /** 使用统计 */
  usage_stats?: {
    total_accesses: number;
    last_access_at: string;
  };
  /** 错误信息(验证失败时) */
  error?: ValidationError;
}

// 错误信息接口
export interface ValidationError {
  /** 错误代码 */
  code: string;
  /** 错误描述 */
  message: string;
  /** 错误详情 */
  details?: any;
}

// 设备指纹接口
export interface DeviceFingerprint {
  /** 用户代理 */
  userAgent: string;
  /** 语言设置 */
  language: string;
  /** 平台信息 */
  platform: string;
  /** 屏幕分辨率 */
  screen: string;
  /** 可用屏幕尺寸 */
  availScreen: string;
  /** 时区 */
  timezone: string;
  /** 时区偏移 */
  timezoneOffset: number;
  /** Cookie是否启用 */
  cookieEnabled: boolean;
  /** Java是否启用 */
  javaEnabled: boolean;
  /** Canvas指纹 */
  canvas: string;
  /** WebGL指纹 */
  webgl: string;
  /** 字体列表 */
  fonts: string[];
  /** 插件列表 */
  plugins: string[];
}

// 邀请码状态接口
export interface InviteCodeStatus {
  /** 邀请码 */
  code: string;
  /** 应用ID */
  app_id: string;
  /** 状态 */
  status: string;
  /** 创建时间 */
  created_at: string;
  /** 过期时间 */
  expires_at: string;
  /** 已使用设备数 */
  devices_used: number;
  /** 设备数限制 */
  devices_limit: number;
  /** 总访问次数 */
  total_accesses: number;
  /** 最后访问时间 */
  last_access_at?: string;
  /** 绑定设备列表 */
  devices?: DeviceBinding[];
}

// 设备绑定信息接口
export interface DeviceBinding {
  /** 设备指纹(部分) */
  device_fingerprint: string;
  /** 设备信息 */
  device_info: {
    platform: string;
    browser: string;
    first_seen: string;
  };
  /** 访问次数 */
  access_count: number;
  /** 最后访问时间 */
  last_access_at: string;
}

// 缓存选项接口
export interface CacheOptions {
  /** 是否启用缓存 */
  enabled: boolean;
  /** 超时时间(毫秒) */
  timeout: number;
}

// 缓存项接口
export interface CacheItem<T> {
  /** 缓存数据 */
  data: T;
  /** 过期时间戳 */
  expiresAt: number;
}

// 客户端信息接口
export interface ClientInfo {
  /** IP地址 */
  ip?: string;
  /** 用户代理 */
  user_agent?: string;
  /** 来源页面 */
  referrer?: string;
  /** 语言设置 */
  language?: string;
  /** 时区 */
  timezone?: string;
}