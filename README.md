# China Deep Learning 邀请码系统

🎯 **通用邀请码验证服务** - 支持小红书等平台的知识付费商品自动发货

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)](https://www.typescriptlang.org/)

## 🚀 项目概述

China Deep Learning 邀请码系统是一个通用的商业化验证服务，专为知识付费产品设计。通过设备指纹识别技术，实现安全可靠的访问权限控制。

### 核心特性

- 🔐 **设备指纹识别**：无需用户操作，自动识别设备唯一性
- 🎯 **多应用复用**：一套系统支持多个测试应用
- 💰 **商业化友好**：完整的付费验证流程
- 🛡️ **安全可靠**：防刷防盗用，支持设备数量限制
- ⚡ **高性能**：微服务架构，响应时间 < 200ms
- 📊 **数据分析**：完整的使用统计和收入分析

### 首个应用

**性压抑指数计算器 (SRI)**
- 定价：0.99元
- 有效期：30天
- 设备限制：2台设备
- 销售渠道：小红书商家自动回复

## 📁 项目结构

```
China-Deep-Learning-Invite-System/
├── docs/                              # 📚 完整技术文档
│   ├── TECHNICAL_SPEC.md              # 技术方案详细说明
│   ├── API_REFERENCE.md               # RESTful API接口文档
│   ├── DEPLOYMENT.md                  # 部署和运维指南
│   └── EXAMPLES.md                    # 接入示例和最佳实践
├── server/                            # 🚀 Node.js API服务
│   ├── src/                           # 源代码
│   │   ├── routes/                    # 路由定义
│   │   ├── services/                  # 业务逻辑
│   │   ├── models/                    # 数据模型
│   │   └── utils/                     # 工具函数
│   ├── prisma/                        # 数据库管理
│   │   ├── schema.prisma              # 数据库模式
│   │   └── migrations/                # 数据库迁移
│   ├── package.json                   # 依赖配置
│   └── README.md                      # 服务端说明
├── sdk/                               # 📦 前端验证SDK
│   ├── src/                           # SDK源代码
│   │   ├── fingerprint.ts             # 设备指纹生成
│   │   ├── validator.ts               # 邀请码验证
│   │   └── types.ts                   # TypeScript类型定义
│   ├── package.json                   # SDK包配置
│   └── README.md                      # SDK使用说明
├── admin/                             # 🎛️ 管理面板 (Phase 3)
│   └── README.md                      # 管理面板说明
├── examples/                          # 📖 接入示例
│   ├── sri-integration/               # SRI应用接入示例
│   ├── react-example/                 # React应用示例
│   └── vanilla-js-example/            # 原生JS示例
└── README.md                          # 📄 项目总览 (本文件)
```

## 🛠️ 技术栈

### 后端服务
- **语言框架**: Node.js + Hono (轻量高性能)
- **数据库**: MySQL + Prisma ORM
- **认证**: JWT + 设备指纹双重验证
- **部署**: PM2 + Docker (可选)

### 前端SDK
- **语言**: TypeScript
- **兼容性**: 支持 React、Vue、原生JS
- **特性**: 设备指纹、本地缓存、错误处理

### 设备指纹技术
- **核心**: FingerprintJS + 自定义特征
- **特征**: Canvas、WebGL、硬件信息组合
- **安全**: SHA-256哈希 + 应用盐值

## 🚀 快速开始

### 1. 查看技术方案
```bash
# 了解完整的技术架构和设计决策
cat docs/TECHNICAL_SPEC.md
```

### 2. 查看API文档
```bash
# 了解所有接口的详细说明
cat docs/API_REFERENCE.md
```

### 3. 部署服务
```bash
# 了解服务器配置和部署步骤
cat docs/DEPLOYMENT.md
```

### 4. 集成到应用
```bash
# 查看SDK使用方法和接入示例
cat sdk/README.md
cat examples/react-example/README.md
```

## 📊 系统架构

```
小红书用户购买 → 自动回复邀请码 → 用户访问专属链接
                                        ↓
用户设备 → 设备指纹生成 → API验证 → 权限检查 → 应用访问
                                        ↓
                        数据库记录 → 使用统计 → 运营分析
```

## 🎯 实施计划

### Phase 1: SRI邀请码功能 (2-3周) 🚧 进行中
- ✅ 邀请码验证API服务
- ✅ 设备指纹识别SDK
- ✅ SRI前端路由扩展
- ✅ 小红书商家自动回复

### Phase 2: 通用邀请码服务 (1-2周) 📋 计划中
- 🔄 架构解耦，独立微服务
- 🔄 多应用支持框架
- 🔄 统一SDK包发布

### Phase 3: 管理面板和扩展 (1-2周) 📋 计划中
- 📊 Web管理面板
- 📈 数据可视化报表
- 🎮 八字/五行应用接入示例

## 💰 商业模式

### 定价策略
- **SRI测试**: 0.99元/次 (30天有效期，2台设备)
- **未来产品**: 八字测试、五行分析等
- **企业版**: 批量授权、定制化服务

### 收益预估
- 单价：0.99元
- 月销售目标：1,000-5,000单
- 月收入预估：1,000-5,000元
- 投入回报：1-2个月回本

## 🔒 安全特性

### 防滥用机制
- 🔐 设备指纹绑定 (最多2台设备)
- ⏰ 时间有效期控制 (30天)
- 🚫 使用次数限制
- 📊 异常行为检测

### 隐私保护
- ✅ 非敏感设备信息收集
- ✅ 本地哈希处理
- ✅ 符合GDPR等隐私法规
- ✅ 用户可清除数据重置

## 📈 监控指标

### 技术指标
- API响应时间: < 200ms
- 系统可用性: > 99.5%
- 设备识别准确率: > 95%

### 商业指标
- 邀请码使用率: > 90%
- 用户完成率: > 80%
- 用户满意度: > 4.5/5.0

## 🤝 贡献指南

### 开发环境
```bash
# 1. 克隆项目
git clone [项目地址]
cd China-Deep-Learning-Invite-System

# 2. 安装依赖
cd server && npm install
cd ../sdk && npm install

# 3. 配置数据库
cd ../server && cp .env.example .env
# 编辑 .env 文件配置数据库连接

# 4. 运行数据库迁移
npx prisma migrate dev

# 5. 启动开发服务器
npm run dev
```

### 代码规范
- TypeScript严格模式
- ESLint + Prettier格式化
- 组件化设计原则
- RESTful API设计

## 📞 联系方式

- **开发团队**: China Deep Learning Team
- **主站**: https://www.chinadeeplearning.com/
- **SRI应用**: https://www.chinadeeplearning.com/sri/
- **技术支持**: 提交Issue或查看文档

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

---

**让科学的心理测试服务于个人成长和自我认知** 🧠✨