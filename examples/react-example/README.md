# React应用邀请码集成示例

这个示例展示了如何在React应用中集成China Deep Learning邀请码验证系统。

## 安装依赖

```bash
npm install @china-deep-learning/invite-sdk
```

## 基础使用

### 1. 设置环境变量

```env
# .env
REACT_APP_INVITE_API_URL=https://api.chinadeeplearning.com
REACT_APP_INVITE_API_KEY=your_api_key_here
REACT_APP_INVITE_APP_ID=sri-calculator
```

### 2. 创建邀请码验证Hook

```typescript
// hooks/useInviteCodeValidation.ts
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
      apiUrl: process.env.REACT_APP_INVITE_API_URL!,
      apiKey: process.env.REACT_APP_INVITE_API_KEY!,
      appId: process.env.REACT_APP_INVITE_APP_ID!,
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

### 3. 创建邀请码验证组件

```typescript
// components/InviteCodeValidator.tsx
import React from 'react';
import { useInviteCodeValidation } from '../hooks/useInviteCodeValidation';

interface Props {
  code: string;
  onValidated: (isValid: boolean) => void;
  children: React.ReactNode;
}

export function InviteCodeGuard({ code, onValidated, children }: Props) {
  const { isValidating, isValid, error, deviceInfo } = useInviteCodeValidation(code);

  React.useEffect(() => {
    if (isValid !== null) {
      onValidated(isValid);
    }
  }, [isValid, onValidated]);

  if (isValidating) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p>正在验证邀请码...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-2">验证失败</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            重新验证
          </button>
        </div>
      </div>
    );
  }

  if (isValid === false) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-yellow-500 text-6xl mb-4">🔒</div>
          <h2 className="text-xl font-semibold mb-2">需要邀请码</h2>
          <p className="text-gray-600 mb-4">
            此测试需要有效的邀请码才能访问。
          </p>
          <a
            href="https://www.xiaohongshu.com/..."
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            前往小红书购买
          </a>
        </div>
      </div>
    );
  }

  // 验证成功，显示实际内容
  return <>{children}</>;
}
```

### 4. 在应用中使用

```typescript
// App.tsx
import React from 'react';
import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import { InviteCodeGuard } from './components/InviteCodeGuard';
import { SRITest } from './components/SRITest';

function InviteCodeRoute() {
  const { code } = useParams<{ code: string }>();
  const [isValidated, setIsValidated] = React.useState(false);

  if (!code) {
    return <div>邀请码缺失</div>;
  }

  return (
    <InviteCodeGuard code={code} onValidated={setIsValidated}>
      <SRITest />
    </InviteCodeGuard>
  );
}

function App() {
  return (
    <BrowserRouter basename="/sri">
      <Routes>
        <Route path="/" element={<div>请使用邀请码访问</div>} />
        <Route path="/:code" element={<InviteCodeRoute />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

## 高级用法

### 设备状态查询

```typescript
// 查询邀请码和设备状态
const validator = new InviteCodeValidator(config);

const status = await validator.getStatus(code, {
  includeDevices: true,
  includeLogs: true,
});

console.log('设备状态:', status);
```

### 设备解绑申请

```typescript
// 申请设备解绑
const result = await validator.requestDeviceUnbind(
  code,
  '更换了新手机',
  'user@example.com'
);

if (result.success) {
  alert(`解绑申请已提交，申请ID: ${result.requestId}`);
} else {
  alert(`申请失败: ${result.error?.message}`);
}
```

### 错误处理

```typescript
import { ErrorCodes, ERROR_MESSAGES } from '@china-deep-learning/invite-sdk';

function handleValidationError(error: ValidationError) {
  const userFriendlyMessage = ERROR_MESSAGES[error.code] || error.message;

  switch (error.code) {
    case ErrorCodes.INVITE_CODE_EXPIRED:
      // 跳转到购买页面
      window.location.href = 'https://purchase-link.com';
      break;

    case ErrorCodes.DEVICE_LIMIT_EXCEEDED:
      // 显示设备解绑选项
      showDeviceUnbindDialog();
      break;

    default:
      // 显示通用错误信息
      showErrorMessage(userFriendlyMessage);
  }
}
```

## 最佳实践

1. **缓存配置**: 启用缓存减少重复验证
2. **错误处理**: 提供友好的错误提示和解决方案
3. **加载状态**: 显示验证进度，提升用户体验
4. **安全性**: 不要在客户端暴露敏感的API密钥
5. **监控**: 记录验证失败的情况，便于分析和改进