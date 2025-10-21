# 部署运维指南

## 🚀 部署概述

本文档详细介绍China Deep Learning邀请码系统的完整部署过程，包括环境准备、服务配置、数据库设置和监控部署。

## 🏗️ 系统架构

```
部署架构:
Internet → Cloudflare CDN → Cloudflare Tunnel → Nginx →
├── 静态文件服务 (现有SRI应用)
└── Node.js API服务 (邀请码验证:3001端口)
                      ↓
                 MySQL数据库 (3306端口)
```

## 📋 环境要求

### 服务器配置
```yaml
最低配置:
  - CPU: 2核心
  - 内存: 4GB RAM
  - 存储: 20GB SSD
  - 网络: 5Mbps带宽

推荐配置:
  - CPU: 4核心
  - 内存: 8GB RAM
  - 存储: 50GB SSD
  - 网络: 10Mbps带宽

操作系统:
  - Ubuntu 22.04 LTS (推荐)
  - Ubuntu 20.04 LTS
  - CentOS 8+
```

### 软件依赖
```yaml
必需软件:
  - Node.js 18+ (LTS版本)
  - npm 9+
  - MySQL 8.0+
  - Nginx 1.20+
  - PM2 (进程管理)
  - Git

可选软件:
  - Redis 6+ (缓存，性能优化)
  - Docker 20+ (容器化部署)
  - Certbot (SSL证书自动更新)
```

## 🔧 环境准备

### 1. 服务器基础设置

```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 安装基础工具
sudo apt install -y curl wget git vim htop unzip

# 配置时区
sudo timedatectl set-timezone Asia/Shanghai

# 创建部署用户
sudo useradd -m -s /bin/bash cdl-admin
sudo usermod -aG sudo cdl-admin
```

### 2. 安装Node.js

```bash
# 使用NodeSource安装Node.js 18 LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node --version  # 应该显示 v18.x.x
npm --version   # 应该显示 9.x.x

# 全局安装PM2
sudo npm install -g pm2
```

### 3. 安装MySQL

```bash
# 安装MySQL 8.0
sudo apt install -y mysql-server

# 启动MySQL服务
sudo systemctl start mysql
sudo systemctl enable mysql

# 安全配置 (设置root密码等)
sudo mysql_secure_installation

# 登录MySQL设置
sudo mysql -u root -p
```

```sql
-- 创建数据库和用户
CREATE DATABASE china_deep_learning_invite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建专用用户
CREATE USER 'cdl_invite'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON china_deep_learning_invite.* TO 'cdl_invite'@'localhost';
FLUSH PRIVILEGES;

-- 验证用户
SELECT User, Host FROM mysql.user WHERE User = 'cdl_invite';
```

### 4. 配置Nginx (如果还未配置)

```bash
# 安装Nginx
sudo apt install -y nginx

# 启动Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 创建API服务配置
sudo nano /etc/nginx/sites-available/api.chinadeeplearning.com
```

```nginx
# API服务Nginx配置
server {
    listen 80;
    server_name api.chinadeeplearning.com;

    # API路径转发到Node.js服务
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 健康检查端点
    location /health {
        proxy_pass http://localhost:3001/health;
        access_log off;
    }

    # 安全头设置
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
}
```

```bash
# 启用站点配置
sudo ln -s /etc/nginx/sites-available/api.chinadeeplearning.com /etc/nginx/sites-enabled/
sudo nginx -t  # 测试配置
sudo systemctl reload nginx
```

## 📦 应用部署

### 1. 克隆和配置项目

```bash
# 切换到部署用户
sudo su - cdl-admin

# 创建项目目录
mkdir -p /home/cdl-admin/apps
cd /home/cdl-admin/apps

# 克隆项目 (这里用你的实际仓库地址)
git clone https://github.com/your-repo/China-Deep-Learning-Invite-System.git
cd China-Deep-Learning-Invite-System

# 安装依赖
cd server
npm install --production
```

### 2. 环境配置

```bash
# 创建环境配置文件
cp .env.example .env
nano .env
```

```env
# .env 配置文件内容
# 应用配置
NODE_ENV=production
PORT=3001
APP_NAME=China Deep Learning Invite System

# 数据库配置
DATABASE_URL="mysql://cdl_invite:your_secure_password@localhost:3306/china_deep_learning_invite"

# JWT配置
JWT_SECRET=your_jwt_secret_key_here_make_it_very_long_and_random
JWT_EXPIRES_IN=24h

# API密钥配置
API_KEY_SRI=sri_api_key_here
API_KEY_ADMIN=admin_api_key_here

# 设备指纹配置
FINGERPRINT_SALT=your_fingerprint_salt_here

# Redis配置 (可选)
REDIS_URL=redis://localhost:6379
REDIS_PREFIX=cdl_invite:

# 日志配置
LOG_LEVEL=info
LOG_DIR=/home/cdl-admin/logs

# 监控配置
HEALTH_CHECK_TOKEN=health_check_token_here

# 限流配置
RATE_LIMIT_WINDOW_MS=900000  # 15分钟
RATE_LIMIT_MAX_REQUESTS=100  # 每15分钟最多100请求

# 邮件配置 (可选，用于通知)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=notifications@chinadeeplearning.com
SMTP_PASS=your_smtp_password

# 外部服务配置
XIAOHONGSHU_WEBHOOK_SECRET=xhs_webhook_secret
```

### 3. 数据库迁移

```bash
# 生成Prisma客户端
npx prisma generate

# 运行数据库迁移
npx prisma migrate deploy

# 可选：初始化基础数据
npx prisma db seed
```

### 4. 构建和启动应用

```bash
# 构建应用
npm run build

# 使用PM2启动应用
pm2 start ecosystem.config.js

# 设置PM2开机自启
pm2 startup
pm2 save
```

### 5. PM2配置文件

```javascript
// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'cdl-invite-api',
      script: './dist/server.js',
      instances: 'max',  // 使用所有CPU核心
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/home/cdl-admin/logs/api-error.log',
      out_file: '/home/cdl-admin/logs/api-out.log',
      log_file: '/home/cdl-admin/logs/api-combined.log',
      time: true,
      max_memory_restart: '500M',
      node_args: '--max_old_space_size=512',

      // 健康检查
      health_check_grace_period: 3000,
      health_check_fatal_exceptions: true,

      // 自动重启设置
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',

      // 环境变量
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    }
  ]
};
```

## 🔐 SSL证书配置

### 使用Certbot自动配置SSL

```bash
# 安装Certbot
sudo apt install -y certbot python3-certbot-nginx

# 申请SSL证书
sudo certbot --nginx -d api.chinadeeplearning.com

# 测试自动续期
sudo certbot renew --dry-run

# 设置自动续期定时任务
sudo crontab -e
# 添加以下行：
# 0 12 * * * /usr/bin/certbot renew --quiet
```

### 更新Cloudflare Tunnel配置

```bash
# 编辑Cloudflare Tunnel配置
sudo nano /etc/cloudflared/config.yml
```

```yaml
# 添加API服务映射
tunnel: bt-tunnel
credentials-file: /home/pengge/.cloudflared/af8df9d1-a880-4038-8942-44488293de60.json

ingress:
  # 现有配置
  - hostname: bt.chinadeeplearning.com
    service: https://192.168.1.168:8848
    originRequest:
      noTLSVerify: true
  - hostname: www.chinadeeplearning.com
    service: http://localhost:80
  - hostname: chinadeeplearning.com
    service: http://localhost:80

  # 新增API服务
  - hostname: api.chinadeeplearning.com
    service: http://localhost:80
    originRequest:
      httpHostHeader: api.chinadeeplearning.com

  - service: http_status:404
```

```bash
# 重启Cloudflare Tunnel
sudo systemctl restart cloudflared
```

## 📊 监控配置

### 1. 日志管理

```bash
# 创建日志目录
sudo mkdir -p /home/cdl-admin/logs
sudo chown -R cdl-admin:cdl-admin /home/cdl-admin/logs

# 配置logrotate
sudo nano /etc/logrotate.d/cdl-invite
```

```
/home/cdl-admin/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    copytruncate
    su cdl-admin cdl-admin
}
```

### 2. 系统监控脚本

```bash
# 创建监控脚本
nano /home/cdl-admin/scripts/monitor.sh
```

```bash
#!/bin/bash
# 系统监控脚本

LOGFILE="/home/cdl-admin/logs/monitor.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

# 检查API服务状态
check_api_health() {
    local response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health)
    if [ "$response" != "200" ]; then
        echo "[$TIMESTAMP] API健康检查失败，HTTP状态码: $response" >> $LOGFILE
        # 重启服务
        pm2 restart cdl-invite-api
        echo "[$TIMESTAMP] 已重启API服务" >> $LOGFILE
    fi
}

# 检查数据库连接
check_database() {
    local db_check=$(mysql -u cdl_invite -p'your_secure_password' -e "SELECT 1" china_deep_learning_invite 2>/dev/null)
    if [ $? -ne 0 ]; then
        echo "[$TIMESTAMP] 数据库连接失败" >> $LOGFILE
        # 发送告警通知 (可集成邮件、钉钉等)
    fi
}

# 检查磁盘空间
check_disk_space() {
    local disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ "$disk_usage" -gt 80 ]; then
        echo "[$TIMESTAMP] 磁盘使用率过高: ${disk_usage}%" >> $LOGFILE
        # 清理日志文件
        find /home/cdl-admin/logs -name "*.log" -mtime +7 -delete
    fi
}

# 检查内存使用
check_memory() {
    local mem_usage=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
    if [ "$mem_usage" -gt 90 ]; then
        echo "[$TIMESTAMP] 内存使用率过高: ${mem_usage}%" >> $LOGFILE
    fi
}

# 执行所有检查
check_api_health
check_database
check_disk_space
check_memory

echo "[$TIMESTAMP] 监控检查完成" >> $LOGFILE
```

```bash
# 设置脚本权限
chmod +x /home/cdl-admin/scripts/monitor.sh

# 设置定时任务
crontab -e
# 添加以下行 (每5分钟执行一次)
# */5 * * * * /home/cdl-admin/scripts/monitor.sh
```

### 3. PM2监控

```bash
# 安装PM2监控工具
sudo npm install -g pm2-logrotate

# 配置日志轮转
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true

# 查看实时监控
pm2 monit

# 查看应用状态
pm2 status
pm2 logs cdl-invite-api
```

## 🔄 备份策略

### 1. 数据库备份

```bash
# 创建备份脚本
nano /home/cdl-admin/scripts/backup.sh
```

```bash
#!/bin/bash
# 数据库备份脚本

BACKUP_DIR="/home/cdl-admin/backups"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
DB_NAME="china_deep_learning_invite"
DB_USER="cdl_invite"
DB_PASS="your_secure_password"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 数据库备份
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME > "$BACKUP_DIR/db_backup_$TIMESTAMP.sql"

# 压缩备份文件
gzip "$BACKUP_DIR/db_backup_$TIMESTAMP.sql"

# 删除7天前的备份
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +7 -delete

echo "数据库备份完成: $BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz"
```

```bash
# 设置执行权限
chmod +x /home/cdl-admin/scripts/backup.sh

# 设置定时备份 (每天凌晨2点)
crontab -e
# 添加: 0 2 * * * /home/cdl-admin/scripts/backup.sh
```

### 2. 应用代码备份

```bash
# 代码备份脚本
nano /home/cdl-admin/scripts/backup-code.sh
```

```bash
#!/bin/bash
# 应用代码备份脚本

APP_DIR="/home/cdl-admin/apps/China-Deep-Learning-Invite-System"
BACKUP_DIR="/home/cdl-admin/backups"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份应用代码
tar -czf "$BACKUP_DIR/app_backup_$TIMESTAMP.tar.gz" -C "$APP_DIR" .

# 删除30天前的代码备份
find $BACKUP_DIR -name "app_backup_*.tar.gz" -mtime +30 -delete

echo "应用备份完成: $BACKUP_DIR/app_backup_$TIMESTAMP.tar.gz"
```

## 🚀 部署流程自动化

### 1. 部署脚本

```bash
# 创建部署脚本
nano /home/cdl-admin/scripts/deploy.sh
```

```bash
#!/bin/bash
# 自动化部署脚本

set -e  # 遇到错误立即退出

APP_DIR="/home/cdl-admin/apps/China-Deep-Learning-Invite-System"
BACKUP_DIR="/home/cdl-admin/backups"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')

echo "开始部署 China Deep Learning 邀请码系统..."

# 1. 备份当前版本
echo "1. 备份当前版本..."
if [ -d "$APP_DIR" ]; then
    tar -czf "$BACKUP_DIR/pre_deploy_backup_$TIMESTAMP.tar.gz" -C "$APP_DIR" .
    echo "备份完成: $BACKUP_DIR/pre_deploy_backup_$TIMESTAMP.tar.gz"
fi

# 2. 拉取最新代码
echo "2. 拉取最新代码..."
cd $APP_DIR
git fetch origin
git pull origin main

# 3. 安装依赖
echo "3. 安装依赖..."
cd server
npm ci --production

# 4. 运行数据库迁移
echo "4. 运行数据库迁移..."
npx prisma migrate deploy

# 5. 构建应用
echo "5. 构建应用..."
npm run build

# 6. 重启服务
echo "6. 重启服务..."
pm2 restart cdl-invite-api

# 7. 健康检查
echo "7. 进行健康检查..."
sleep 10
HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health)

if [ "$HEALTH_CHECK" = "200" ]; then
    echo "✅ 部署成功！服务正常运行"

    # 清理旧备份 (保留最近5个)
    ls -t $BACKUP_DIR/pre_deploy_backup_*.tar.gz | tail -n +6 | xargs -r rm
else
    echo "❌ 部署失败！服务健康检查不通过"
    echo "尝试回滚到备份版本..."

    # 回滚操作
    cd $APP_DIR
    tar -xzf "$BACKUP_DIR/pre_deploy_backup_$TIMESTAMP.tar.gz"
    pm2 restart cdl-invite-api

    echo "已回滚到之前版本"
    exit 1
fi
```

### 2. Git钩子自动部署

```bash
# 在Git仓库中设置post-receive钩子
# (如果使用自建Git服务器)
nano /path/to/git/repo.git/hooks/post-receive
```

```bash
#!/bin/bash
# Git post-receive 钩子

cd /home/cdl-admin/apps/China-Deep-Learning-Invite-System
git --git-dir=.git --work-tree=. checkout main -f

# 执行部署脚本
/home/cdl-admin/scripts/deploy.sh

echo "自动部署完成"
```

## 🔧 性能优化

### 1. Nginx性能优化

```nginx
# /etc/nginx/nginx.conf 性能优化配置
user www-data;
worker_processes auto;
worker_rlimit_nofile 65535;

events {
    worker_connections 1024;
    multi_accept on;
    use epoll;
}

http {
    # 基础设置
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    # 压缩设置
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml;

    # 缓存设置
    open_file_cache max=1000 inactive=20s;
    open_file_cache_valid 30s;
    open_file_cache_min_uses 2;
    open_file_cache_errors on;

    # 限流设置
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    include /etc/nginx/sites-enabled/*;
}
```

### 2. MySQL性能优化

```bash
# 编辑MySQL配置
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

```ini
[mysqld]
# 基础设置
innodb_buffer_pool_size = 1G  # 设置为内存的70-80%
innodb_log_file_size = 256M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT

# 连接设置
max_connections = 200
wait_timeout = 600
interactive_timeout = 600

# 查询缓存
query_cache_type = 1
query_cache_size = 128M
query_cache_limit = 2M

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# 索引优化
key_buffer_size = 256M
read_buffer_size = 2M
read_rnd_buffer_size = 2M
sort_buffer_size = 2M
```

```bash
# 重启MySQL应用配置
sudo systemctl restart mysql
```

## 📋 故障排查

### 常见问题及解决方案

#### 1. API服务无法启动
```bash
# 检查端口占用
sudo netstat -tlnp | grep :3001
sudo lsof -i :3001

# 检查PM2日志
pm2 logs cdl-invite-api --lines 50

# 检查环境变量
pm2 env 0

# 手动启动检查错误
cd /home/cdl-admin/apps/China-Deep-Learning-Invite-System/server
npm start
```

#### 2. 数据库连接失败
```bash
# 检查MySQL服务状态
sudo systemctl status mysql

# 测试数据库连接
mysql -u cdl_invite -p china_deep_learning_invite

# 检查数据库日志
sudo tail -f /var/log/mysql/error.log

# 重置数据库用户密码
sudo mysql -u root -p
# ALTER USER 'cdl_invite'@'localhost' IDENTIFIED BY 'new_password';
# FLUSH PRIVILEGES;
```

#### 3. Nginx配置问题
```bash
# 测试Nginx配置
sudo nginx -t

# 重新加载配置
sudo nginx -s reload

# 检查Nginx错误日志
sudo tail -f /var/log/nginx/error.log

# 检查站点配置
sudo nginx -T | grep -A 20 "api.chinadeeplearning.com"
```

#### 4. SSL证书问题
```bash
# 检查证书状态
sudo certbot certificates

# 手动更新证书
sudo certbot renew

# 检查证书有效期
openssl x509 -in /etc/letsencrypt/live/api.chinadeeplearning.com/cert.pem -text -noout | grep "Not After"
```

## 🔐 安全加固

### 1. 防火墙配置

```bash
# 启用UFW防火墙
sudo ufw enable

# 基础规则
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 允许SSH
sudo ufw allow ssh

# 允许HTTP/HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 限制MySQL端口 (仅本地访问)
sudo ufw deny 3306

# 查看防火墙状态
sudo ufw status verbose
```

### 2. 安全更新

```bash
# 创建安全更新脚本
nano /home/cdl-admin/scripts/security-update.sh
```

```bash
#!/bin/bash
# 安全更新脚本

echo "开始安全更新..."

# 更新系统包
sudo apt update
sudo apt upgrade -y

# 更新Node.js依赖
cd /home/cdl-admin/apps/China-Deep-Learning-Invite-System/server
npm audit fix

# 重启服务
pm2 restart cdl-invite-api

echo "安全更新完成"
```

### 3. 日志监控

```bash
# 配置fail2ban防护
sudo apt install -y fail2ban

# 创建自定义规则
sudo nano /etc/fail2ban/jail.local
```

```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
logpath = /var/log/nginx/error.log
maxretry = 10
```

## 📞 技术支持

### 部署问题排查清单

1. **服务启动失败**
   - [ ] 检查端口占用
   - [ ] 验证环境变量配置
   - [ ] 查看应用日志
   - [ ] 确认依赖安装完整

2. **数据库连接问题**
   - [ ] 验证MySQL服务状态
   - [ ] 检查数据库用户权限
   - [ ] 确认数据库连接字符串
   - [ ] 查看数据库错误日志

3. **网络访问问题**
   - [ ] 检查Nginx配置和状态
   - [ ] 验证SSL证书有效性
   - [ ] 确认防火墙规则
   - [ ] 测试Cloudflare Tunnel连接

4. **性能问题**
   - [ ] 监控系统资源使用
   - [ ] 检查数据库慢查询
   - [ ] 分析API响应时间
   - [ ] 优化数据库索引

### 联系方式

- **技术文档**: https://docs.chinadeeplearning.com/
- **GitHub Issues**: https://github.com/china-deep-learning/invite-system/issues
- **邮件支持**: ops@chinadeeplearning.com
- **紧急联系**: 仅限生产环境严重故障

---

**文档版本**: v1.0
**最后更新**: 2025-10-21
**适用环境**: Ubuntu 22.04 LTS + Node.js 18 + MySQL 8.0