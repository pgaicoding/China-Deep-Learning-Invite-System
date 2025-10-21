# API参考文档

## 📡 API概述

China Deep Learning 邀请码系统提供 RESTful API 接口，支持邀请码验证、设备管理、统计分析等功能。

**Base URL**: `https://api.chinadeeplearning.com`
**API版本**: v1
**协议**: HTTPS
**数据格式**: JSON

## 🔐 认证方式

### API Key认证 (应用间调用)
```http
Authorization: Bearer {API_KEY}
```

### JWT Token认证 (管理后台)
```http
Authorization: Bearer {JWT_TOKEN}
```

## 📋 通用响应格式

### 成功响应
```json
{
  "success": true,
  "data": {
    // 响应数据
  },
  "metadata": {
    "request_id": "req_123456789",
    "processing_time_ms": 45,
    "timestamp": "2025-10-21T10:30:00Z",
    "api_version": "v1"
  }
}
```

### 错误响应
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述信息",
    "details": {
      // 错误详情 (可选)
    }
  },
  "metadata": {
    "request_id": "req_123456789",
    "timestamp": "2025-10-21T10:30:00Z",
    "api_version": "v1"
  }
}
```

## 🎯 核心API接口

### 1. 邀请码验证

验证邀请码有效性并记录设备绑定信息。

**端点**: `POST /api/v1/invite/validate`

**请求头**:
```http
Content-Type: application/json
Authorization: Bearer {API_KEY}
```

**请求体**:
```json
{
  "code": "SRI-ABC123DEF456",
  "app_id": "sri-calculator",
  "device_fingerprint": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  "action": "validate",
  "client_info": {
    "ip": "192.168.1.100",
    "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "referrer": "https://www.chinadeeplearning.com/sri/",
    "language": "zh-CN",
    "timezone": "Asia/Shanghai"
  }
}
```

**请求参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | string | ✅ | 邀请码 |
| app_id | string | ✅ | 应用标识符 |
| device_fingerprint | string | ✅ | 设备指纹 (32位哈希) |
| action | string | ✅ | 操作类型: `validate`/`access` |
| client_info | object | ❌ | 客户端信息 |

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "valid": true,
    "app_id": "sri-calculator",
    "app_name": "性压抑指数计算器",
    "expires_at": "2025-11-20T00:00:00Z",
    "devices_used": 1,
    "devices_limit": 2,
    "first_access": false,
    "remaining_days": 25,
    "permissions": ["read", "test", "export"],
    "usage_stats": {
      "total_accesses": 5,
      "last_access_at": "2025-10-20T15:30:00Z"
    }
  },
  "metadata": {
    "request_id": "req_abc123def456",
    "processing_time_ms": 42,
    "timestamp": "2025-10-21T10:30:00Z",
    "api_version": "v1"
  }
}
```

**错误响应**:
```json
// 邀请码不存在 (404)
{
  "success": false,
  "error": {
    "code": "INVITE_CODE_NOT_FOUND",
    "message": "邀请码不存在或已被删除"
  }
}

// 邀请码已过期 (403)
{
  "success": false,
  "error": {
    "code": "INVITE_CODE_EXPIRED",
    "message": "邀请码已过期",
    "details": {
      "expired_at": "2025-10-15T00:00:00Z",
      "current_time": "2025-10-21T10:30:00Z"
    }
  }
}

// 设备数量限制 (403)
{
  "success": false,
  "error": {
    "code": "DEVICE_LIMIT_EXCEEDED",
    "message": "已达到设备数量限制",
    "details": {
      "devices_used": 2,
      "devices_limit": 2,
      "bound_devices": [
        {
          "device_fingerprint": "device1_hash",
          "first_access_at": "2025-10-01T10:00:00Z"
        },
        {
          "device_fingerprint": "device2_hash",
          "first_access_at": "2025-10-05T14:30:00Z"
        }
      ]
    }
  }
}
```

### 2. 设备解绑申请

允许用户申请解绑设备，为更换设备提供便利。

**端点**: `POST /api/v1/invite/unbind-device`

**请求体**:
```json
{
  "code": "SRI-ABC123DEF456",
  "device_fingerprint": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  "reason": "设备更换",
  "contact_info": "user@example.com"
}
```

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "unbind_request_id": "req_unbind_123456",
    "status": "pending",
    "estimated_processing_time": "24小时内",
    "message": "解绑申请已提交，我们将在24小时内处理"
  }
}
```

### 3. 邀请码状态查询

查询邀请码的当前状态和使用情况。

**端点**: `GET /api/v1/invite/{code}/status`

**路径参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| code | string | 邀请码 |

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| include_devices | boolean | ❌ | 是否包含设备列表 (默认false) |
| include_logs | boolean | ❌ | 是否包含访问日志 (默认false) |

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "code": "SRI-ABC123DEF456",
    "app_id": "sri-calculator",
    "status": "active",
    "created_at": "2025-10-01T10:00:00Z",
    "expires_at": "2025-11-01T00:00:00Z",
    "devices_used": 2,
    "devices_limit": 2,
    "total_accesses": 15,
    "last_access_at": "2025-10-21T09:15:00Z",
    "devices": [
      {
        "device_fingerprint": "device1_hash_partial",
        "device_info": {
          "platform": "Windows",
          "browser": "Chrome",
          "first_seen": "2025-10-01T10:00:00Z"
        },
        "access_count": 8,
        "last_access_at": "2025-10-21T09:15:00Z"
      }
    ]
  }
}
```

## 🛠️ 管理API接口

### 1. 批量生成邀请码

**端点**: `POST /api/v1/admin/invite/generate`

**权限**: 需要管理员权限

**请求体**:
```json
{
  "app_id": "sri-calculator",
  "count": 100,
  "batch_name": "xiaohongshu_batch_001",
  "valid_days": 30,
  "max_devices": 2,
  "metadata": {
    "channel": "xiaohongshu",
    "campaign": "launch_promotion",
    "notes": "首发推广活动邀请码"
  }
}
```

**请求参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| app_id | string | ✅ | 应用标识符 |
| count | number | ✅ | 生成数量 (1-1000) |
| batch_name | string | ❌ | 批次名称 |
| valid_days | number | ❌ | 有效期天数 (覆盖应用默认值) |
| max_devices | number | ❌ | 设备限制 (覆盖应用默认值) |
| metadata | object | ❌ | 批次元数据 |

**成功响应** (201):
```json
{
  "success": true,
  "data": {
    "batch_id": "batch_20251021_001",
    "app_id": "sri-calculator",
    "total_count": 100,
    "codes": [
      "SRI-A1B2C3D4E5F6",
      "SRI-G7H8I9J0K1L2",
      // ... 更多邀请码
    ],
    "batch_info": {
      "valid_days": 30,
      "max_devices": 2,
      "valid_until": "2025-11-20T00:00:00Z",
      "created_at": "2025-10-21T10:30:00Z"
    },
    "download_url": "https://api.chinadeeplearning.com/api/v1/admin/batches/batch_20251021_001/download"
  }
}
```

### 2. 邀请码详情查询

**端点**: `GET /api/v1/admin/invite/{code}`

**权限**: 需要管理员权限

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "code": "SRI-ABC123DEF456",
    "app_id": "sri-calculator",
    "status": "active",
    "batch_id": "batch_20251001_001",
    "created_at": "2025-10-01T10:00:00Z",
    "valid_until": "2025-11-01T00:00:00Z",
    "devices_used": 2,
    "devices_limit": 2,
    "total_accesses": 15,
    "last_access_at": "2025-10-21T09:15:00Z",
    "order_info": {
      "platform": "xiaohongshu",
      "order_id": "XHS_ORDER_123456",
      "order_time": "2025-10-01T09:45:00Z"
    },
    "devices": [
      {
        "device_fingerprint": "device1_hash",
        "device_info": {
          "platform": "Windows 10",
          "browser": "Chrome 119.0.0.0",
          "screen": "1920x1080",
          "timezone": "Asia/Shanghai"
        },
        "first_access_at": "2025-10-01T10:00:00Z",
        "last_access_at": "2025-10-21T09:15:00Z",
        "access_count": 8,
        "ip_addresses": ["192.168.1.100", "10.0.0.50"]
      },
      {
        "device_fingerprint": "device2_hash",
        "device_info": {
          "platform": "iOS 17.1",
          "browser": "Safari Mobile",
          "screen": "390x844",
          "timezone": "Asia/Shanghai"
        },
        "first_access_at": "2025-10-05T14:30:00Z",
        "last_access_at": "2025-10-20T20:45:00Z",
        "access_count": 7,
        "ip_addresses": ["192.168.1.105"]
      }
    ],
    "recent_logs": [
      {
        "timestamp": "2025-10-21T09:15:00Z",
        "action": "access",
        "device_fingerprint": "device1_hash",
        "ip_address": "192.168.1.100",
        "result": "success"
      }
    ]
  }
}
```

### 3. 应用统计分析

**端点**: `GET /api/v1/admin/analytics`

**权限**: 需要管理员权限

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| app_id | string | ❌ | 应用标识符 (不填查询所有应用) |
| date_range | string | ❌ | 时间范围: 7d/30d/90d (默认30d) |
| metrics | string | ❌ | 指标类型: usage,revenue,devices (逗号分隔) |
| group_by | string | ❌ | 分组方式: day/week/month |

**示例请求**:
```http
GET /api/v1/admin/analytics?app_id=sri-calculator&date_range=30d&metrics=usage,revenue,devices&group_by=day
```

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "app_id": "sri-calculator",
    "date_range": "30d",
    "period": {
      "start_date": "2025-09-21",
      "end_date": "2025-10-21"
    },
    "summary": {
      "total_codes_generated": 1500,
      "total_codes_used": 1245,
      "usage_rate": 83.0,
      "total_devices": 2280,
      "unique_users": 1180,
      "total_revenue": 1232.55,
      "average_revenue_per_user": 1.04
    },
    "metrics": {
      "usage": {
        "total_validations": 3650,
        "successful_validations": 3521,
        "failed_validations": 129,
        "success_rate": 96.5,
        "unique_devices": 2280,
        "returning_devices": 890,
        "device_retention_rate": 39.0
      },
      "revenue": {
        "total_revenue": 1232.55,
        "currency": "CNY",
        "average_order_value": 0.99,
        "total_orders": 1245,
        "refund_amount": 9.9,
        "refund_rate": 0.8
      },
      "devices": {
        "total_devices": 2280,
        "devices_per_code": 1.83,
        "single_device_codes": 425,
        "multi_device_codes": 820,
        "device_types": {
          "mobile": 1450,
          "desktop": 680,
          "tablet": 150
        },
        "platforms": {
          "iOS": 720,
          "Android": 730,
          "Windows": 450,
          "macOS": 230,
          "Other": 150
        }
      }
    },
    "time_series": [
      {
        "date": "2025-10-21",
        "validations": 125,
        "unique_devices": 78,
        "revenue": 42.57,
        "new_codes_used": 43
      },
      {
        "date": "2025-10-20",
        "validations": 134,
        "unique_devices": 82,
        "revenue": 45.54,
        "new_codes_used": 46
      }
      // ... 更多时间序列数据
    ],
    "top_metrics": {
      "busiest_hour": "20:00-21:00",
      "peak_day": "2025-10-15",
      "most_active_platform": "iOS",
      "average_session_duration": "12m 35s"
    }
  }
}
```

### 4. 批次管理

**端点**: `GET /api/v1/admin/batches`

**权限**: 需要管理员权限

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| app_id | string | ❌ | 应用标识符 |
| page | number | ❌ | 页码 (默认1) |
| limit | number | ❌ | 每页数量 (默认20，最大100) |
| status | string | ❌ | 状态筛选: active/expired/disabled |

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "batches": [
      {
        "batch_id": "batch_20251021_001",
        "batch_name": "xiaohongshu_batch_001",
        "app_id": "sri-calculator",
        "total_count": 100,
        "used_count": 85,
        "usage_rate": 85.0,
        "created_at": "2025-10-21T10:30:00Z",
        "valid_until": "2025-11-20T00:00:00Z",
        "status": "active",
        "metadata": {
          "channel": "xiaohongshu",
          "campaign": "launch_promotion"
        }
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 3,
      "total_count": 58,
      "limit": 20
    }
  }
}
```

## 📊 错误代码参考

### 邀请码相关错误
| 错误代码 | HTTP状态码 | 说明 |
|----------|------------|------|
| INVITE_CODE_NOT_FOUND | 404 | 邀请码不存在 |
| INVITE_CODE_EXPIRED | 403 | 邀请码已过期 |
| INVITE_CODE_DISABLED | 403 | 邀请码已被禁用 |
| INVITE_CODE_FORMAT_INVALID | 400 | 邀请码格式错误 |

### 设备相关错误
| 错误代码 | HTTP状态码 | 说明 |
|----------|------------|------|
| DEVICE_LIMIT_EXCEEDED | 403 | 设备数量超出限制 |
| DEVICE_FINGERPRINT_INVALID | 400 | 设备指纹格式错误 |
| DEVICE_NOT_AUTHORIZED | 403 | 设备未授权 |

### 应用相关错误
| 错误代码 | HTTP状态码 | 说明 |
|----------|------------|------|
| APP_NOT_FOUND | 404 | 应用不存在 |
| APP_DISABLED | 403 | 应用已被禁用 |
| APP_PERMISSION_DENIED | 403 | 应用权限不足 |

### 系统相关错误
| 错误代码 | HTTP状态码 | 说明 |
|----------|------------|------|
| RATE_LIMIT_EXCEEDED | 429 | 请求频率超限 |
| INTERNAL_SERVER_ERROR | 500 | 服务器内部错误 |
| INVALID_REQUEST_FORMAT | 400 | 请求格式错误 |
| UNAUTHORIZED | 401 | 未授权访问 |
| FORBIDDEN | 403 | 访问被拒绝 |

## 🔧 SDK使用示例

### JavaScript/TypeScript SDK

```typescript
import { InviteCodeValidator } from '@china-deep-learning/invite-sdk';

// 初始化SDK
const validator = new InviteCodeValidator({
  apiUrl: 'https://api.chinadeeplearning.com',
  apiKey: 'your_api_key',
  appId: 'sri-calculator'
});

// 验证邀请码
async function validateInviteCode(code: string) {
  try {
    const result = await validator.validate(code);

    if (result.valid) {
      console.log('验证成功:', result);
      // 允许用户访问应用
      return true;
    } else {
      console.log('验证失败:', result.error);
      // 显示错误信息给用户
      return false;
    }
  } catch (error) {
    console.error('验证过程出错:', error);
    // 处理网络错误等异常情况
    return false;
  }
}

// 检查设备状态
async function checkDeviceStatus(code: string) {
  try {
    const status = await validator.getStatus(code);
    console.log('设备状态:', status);

    return {
      isValid: status.valid,
      devicesUsed: status.devices_used,
      devicesLimit: status.devices_limit,
      remainingDays: status.remaining_days
    };
  } catch (error) {
    console.error('状态查询失败:', error);
    return null;
  }
}
```

### React Hook示例

```typescript
import { useState, useEffect } from 'react';
import { InviteCodeValidator } from '@china-deep-learning/invite-sdk';

export function useInviteCodeValidation(code: string) {
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);

  useEffect(() => {
    if (!code) return;

    setIsValidating(true);
    setError(null);

    const validator = new InviteCodeValidator({
      apiUrl: 'https://api.chinadeeplearning.com',
      apiKey: process.env.REACT_APP_INVITE_API_KEY!,
      appId: 'sri-calculator'
    });

    validator.validate(code)
      .then(result => {
        setIsValid(result.valid);
        setDeviceInfo(result.data);

        if (!result.valid) {
          setError(result.error?.message || '邀请码验证失败');
        }
      })
      .catch(err => {
        setIsValid(false);
        setError(err.message || '网络错误，请稍后重试');
      })
      .finally(() => {
        setIsValidating(false);
      });
  }, [code]);

  return {
    isValidating,
    isValid,
    error,
    deviceInfo
  };
}
```

## 🚀 最佳实践

### 1. 错误处理
```typescript
// 根据错误类型提供不同的用户提示
function handleValidationError(error: any) {
  switch (error.code) {
    case 'INVITE_CODE_NOT_FOUND':
      return '邀请码不存在，请检查输入是否正确';

    case 'INVITE_CODE_EXPIRED':
      return '邀请码已过期，请重新购买';

    case 'DEVICE_LIMIT_EXCEEDED':
      return '设备数量已达上限，如需更换设备请联系客服';

    case 'RATE_LIMIT_EXCEEDED':
      return '请求过于频繁，请稍后再试';

    default:
      return '验证失败，请稍后重试或联系客服';
  }
}
```

### 2. 缓存策略
```typescript
// 缓存验证结果，避免重复请求
class InviteCodeCache {
  private cache = new Map<string, any>();
  private cacheTimeout = 5 * 60 * 1000; // 5分钟

  async get(code: string, validator: InviteCodeValidator) {
    const cached = this.cache.get(code);

    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.result;
    }

    const result = await validator.validate(code);
    this.cache.set(code, {
      result,
      timestamp: Date.now()
    });

    return result;
  }
}
```

### 3. 重试机制
```typescript
// 带重试的验证函数
async function validateWithRetry(
  code: string,
  maxRetries = 3,
  delay = 1000
): Promise<any> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await validator.validate(code);
    } catch (error: any) {
      // 只对网络错误进行重试
      if (error.code === 'NETWORK_ERROR' && i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
        continue;
      }
      throw error;
    }
  }
}
```

## 📞 技术支持

### API问题排查
1. **检查请求格式**: 确保Content-Type为application/json
2. **验证API Key**: 确认API Key有效且有对应权限
3. **查看错误详情**: 关注error.details中的具体信息
4. **检查网络连接**: 确认能正常访问API域名

### 联系方式
- **技术文档**: https://docs.chinadeeplearning.com/
- **GitHub Issues**: https://github.com/china-deep-learning/invite-system/issues
- **邮件支持**: support@chinadeeplearning.com
- **在线客服**: 工作日 9:00-18:00

---

**文档版本**: v1.0
**最后更新**: 2025-10-21
**API版本**: v1