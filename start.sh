#!/bin/bash

# 视频托管服务启动脚本
# 用法: ./start.sh [dev|prod]

set -e

ENV=${1:-dev}
BASE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "========================================"
echo "视频托管服务启动脚本"
echo "环境: $ENV"
echo "项目目录: $BASE_DIR"
echo "========================================"

# 检查依赖
check_dependencies() {
    echo "检查系统依赖..."
    
    if [ "$ENV" = "dev" ]; then
        # 开发环境检查
        if command -v python3 &> /dev/null; then
            echo "✅ Python3 已安装"
        else
            echo "❌ Python3 未安装"
            exit 1
        fi
        
        if command -v pip3 &> /dev/null; then
            echo "✅ pip3 已安装"
        else
            echo "❌ pip3 未安装"
            exit 1
        fi
        
        if command -v node &> /dev/null; then
            echo "✅ Node.js 已安装"
        else
            echo "⚠️  Node.js 未安装，前端开发服务器将无法启动"
        fi
    fi
    
    if [ "$ENV" = "prod" ]; then
        # 生产环境检查
        if command -v docker &> /dev/null; then
            echo "✅ Docker 已安装"
        else
            echo "❌ Docker 未安装"
            exit 1
        fi
        
        if command -v docker-compose &> /dev/null; then
            echo "✅ Docker Compose 已安装"
        else
            echo "❌ Docker Compose 未安装"
            exit 1
        fi
    fi
}

start_backend_dev() {
    echo "启动后端开发服务器..."
    cd "$BASE_DIR/backend"
    
    # 安装Python依赖
    if [ ! -d "venv" ]; then
        echo "创建Python虚拟环境..."
        python3 -m venv venv
    fi
    
    echo "激活虚拟环境并安装依赖..."
    source venv/bin/activate
    pip install -r requirements.txt
    
    # 初始化数据库
    echo "初始化数据库..."
    python -c "
from app.core.database import init_db
from app.core.config import settings
init_db()
print('数据库初始化完成')
print(f'上传目录: {settings.upload_dir}')
print(f'缩略图目录: {settings.thumbnail_dir}')
"
    
    # 启动FastAPI服务器
    echo "启动FastAPI服务器 (http://localhost:8000)"
    echo "API文档: http://localhost:8000/docs"
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
}

start_frontend_dev() {
    if ! command -v node &> /dev/null; then
        echo "跳过前端开发服务器 (Node.js 未安装)"
        return
    fi
    
    echo "启动前端开发服务器..."
    cd "$BASE_DIR/frontend"
    
    # 检查node_modules
    if [ ! -d "node_modules" ]; then
        echo "安装前端依赖..."
        npm install
    fi
    
    echo "启动Vite开发服务器 (http://localhost:3000)"
    npm run dev
}

start_production() {
    echo "启动生产环境..."
    cd "$BASE_DIR"
    
    # 构建并启动Docker容器
    docker-compose up --build -d
    
    echo "服务启动完成！"
    echo "前端: http://localhost:3000"
    echo "后端API: http://localhost:8000"
    echo "API文档: http://localhost:8000/docs"
    echo ""
    echo "查看日志: docker-compose logs -f"
    echo "停止服务: docker-compose down"
}

stop_production() {
    echo "停止生产环境服务..."
    cd "$BASE_DIR"
    docker-compose down
}

# 主逻辑
case "$ENV" in
    dev)
        check_dependencies
        
        # 启动后端（在前台运行）
        start_backend_dev &
        BACKEND_PID=$!
        
        # 等待后端启动
        sleep 3
        
        # 启动前端（在前台运行）
        start_frontend_dev &
        FRONTEND_PID=$!
        
        # 捕获Ctrl+C
        trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
        
        # 等待所有进程
        wait
        ;;
        
    prod)
        check_dependencies
        start_production
        ;;
        
    stop)
        stop_production
        ;;
        
    *)
        echo "用法: $0 [dev|prod|stop]"
        echo "  dev    - 启动开发环境"
        echo "  prod   - 启动生产环境(Docker)"
        echo "  stop   - 停止生产环境"
        exit 1
        ;;
esac