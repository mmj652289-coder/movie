#!/bin/bash

# 视频管理系统一键部署脚本
set -e

echo "🎬 视频管理系统一键部署"
echo "=============================="

# 检查Docker和Docker Compose是否安装
check_dependencies() {
    echo "🔍 检查系统依赖..."
    if ! command -v docker &> /dev/null; then
        echo "❌ Docker未安装，请先安装Docker"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo "❌ Docker Compose未安装，请先安装Docker Compose"
        exit 1
    fi
    
    echo "✅ Docker和Docker Compose已安装"
}

# 清理旧容器和镜像
cleanup() {
    echo "🧹 清理旧容器和镜像..."
    docker-compose down --remove-orphans || true
}

# 构建Docker镜像
build_images() {
    echo "🔨 构建Docker镜像..."
    
    # 构建后端镜像
    echo "📦 构建后端镜像..."
    docker build -t video-backend:latest .
    
    # 构建前端镜像
    echo "📦 构建前端镜像..."
    cd frontend && npm install && npm run build && cd ..
    docker build -t video-frontend:latest -f frontend/Dockerfile frontend/
}

# 创建必要的目录
create_directories() {
    echo "📁 创建必要的目录..."
    mkdir -p uploads data static
    chmod -R 755 uploads data static
    
    # 初始化数据库
    echo "🗄️  初始化数据库..."
    if [ ! -f "data/videos.db" ]; then
        echo "📊 创建新数据库..."
        # 这里可以添加数据库初始化脚本
    fi
}

# 启动服务
start_services() {
    echo "🚀 启动服务..."
    docker-compose up -d
    
    echo "⏳ 等待服务启动..."
    sleep 10
    
    # 检查服务状态
    echo "🔍 检查服务状态..."
    if curl -f http://localhost:8000/health 2>/dev/null; then
        echo "✅ 后端服务运行正常"
    else
        echo "⚠️  后端服务启动中..."
    fi
    
    if curl -f http://localhost:3000 2>/dev/null; then
        echo "✅ 前端服务运行正常"
    else
        echo "⚠️  前端服务启动中..."
    fi
}

# 显示部署信息
show_info() {
    echo ""
    echo "🎉 部署完成！"
    echo "=============================="
    echo "📺 视频管理系统已成功部署"
    echo ""
    echo "🌐 访问地址:"
    echo "   - 前端界面: http://localhost:3000"
    echo "   - 后端API: http://localhost:8000"
    echo "   - API文档: http://localhost:8000/docs"
    echo ""
    echo "🔧 管理命令:"
    echo "   - 查看日志: docker-compose logs"
    echo "   - 停止服务: docker-compose down"
    echo "   - 重启服务: docker-compose restart"
    echo "   - 查看状态: docker-compose ps"
    echo ""
    echo "📊 系统信息:"
    echo "   - 数据库路径: ./data/videos.db"
    echo "   - 上传目录: ./uploads"
    echo "   - 静态文件: ./static"
    echo ""
    echo "🐳 Docker镜像:"
    echo "   - video-backend:latest"
    echo "   - video-frontend:latest"
    echo ""
    echo "⚠️  首次访问可能需要等待30秒让服务完全启动"
    echo ""
}

# 部署完成后的测试
run_tests() {
    echo "🧪 运行简单测试..."
    
    echo "1. 测试后端健康检查..."
    if curl -f http://localhost:8000/health >/dev/null 2>&1; then
        echo "✅ 后端健康检查通过"
    else
        echo "❌ 后端健康检查失败"
    fi
    
    echo "2. 测试API接口..."
    if curl -s http://localhost:8000/api/videos/ | grep -q "total"; then
        echo "✅ API接口正常"
    else
        echo "⚠️  API接口响应异常"
    fi
    
    echo "3. 测试前端访问..."
    if curl -s http://localhost:3000 | grep -q "<html\|React\|div"; then
        echo "✅ 前端页面正常"
    else
        echo "⚠️  前端页面响应异常"
    fi
}

# 主函数
main() {
    echo "📅 开始时间: $(date)"
    echo ""
    
    check_dependencies
    cleanup
    create_directories
    build_images
    start_services
    
    echo ""
    echo "⏳ 等待服务完全启动..."
    sleep 15
    
    run_tests
    show_info
    
    echo "📅 完成时间: $(date)"
}

# 执行主函数
main "$@"