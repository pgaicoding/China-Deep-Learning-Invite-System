/**
 * 邀请码验证器
 *
 * 提供邀请码验证、状态查询等功能
 */

import { DeviceFingerprintGenerator } from './fingerprint';
import { InviteCodeCache } from './cache';
import type {
  ValidatorConfig,
  ValidationResult,
  InviteCodeStatus,
  ValidationError,
} from './types';
import { ErrorCodes } from './constants';

export class InviteCodeValidator {
  private config: Required<ValidatorConfig>;
  private fingerprintGenerator: DeviceFingerprintGenerator;
  private cache: InviteCodeCache;

  constructor(config: ValidatorConfig) {
    this.config = {
      apiUrl: config.apiUrl,
      apiKey: config.apiKey,
      appId: config.appId,
      enableCache: config.enableCache ?? true,
      cacheTimeout: config.cacheTimeout ?? 300000, // 5分钟
      retryAttempts: config.retryAttempts ?? 3,
      retryDelay: config.retryDelay ?? 1000,
      fingerprintSalt: config.fingerprintSalt ?? '',
    };

    this.fingerprintGenerator = new DeviceFingerprintGenerator(
      this.config.fingerprintSalt
    );

    this.cache = new InviteCodeCache({
      enabled: this.config.enableCache,
      timeout: this.config.cacheTimeout,
    });
  }

  /**
   * 验证邀请码
   */
  async validate(code: string): Promise<ValidationResult> {
    try {
      // 检查缓存
      if (this.config.enableCache) {
        const cached = this.cache.get(code);
        if (cached && cached.valid) {
          return cached;
        }
      }

      // 生成设备指纹
      const deviceFingerprint = await this.fingerprintGenerator.generate();

      // 发送验证请求
      const result = await this.makeRequest('/api/v1/invite/validate', {
        method: 'POST',
        body: JSON.stringify({
          code,
          app_id: this.config.appId,
          device_fingerprint: deviceFingerprint,
          action: 'validate',
          client_info: {
            ip: await this.getClientIP(),
            user_agent: navigator.userAgent,
            referrer: document.referrer,
            language: navigator.language,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        }),
      });

      // 缓存结果
      if (this.config.enableCache && result.valid) {
        this.cache.set(code, result);
      }

      return result;
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * 获取邀请码状态
   */
  async getStatus(code: string, options?: {
    includeDevices?: boolean;
    includeLogs?: boolean;
  }): Promise<InviteCodeStatus | null> {
    try {
      const params = new URLSearchParams();
      if (options?.includeDevices) {
        params.set('include_devices', 'true');
      }
      if (options?.includeLogs) {
        params.set('include_logs', 'true');
      }

      const url = `/api/v1/invite/${code}/status${params.toString() ? '?' + params.toString() : ''}`;
      const response = await this.makeRequest(url);

      return response.success ? response.data : null;
    } catch (error) {
      console.error('Failed to get invite code status:', error);
      return null;
    }
  }

  /**
   * 申请设备解绑
   */
  async requestDeviceUnbind(code: string, reason: string, contactInfo?: string): Promise<{
    success: boolean;
    requestId?: string;
    message?: string;
    error?: ValidationError;
  }> {
    try {
      const deviceFingerprint = await this.fingerprintGenerator.generate();

      const result = await this.makeRequest('/api/v1/invite/unbind-device', {
        method: 'POST',
        body: JSON.stringify({
          code,
          device_fingerprint: deviceFingerprint,
          reason,
          contact_info: contactInfo,
        }),
      });

      if (result.success) {
        return {
          success: true,
          requestId: result.data.unbind_request_id,
          message: result.data.message,
        };
      } else {
        return {
          success: false,
          error: result.error,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: this.createError(ErrorCodes.NETWORK_ERROR, 'Network request failed'),
      };
    }
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * 发送HTTP请求
   */
  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = this.config.apiUrl + endpoint;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
      ...((options.headers as Record<string, string>) || {}),
    };

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.config.retryAttempts; attempt++) {
      try {
        const response = await fetch(url, {
          ...options,
          headers,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error?.message || `HTTP ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        lastError = error as Error;

        // 如果不是最后一次尝试，等待后重试
        if (attempt < this.config.retryAttempts - 1) {
          await new Promise(resolve =>
            setTimeout(resolve, this.config.retryDelay * (attempt + 1))
          );
        }
      }
    }

    throw lastError || new Error('Request failed');
  }

  /**
   * 获取客户端IP (尽力而为)
   */
  private async getClientIP(): Promise<string | undefined> {
    try {
      // 尝试通过RTCPeerConnection获取本地IP
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      return new Promise((resolve) => {
        const timeout = setTimeout(() => resolve(undefined), 1000);

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            const candidate = event.candidate.candidate;
            const ipMatch = candidate.match(/([0-9]{1,3}(\\.[0-9]{1,3}){3})/);
            if (ipMatch) {
              clearTimeout(timeout);
              pc.close();
              resolve(ipMatch[1]);
            }
          }
        };

        pc.createDataChannel('');
        pc.createOffer().then(offer => pc.setLocalDescription(offer));
      });
    } catch {
      return undefined;
    }
  }

  /**
   * 处理错误
   */
  private handleError(error: any): ValidationResult {
    console.error('Validation error:', error);

    let errorCode = ErrorCodes.UNKNOWN_ERROR;
    let errorMessage = 'An unknown error occurred';

    if (error instanceof Error) {
      errorMessage = error.message;

      // 根据错误信息推断错误类型
      if (error.message.includes('network') || error.message.includes('fetch')) {
        errorCode = ErrorCodes.NETWORK_ERROR;
        errorMessage = 'Network connection failed';
      } else if (error.message.includes('timeout')) {
        errorCode = ErrorCodes.TIMEOUT_ERROR;
        errorMessage = 'Request timeout';
      }
    }

    return {
      valid: false,
      error: this.createError(errorCode, errorMessage),
    };
  }

  /**
   * 创建错误对象
   */
  private createError(code: string, message: string, details?: any): ValidationError {
    return {
      code,
      message,
      details,
    };
  }
}