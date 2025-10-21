/**
 * 缓存管理器
 *
 * 提供验证结果的本地缓存功能
 */

import type { CacheOptions, CacheItem } from './types';

export class InviteCodeCache {
  private cache = new Map<string, CacheItem<any>>();
  private options: CacheOptions;

  constructor(options: CacheOptions) {
    this.options = options;
  }

  /**
   * 获取缓存项
   */
  get<T>(key: string): T | null {
    if (!this.options.enabled) {
      return null;
    }

    const item = this.cache.get(key);
    if (!item) {
      return null;
    }

    // 检查是否过期
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  /**
   * 设置缓存项
   */
  set<T>(key: string, data: T): void {
    if (!this.options.enabled) {
      return;
    }

    const expiresAt = Date.now() + this.options.timeout;
    this.cache.set(key, { data, expiresAt });

    // 清理过期项
    this.cleanup();
  }

  /**
   * 删除缓存项
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 检查是否存在缓存项
   */
  has(key: string): boolean {
    if (!this.options.enabled) {
      return false;
    }

    const item = this.cache.get(key);
    if (!item) {
      return false;
    }

    // 检查是否过期
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * 获取缓存大小
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * 获取所有缓存键
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * 清理过期的缓存项
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * 更新缓存配置
   */
  updateOptions(options: Partial<CacheOptions>): void {
    this.options = { ...this.options, ...options };

    // 如果禁用了缓存，清空所有缓存
    if (!this.options.enabled) {
      this.clear();
    }
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): {
    size: number;
    enabled: boolean;
    timeout: number;
  } {
    return {
      size: this.size(),
      enabled: this.options.enabled,
      timeout: this.options.timeout,
    };
  }
}