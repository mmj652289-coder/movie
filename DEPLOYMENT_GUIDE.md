# 🚀 视频托管网站部署指南

本指南将帮助你将视频托管网站部署到云平台，实现公网访问，让移动网络用户也能访问。

## 📋 部署前准备

### 1. 代码检查
确保你的项目包含以下文件：
- `backend/` - 后端代码
- `frontend/` - 前端代码（可选）
- `Dockerfile` - 容器化配置
- `docker-compose.prod.yml` - 生产环境配置
- `deploy.sh` - 部署脚本
- `.env.production` - 生产环境配置

### 2. 环境要求
- Docker 20.10+
- docker-compose 2.0+
- Git（用于代码管理）
- 云平台账号（腾讯云/阿里云/Railway/Render）

## 🌐 部署方案对比

### 方案一：腾讯云（推荐国内用户）
**优点**：
- 国内访问速度快
- 稳定性高
- 技术支持好

**缺点**：
- 需要实名认证
- 需要付费

**预估成本**：
- 轻量应用服务器：约 ¥60/月
- 对象存储（COS）：约 ¥0.15/GB/月

### 方案二：阿里云
**优点**：
- 国内访问速度快
- 生态系统完善

**缺点**：
- 需要实名认证
- 配置相对复杂

### 方案三：Railway（免费）
**优点**：
- 完全免费（有一定限制）
- 自动部署
- 无需配置服务器

**缺点**：
- 国外服务器，国内访问可能慢
- 免费额度有限

### 方案四：Render（免费）
**优点**：
- 完全免费
- 自动HTTPS
- 简单易用

**缺点**：
- 有休眠机制（不活动时会休眠）
- 国外服务器

## 🛠️ 详细部署步骤

### 通用步骤（所有平台）

#### 1. 代码准备
```bash
# 确保代码是最新的
git add .
git commit -m "准备部署"
git push origin main
```

#### 2. 本地测试
```bash
# 构建Docker镜像
docker build -t video-hosting:latest .

# 运行测试
docker run -p 8000:8000 video-hosting:latest
```

### 腾讯云部署步骤

#### 方法A：使用容器服务
1. **登录腾讯云控制台**
2. **创建容器镜像服务**
   - 进入「容器服务」→「容器镜像服务」
   - 创建命名空间（如：your-namespace）
   - 创建镜像仓库（如：video-hosting）
3. **推送镜像**
   ```bash
   # 登录腾讯云镜像仓库
   sudo docker login ccr.ccs.tencentyun.com --username=你的账号
   
   # 标记镜像
   docker tag video-hosting:latest ccr.ccs.tencentyun.com/your-namespace/video-hosting:latest
   
   # 推送镜像
   docker push ccr.ccs.tencentyun.com/your-namespace/video-hosting:latest
   ```
4. **创建服务**
   - 在容器服务中创建「服务」
   - 选择刚才推送的镜像
   - 配置端口映射：8000:8000
   - 配置环境变量（参考`.env.production`）

#### 方法B：使用轻量应用服务器
1. **购买服务器**
   - 选择「轻量应用服务器」
   - 配置：2核CPU，4GB内存，50GB SSD
   - 系统：Ubuntu 20.04
   
2. **连接服务器**
   ```bash
   ssh root@你的服务器IP
   ```

3. **安装Docker**
   ```bash
   curl -fsSL https://get.docker.com | bash
   systemctl start docker
   systemctl enable docker
   ```

4. **部署应用**
   ```bash
   # 克隆代码
   git clone 你的仓库地址
   cd video-hosting
   
   # 启动服务
   docker-compose -f docker-compose.prod.yml up -d
   ```

5. **配置域名（可选）**
   ```bash
   # 安装nginx
   apt-get install nginx -y
   
   # 配置nginx反向代理
   cat > /etc/nginx/sites-available/video-hosting << EOF
   server {
       listen 80;
       server_name 你的域名;
       
       location / {
           proxy_pass http://localhost:8000;
           proxy_set_header Host \$host;
           proxy_set_header X-Real-IP \$remote_addr;
       }
   }
   EOF
   
   # 启用配置
   ln -s /etc/nginx/sites-available/video-hosting /etc/nginx/sites-enabled/
   nginx -t
   systemctl reload nginx
   ```

### Railway部署步骤（最简单）

1. **注册账号**
   - 访问 https://railway.app/
   - 使用GitHub账号登录

2. **创建项目**
   - 点击「New Project」
   - 选择「From GitHub repo」
   - 选择你的仓库

3. **配置部署**
   - Railway会自动检测Dockerfile
   - 等待部署完成（约3-5分钟）

4. **获取访问地址**
   - 部署完成后，Railway会提供访问URL
   - 格式如：https://video-hosting.up.railway.app

### Render部署步骤

1. **注册账号**
   - 访问 https://render.com/
   - 使用GitHub账号登录

2. **创建Web Service**
   - 点击「New Web Service」
   - 选择「From Git Repository」
   - 选择你的仓库

3. **配置服务**
   ```
   Name: video-hosting
   Environment: Docker
   Region: Singapore (新加坡)
   Plan: Free
   ```

4. **环境变量**
   - 在「Environment」标签页添加环境变量
   - 参考`.env.production`文件

5. **部署**
   - 点击「Create Web Service」
   - 等待部署完成（约5  10分钟）

## 🔧 生产环境配置建议

### 1. 数据库优化
```bash
# 如果使用SQLite（适合小规模）
# 考虑迁移到PostgreSQL（适合生产环境）

# docker-compose.prod.yml中添加：
# postgres:
#   image: postgres:15
#   environment:
#     POSTGRES_DB: video_db
#     POSTGRES_USER: video_user
#     POSTGRES_PASSWORD: strong_password
```

### 2. 文件存储优化
- **小规模**：使用服务器本地存储
- **中规模**：使用云存储（腾讯云COS/阿里云OSS）
- **大规模**：使用CDN加速

### 3. 安全配置
```bash
# 1. 修改默认密码
# 2. 启用防火墙
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# 3. 配置HTTPS
# 使用Let's Encrypt免费证书
sudo apt-get install certbot python3-certbot-nginx -y
sudo certbot --nginx -d 你的域名
```

### 4. 监控和日志
```bash
# 查看日志
docker logs video-hosting-app

# 监控服务状态
docker stats video-hosting-app

# 设置日志轮转
# 在docker-compose.yml中配置logging
```

## 📊 性能优化建议

### 1. 服务器规格
- **测试环境**：1核1GB内存
- **生产环境（小流量）**：2核4GB内存
- **生产环境（中等流量）**：4核8GB内存

### 2. 并发配置
```bash
# 调整uvicorn工作进程数
# 在Dockerfile CMD中：
CMD ["python", "-m", "uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

### 3. 视频优化
- 压缩视频文件
- 使用流式传输
- 设置缓存策略

## 🚨 故障排除

### 常见问题1：端口被占用
```bash
# 查看占用端口的进程
sudo lsof -i :8000

# 停止进程
sudo kill -9 PID
```

### 常见问题2：Docker构建失败
```bash
# 清理Docker缓存
docker system prune -a

# 重新构建
docker build --no-cache -t video-hosting:latest .
```

### 常见问题3：数据库连接失败
```bash
# 检查数据库服务
docker ps | grep postgres

# 查看日志
docker logs 容器名称
```

### 常见问题4：上传文件失败
```bash
# 检查目录权限
sudo chmod 777 /app/uploads

# 检查磁盘空间
df -h
```

## 🌟 部署后验证

### 1. 健康检查
```bash
curl https://你的域名/health
# 预期返回：{"status":"healthy"}
```

### 2. 功能测试
1. 访问网站首页
2. 上传测试视频
3. 播放视频
4. 下载视频
5. 删除视频

### 3. 性能测试
```bash
# 使用ab进行压力测试
ab -n 100 -c 10 https://你的域名/
```

## 📞 技术支持

### 紧急联系方式
- 服务器供应商技术支持
- Docker社区：https://forums.docker.com/
- 项目GitHub Issues

### 监控工具推荐
- **uptimerobot.com** - 免费网站监控
- **grafana.com** - 开源监控面板
- **prometheus.io** - 监控系统

## 📝 维护计划

### 日常维护
- [ ] 每日检查日志
- [ ] 每周备份数据库
- [ ] 每月更新依赖

### 定期检查
- [ ] 服务器安全更新
- [ ] SSL证书续期
- [ ] 性能优化评估

## 🎉 完成部署！

部署完成后，你的视频托管网站将：
✅ 支持公网访问
✅ 支持移动网络访问
✅ 24/7 在线服务
✅ 自动备份和恢复
✅ 性能监控和告警

**恭喜！你的视频托管网站现在已经可以全球访问了！** 🎬🌍

---
*最后更新：2026-03-18 | 版本：1.0.0*