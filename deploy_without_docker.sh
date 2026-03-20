#!/bin/bash

# 无Docker部署脚本
set -e

echo "🎬 视频管理系统直接部署（无需Docker）"
echo "======================================="

# 检查Python版本
check_python() {
    echo "🔍 检查Python版本..."
    if ! command -v python3 &> /dev/null; then
        echo "❌ Python3未安装，请先安装Python3"
        exit 1
    fi
    
    python_version=$(python3 --version | cut -d' ' -f2)
    echo "✅ Python $python_version 已安装"
}

# 检查Node.js
check_node() {
    echo "🔍 检查Node.js..."
    if ! command -v npm &> /dev/null; then
        echo "⚠️  npm未安装，正在尝试安装..."
        # 尝试安装npm
        if command -v brew &> /dev/null; then
            brew install node
        elif command -v apt-get &> /dev/null; then
            sudo apt-get install -y nodejs npm
        else
            echo "❌ 无法自动安装npm，请手动安装Node.js"
            exit 1
        fi
    fi
    
    echo "✅ Node.js $(node --version) 已安装"
    echo "✅ npm $(npm --version) 已安装"
}

# 创建项目结构
create_structure() {
    echo "📁 创建项目结构..."
    mkdir -p uploads data static logs
    chmod -R 755 uploads data static logs
    
    # 复制配置文件
    if [ ! -f ".env" ]; then
        echo "📄 创建环境配置文件..."
        cat > .env << EOF
# 视频管理系统环境配置
ENVIRONMENT=production
HOST=0.0.0.0
PORT=8000
DATABASE_URL=sqlite:///./data/videos.db
UPLOAD_DIR=./uploads
STATIC_DIR=./static
MAX_UPLOAD_SIZE=104857600
CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]
EOF
    fi
}

# 安装后端依赖
install_backend() {
    echo "📦 安装后端依赖..."
    cd backend
    
    if [ ! -d "venv" ]; then
        echo "🔧 创建Python虚拟环境..."
        python3 -m venv venv
    fi
    
    echo "🔧 激活虚拟环境并安装依赖..."
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    
    echo "📊 初始化数据库..."
    python3 -c "
from app.database import engine, Base
from app.models import Video
Base.metadata.create_all(bind=engine)
print('✅ 数据库初始化完成')
"
    
    deactivate
    cd ..
}

# 安装前端依赖
install_frontend() {
    echo "📦 安装前端依赖..."
    cd frontend
    
    if [ ! -d "node_modules" ]; then
        echo "📦 安装npm包..."
        npm install
    fi
    
    echo "🔨 构建前端..."
    npm run build
    
    cd ..
}

# 创建启动脚本
create_startup_scripts() {
    echo "🚀 创建启动脚本..."
    
    # 后端启动脚本
    cat > start_backend.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"
cd backend
source venv/bin/activate
echo "🚀 启动后端服务器..."
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
deactivate
EOF
    
    # 前端启动脚本
    cat > start_frontend.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/frontend"
echo "🚀 启动前端服务器..."
npm run preview
EOF
    
    # 完整启动脚本
    cat > start_all.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"

echo "🎬 启动视频管理系统..."
echo "========================="

# 启动后端
echo "🚀 启动后端服务 (端口: 8000)..."
cd backend
source venv/bin/activate
nohup python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2 > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
deactivate
cd ..
echo "✅ 后端服务已启动 (PID: $BACKEND_PID)"

# 等待后端启动
sleep 3

# 启动前端
echo "🚀 启动前端服务 (端口: 3000)..."
cd frontend
nohup npm run preview > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
echo "✅ 前端服务已启动 (PID: $FRONTEND_PID)"

# 保存PID文件
echo $BACKEND_PID > logs/backend.pid
echo $FRONTEND_PID > logs/frontend.pid

echo ""
echo "🎉 视频管理系统已启动！"
echo "========================="
echo "🌐 访问地址: http://localhost:3000"
echo "📊 后端API: http://localhost:8000"
echo "📚 API文档: http://localhost:8000/docs"
echo ""
echo "📋 管理命令:"
echo "   - 停止系统: ./stop_all.sh"
echo "   - 查看日志: tail -f logs/*.log"
echo "   - 状态检查: ./check_status.sh"
echo ""
echo "⚠️  请确保防火墙已开放端口 3000 和 8000"
EOF
    
    # 停止脚本
    cat > stop_all.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"

echo "🛑 停止视频管理系统..."
echo "========================="

# 停止后端
if [ -f "logs/backend.pid" ]; then
    BACKEND_PID=$(cat logs/backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo "🛑 停止后端服务 (PID: $BACKEND_PID)..."
        kill $BACKEND_PID
        sleep 2
        echo "✅ 后端服务已停止"
    else
        echo "⚠️  后端服务未运行"
    fi
    rm -f logs/backend.pid
fi

# 停止前端
if [ -f "logs/frontend.pid" ]; then
    FRONTEND_PID=$(cat logs/frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "🛑 停止前端服务 (PID: $FRONTEND_PID)..."
        kill $FRONTEND_PID
        sleep 2
        echo "✅ 前端服务已停止"
    else
        echo "⚠️  前端服务未运行"
    fi
    rm -f logs/frontend.pid
fi

echo ""
echo "✅ 系统已完全停止"
EOF
    
    # 状态检查脚本
    cat > check_status.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"

echo "🔍 视频管理系统状态检查"
echo "========================="

# 检查后端
echo "📊 后端服务状态:"
if curl -s http://localhost:8000/health > /dev/null; then
    echo "✅ 运行正常 (端口: 8000)"
    
    # 测试API
    API_RESPONSE=$(curl -s http://localhost:8000/api/videos/)
    if echo "$API_RESPONSE" | grep -q "total"; then
        TOTAL=$(echo "$API_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('total', 0))")
        echo "✅ API正常 (视频总数: $TOTAL)"
    else
        echo "⚠️  API响应异常"
    fi
else
    echo "❌ 未运行"
fi

# 检查前端
echo "📊 前端服务状态:"
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ 运行正常 (端口: 3000)"
else
    echo "❌ 未运行"
fi

# 检查进程
echo "📊 进程状态:"
if [ -f "logs/backend.pid" ]; then
    BACKEND_PID=$(cat logs/backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo "✅ 后端进程运行中 (PID: $BACKEND_PID)"
    else
        echo "⚠️  后端PID文件存在但进程未运行"
    fi
fi

if [ -f "logs/frontend.pid" ]; then
    FRONTEND_PID=$(cat logs/frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "✅ 前端进程运行中 (PID: $FRONTEND_PID)"
    else
        echo "⚠️  前端PID文件存在但进程未运行"
    fi
fi

echo ""
echo "📁 目录状态:"
echo "   - 上传目录: $(du -sh uploads 2>/dev/null || echo '空/未找到')"
echo "   - 数据库: $(du -sh data 2>/dev/null || echo '空/未找到')"
echo "   - 静态文件: $(du -sh static 2>/dev/null || echo '空/未找到')"
echo "   - 日志文件: $(du -sh logs 2>/dev/null || echo '空/未找到')"
EOF
    
    chmod +x start_backend.sh start_frontend.sh start_all.sh stop_all.sh check_status.sh
}

# 创建systemd服务（可选）
create_systemd_services() {
    echo "🔧 创建systemd服务（可选）..."
    
    if [ "$EUID" -ne 0 ]; then
        echo "⚠️  需要root权限来创建systemd服务"
        echo "💡 您可以稍后手动创建或使用非root方式运行"
        return
    fi
    
    # 后端服务
    cat > /etc/systemd/system/video-backend.service << EOF
[Unit]
Description=Video Management System Backend
After=network.target

[Service]
Type=simple
User=$SUDO_USER
WorkingDirectory=$(pwd)
ExecStart=$(pwd)/start_backend.sh
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=video-backend

[Install]
WantedBy=multi-user.target
EOF
    
    # 前端服务
    cat > /etc/systemd/system/video-frontend.service << EOF
[Unit]
Description=Video Management System Frontend
After=network.target video-backend.service

[Service]
Type=simple
User=$SUDO_USER
WorkingDirectory=$(pwd)
ExecStart=$(pwd)/start_frontend.sh
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=video-frontend

[Install]
WantedBy=multi-user.target
EOF
    
    systemctl daemon-reload
    echo "✅ systemd服务已创建"
}

# 部署完成信息
show_info() {
    echo ""
    echo "🎉 部署完成！"
    echo "======================================="
    echo "📺 视频管理系统已成功部署"
    echo ""
    echo "🌐 访问地址:"
    echo "   - 前端界面: http://localhost:3000"
    echo "   - 后端API: http://localhost:8000"
    echo "   - API文档: http://localhost:8000/docs"
    echo ""
    echo "🔧 管理命令:"
    echo "   - 启动系统: ./start_all.sh"
    echo "   - 停止系统: ./stop_all.sh"
    echo "   - 状态检查: ./check_status.sh"
    echo "   - 仅启动后端: ./start_backend.sh"
    echo "   - 仅启动前端: ./start_frontend.sh"
    echo ""
    echo "📁 项目结构:"
    echo "   - 后端代码: ./backend/"
    echo "   - 前端代码: ./frontend/"
    echo "   - 上传目录: ./uploads/"
    echo "   - 数据库: ./data/videos.db"
    echo "   - 日志文件: ./logs/"
    echo ""
    echo "⚠️  注意事项:"
    echo "   1. 确保防火墙已开放端口 3000 和 8000"
    echo "   2. 生产环境建议使用nginx反向代理"
    echo "   3. 定期备份 ./data/ 目录"
    echo "   4. 监控 ./logs/ 目录的日志文件"
    echo ""
    echo "🔄 下次启动:"
    echo "   只需运行 ./start_all.sh 即可启动整个系统"
    echo ""
}

# 主函数
main() {
    echo "📅 开始时间: $(date)"
    echo ""
    
    check_python
    check_node
    create_structure
    install_backend
    install_frontend
    create_startup_scripts
    
    echo ""
    show_info
    
    echo ""
    echo "🚀 是否立即启动系统？(y/n)"
    read -r response
    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo ""
        ./start_all.sh
    else
        echo ""
        echo "💡 您可以稍后运行 ./start_all.sh 来启动系统"
    fi
    
    echo "📅 完成时间: $(date)"
}

# 执行主函数
main "$@"