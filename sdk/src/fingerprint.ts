/**
 * 设备指纹生成器
 *
 * 通过收集设备软硬件特征生成唯一标识
 */

import type { DeviceFingerprint } from './types';

export class DeviceFingerprintGenerator {
  private salt: string;

  constructor(salt = '') {
    this.salt = salt;
  }

  /**
   * 生成设备指纹
   */
  async generate(): Promise<string> {
    const fingerprint = await this.collectDeviceInfo();
    const fingerprintString = JSON.stringify(fingerprint);
    return this.hash(fingerprintString + this.salt);
  }

  /**
   * 收集设备信息
   */
  private async collectDeviceInfo(): Promise<DeviceFingerprint> {
    const fingerprint: DeviceFingerprint = {
      // 基础环境信息
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,

      // 屏幕显示特征
      screen: `${screen.width}x${screen.height}x${screen.colorDepth}`,
      availScreen: `${screen.availWidth}x${screen.availHeight}`,

      // 地域时间特征
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),

      // 浏览器能力
      cookieEnabled: navigator.cookieEnabled,
      javaEnabled: this.isJavaEnabled(),

      // 高级指纹特征
      canvas: await this.getCanvasFingerprint(),
      webgl: await this.getWebGLFingerprint(),
      fonts: await this.getFontList(),
      plugins: this.getPluginList(),
    };

    return fingerprint;
  }

  /**
   * 检查Java是否启用
   */
  private isJavaEnabled(): boolean {
    try {
      return navigator.javaEnabled?.() || false;
    } catch {
      return false;
    }
  }

  /**
   * 获取Canvas指纹
   */
  private async getCanvasFingerprint(): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      canvas.width = 200;
      canvas.height = 50;

      // 绘制复杂图形
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = '#069';
      ctx.fillText('China Deep Learning 🧠', 2, 15);
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
      ctx.fillText('Device Fingerprint', 4, 35);

      // 绘制几何图形
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgb(255,0,255)';
      ctx.beginPath();
      ctx.arc(50, 50, 50, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.fill();

      return canvas.toDataURL();
    } catch {
      return '';
    }
  }

  /**
   * 获取WebGL指纹
   */
  private async getWebGLFingerprint(): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) return '';

      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (!debugInfo) return '';

      const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);

      return `${vendor}~${renderer}`;
    } catch {
      return '';
    }
  }

  /**
   * 获取字体列表
   */
  private async getFontList(): Promise<string[]> {
    try {
      // 常见字体检测
      const baseFonts = ['monospace', 'sans-serif', 'serif'];
      const testFonts = [
        'Arial', 'Arial Black', 'Arial Narrow', 'Calibri', 'Cambria',
        'Comic Sans MS', 'Courier', 'Courier New', 'Georgia', 'Helvetica',
        'Impact', 'Times', 'Times New Roman', 'Trebuchet MS', 'Verdana',
        '微软雅黑', '宋体', '黑体', '楷体', '仿宋',
      ];

      const availableFonts: string[] = [];
      const testString = 'mmmmmmmmmmlli';
      const testSize = '72px';

      // 创建测试容器
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.visibility = 'hidden';
      document.body.appendChild(container);

      try {
        // 获取基准字体尺寸
        const baseSizes: Record<string, { width: number; height: number }> = {};

        for (const baseFont of baseFonts) {
          const span = document.createElement('span');
          span.style.fontSize = testSize;
          span.style.fontFamily = baseFont;
          span.textContent = testString;
          container.appendChild(span);

          baseSizes[baseFont] = {
            width: span.offsetWidth,
            height: span.offsetHeight,
          };
        }

        // 测试目标字体
        for (const testFont of testFonts) {
          let detected = false;

          for (const baseFont of baseFonts) {
            const span = document.createElement('span');
            span.style.fontSize = testSize;
            span.style.fontFamily = `${testFont}, ${baseFont}`;
            span.textContent = testString;
            container.appendChild(span);

            const matched = span.offsetWidth === baseSizes[baseFont].width &&
                          span.offsetHeight === baseSizes[baseFont].height;

            if (!matched) {
              detected = true;
              break;
            }
          }

          if (detected) {
            availableFonts.push(testFont);
          }
        }

        return availableFonts;
      } finally {
        document.body.removeChild(container);
      }
    } catch {
      return [];
    }
  }

  /**
   * 获取插件列表
   */
  private getPluginList(): string[] {
    try {
      const plugins: string[] = [];

      for (let i = 0; i < navigator.plugins.length; i++) {
        const plugin = navigator.plugins[i];
        if (plugin && plugin.name) {
          plugins.push(plugin.name);
        }
      }

      return plugins.sort();
    } catch {
      return [];
    }
  }

  /**
   * 哈希函数
   */
  private async hash(input: string): Promise<string> {
    try {
      if (crypto && crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(input);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 32);
      }
    } catch {
      // Fallback to simple hash
    }

    // 简单哈希算法 (fallback)
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    return Math.abs(hash).toString(16).padStart(8, '0').substring(0, 32);
  }
}