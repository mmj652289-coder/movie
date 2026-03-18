#!/bin/bash

# 视频托管网站部署脚本
# 用法：./deploy.sh [平台]
# 平台：tencent、aliyun、railway、render

set -e

PLATFORM=${1:-"tencent"}
VERSION="1.0.0"
APP_NAME="video-hosting-$(date +%Y%m%d%H%M%S)"

echo "🎬 视频托管网站部署脚本 v${VERSION}"
echo "📦 平台: ${PLATFORM}"
echo "🚀 开始部署..."

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker未安装，请先安装Docker"
    exit 1
fi

# 检查docker-compose是否安装
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose未安装，请先安装docker-compose"
    exit 1
fi

# 创建必要的目录
echo "📁 创建部署目录..."
mkdir -p deploy
cp -r backend deploy/
cp -r frontend deploy/ 2>/dev/null || true
cp Dockerfile deploy/
cp docker-compose.prod.yml deploy/
cp README.md deploy/

# 清理不必要的文件
echo "🧹 清理临时文件..."
find deploy -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null || true
find deploy -name "*.pyc" -delete 2>/dev/null || true
find deploy -name "*.log" -delete 2>/dev/null || true

# 构建Docker镜像
echo "🔨 构建Docker镜像..."
cd deploy
docker build -t ${APP_NAME}:${VERSION} .

# 根据不同平台执行部署
case ${PLATFORM} in
    "tencent")
        deploy_tencent
        ;;
    "aliyun")
        deploy_aliyun
        ;;
    "railway")
        deploy_railway
        ;;
    "render")
        deploy_render
        ;;
    "local")
        deploy_local
        ;;
    *)
        echo "❌ 未知平台: ${PLATFORM}"
        echo "可用平台: tencent, aliyun, railway, render, local"
        exit 1
        ;;
esac

echo "✅ 部署完成！"
echo "🌐 访问地址将在部署完成后显示"

deploy_tencent() {
    echo "🇨🇳 腾讯云部署准备..."
    echo ""
    echo "请按以下步骤操作："
    echo ""
    echo "1. 登录腾讯云控制台：https://console.cloud.tencent.com/"
    echo "2. 进入『容器服务』->『容器镜像服务』"
    echo "3. 创建命名空间和镜像仓库"
    echo "4. 推送镜像："
    echo "   docker tag ${APP_NAME}:${VERSION} ccr.ccs.tencentyun.com/你的命名空间/${APP_NAME}:${VERSION}"
    echo "   docker push ccr.ccs.tencentyun.com/你的命名空间/${APP_NAME}:${VERSION}"
    echo ""
    echo "5. 部署方式选择："
    echo "   A) 使用容器服务：创建部署，选择刚才推送的镜像"
    echo "   B) 使用轻量应用服务器："
    echo "      ssh root@你的服务器IP"
    echo "      cd /opt && git clone 你的仓库"
    echo "      cd video-hosting && docker-compose -f docker-compose.prod.yml up -d"
    echo ""
    echo "⚠️  注意：腾讯云部署需要实名认证和充值"
}

deploy_aliyun() {
    echo "🇨🇳 阿里云部署准备..."
    echo ""
    echo "请按以下步骤操作："
    echo ""
    echo "1. 登录阿里云控制台：https://account.aliyun.com/"
    echo "2. 进入『容器镜像服务』"
    echo "3. 创建命名空间和镜像仓库"
    echo "4. 推送镜像："
    echo "   docker tag ${APP_NAME}:${VERSION} registry.cn-hangzhou.aliyuncs.com/你的命名空间/${APP_NAME}:${VERSION}"
    echo "   docker push registry.cn-hangzhou.aliyuncs.com/你的命名空间/${APP_NAME}:${VERSION}"
    echo ""
    echo "5. 部署到弹性容器实例(ECI)或容器服务(Kubernetes)"
    echo ""
    echo "💡 推荐：使用ECS服务器手动部署"
    echo "   ssh root@你的服务器IP"
    echo "   cd /opt && git clone 你的仓库"
    echo "   cd video-hosting && docker-compose -f docker-compose.prod.yml up -d"
}

deploy_railway() {
    echo "🚂 Railway部署准备..."
    echo ""
    echo "Railway是完全免费的部署平台！"
    echo ""
    echo "1. 注册Railway账号：https://railway.app/"
    echo "2. 创建新项目，选择『从GitHub导入』"
    echo "3. 选择你的仓库"
    echo "4. Railway会自动检测Dockerfile并部署"
    echo ""
    echo "⚠️  注意：Railway免费额度有限，适合测试和小流量使用"
    echo "   视频文件可能不适合存储在Railway的临时文件系统"
}

deploy_render() {
    echo "🎨 Render部署准备..."
    echo ""
    echo "Render也是完全免费的！"
    echo ""
    echo "1. 注册Render账号：https://render.com/"
    echo "2. 点击『New Web Service』"
    echo "3. 连接你的GitHub仓库"
    echo "4. 配置："
    echo "   - Name: video-hosting"
    echo "   - Environment: Docker"
    echo "   - Region: Singapore (新加坡，对中国访问友好)"
    echo "   - Plan: Free"
    echo "5. 点击『Create Web Service』"
    echo ""
    echo "💡 Render会自动部署，并提供免费的域名"
}

deploy_local() {
    echo "💻 本地服务器部署..."
    echo ""
    echo "如果你的服务器已经准备好："
    echo ""
    echo "1. 复制部署文件到服务器："
    echo "   scp -r deploy/ user@你的服务器:/opt/video-hosting/"
    echo ""
    echo "2. 在服务器上执行："
    echo "   cd /opt/video-hosting"
    echo "   docker-compose -f docker-compose.prod.yml up -d"
    echo ""
    echo "3. 配置域名和SSL（可选）："
    echo "   使用nginx配置反向代理和HTTPS"
    echo ""
    echo "4. 防火墙开放端口："
    echo "   sudo ufw allow 8000/tcp"
    echo "   sudo ufw allow 80/tcp"
    echo "   sudo ufw allow 443/tcp"
}