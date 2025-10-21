import { config as dotenvConfig } from 'dotenv';

// 加载环境变量
dotenvConfig();

export const config = {
  // 应用配置
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  appName: process.env.APP_NAME || 'China Deep Learning Invite System',

  // 数据库配置
  databaseUrl: process.env.DATABASE_URL!,

  // JWT配置
  jwtSecret: process.env.JWT_SECRET!,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',

  // API密钥配置
  apiKeys: {
    sri: process.env.API_KEY_SRI!,
    admin: process.env.API_KEY_ADMIN!,
  },

  // 设备指纹配置
  fingerprintSalt: process.env.FINGERPRINT_SALT!,

  // Redis配置 (可选)
  redisUrl: process.env.REDIS_URL,
  redisPrefix: process.env.REDIS_PREFIX || 'cdl_invite:',

  // 日志配置
  logLevel: process.env.LOG_LEVEL || 'info',
  logDir: process.env.LOG_DIR || './logs',

  // 限流配置
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15分钟
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  // 邮件配置 (可选)
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  // 外部服务配置
  xiaohongshu: {
    webhookSecret: process.env.XIAOHONGSHU_WEBHOOK_SECRET,
  },

  // 健康检查
  healthCheckToken: process.env.HEALTH_CHECK_TOKEN || 'health_token',
};

// 验证必需的环境变量
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'API_KEY_SRI',
  'API_KEY_ADMIN',
  'FINGERPRINT_SALT',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export default config;