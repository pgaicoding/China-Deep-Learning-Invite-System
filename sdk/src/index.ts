/**
 * China Deep Learning 邀请码验证 SDK
 *
 * 提供设备指纹生成、邀请码验证等功能
 */

export { InviteCodeValidator } from './validator';
export { DeviceFingerprintGenerator } from './fingerprint';
export { InviteCodeCache } from './cache';

export type {
  ValidatorConfig,
  ValidationResult,
  ValidationError,
  DeviceFingerprint,
  InviteCodeStatus,
  CacheOptions,
} from './types';

export {
  ErrorCodes,
  InviteCodeStatusEnum,
  PlatformEnum,
} from './constants';