#!/bin/bash

echo "🎬 视频管理系统快速部署"
echo "========================"

# 检查Python后端
echo "🔍 检查Python后端..."
cd backend

if [ ! -d "venv" ]; then
    echo "🔧 创建Python虚拟环境..."
    python3 -m venv venv
    source venv/bin/activate
    pip install --upgrade pip
    pip install fastapi uvicorn sqlalchemy python-multipart python-dotenv
    deactivate
    echo "✅ 后端环境配置完成"
else
    echo "✅ 后端环境已存在"
fi

# 启动后端服务
echo "🚀 启动后端服务..."
source venv/bin/activate
nohup python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
deactivate
cd ..

echo "✅ 后端服务已启动 (PID: $BACKEND_PID)"

# 创建前端测试页面
echo "🔧 创建前端测试页面..."
cat > video_system.html << 'HTML'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>视频管理系统</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white; 
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 2px solid rgba(255, 255, 255, 0.2);
        }
        h1 { 
            font-size: 3em; 
            margin-bottom: 10px;
            background: linear-gradient(45deg, #ff6b6b, #feca57);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
            margin-bottom: 30px;
        }
        .status-card {
            background: rgba(255, 255, 255, 0.15);
            border-radius: 10px;
            padding: 20px;
            margin: 20px 0;
        }
        .status-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }
        .status-label {
            font-weight: bold;
        }
        .status-value {
            color: #4cd964;
        }
        .button-group {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 30px 0;
        }
        .btn {
            padding: 15px 25px;
            border: none;
            border-radius: 8px;
            font-size: 1.1em;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-block;
            text-align: center;
        }
        .btn-primary {
            background: linear-gradient(45deg, #007bff, #6610f2);
            color: white;
        }
        .btn-secondary {
            background: linear-gradient(45deg, #28a745, #20c997);
            color: white;
        }
        .btn-danger {
            background: linear-gradient(45deg, #dc3545, #e83e8c);
            color: white;
        }
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
        .section {
            margin: 40px 0;
            padding: 25px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
        }
        .section h2 {
            margin-bottom: 20px;
            color: #ffd700;
        }
        .feature-list {
            list-style: none;
            margin: 20px 0;
        }
        .feature-list li {
            padding: 12px;
            margin: 8px 0;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 6px;
            border-left: 4px solid #007bff;
        }
        .log-output {
            background: rgba(0, 0, 0, 0.3);
            border-radius: 8px;
            padding: 15px;
            margin-top: 20px;
            max-height: 200px;
            overflow-y: auto;
            font-family: monospace;
            font-size: 0.9em;
        }
        footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            font-size: 0.9em;
            opacity: 0.8;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>🎬 视频管理系统</h1>
            <p class="subtitle">快速部署版本 - 一键启动，立即使用</p>
        </header>

        <div class="status-card">
            <h2>📊 系统状态</h2>
            <div class="status-row">
                <span class="status-label">后端服务:</span>
                <span id="backend-status" class="status-value">检查中...</span>
            </div>
            <div class="status-row">
                <span class="status-label">API接口:</span>
                <span id="api-status" class="status-value">检查中...</span>
            </div>
            <div class="status-row">
                <span class="status-label">数据库:</span>
                <span id="db-status" class="status-value">检查中...</span>
            </div>
        </div>

        <div class="button-group">
            <a href="http://localhost:8000" class="btn btn-primary" target="_blank">
                🔧 后端管理界面
            </a>
            <a href="http://localhost:8000/docs" class="btn btn-secondary" target="_blank">
                📚 API文档
            </a>
            <a href="test_video_admin.html" class="btn btn-primary" target="_blank">
                🎬 视频管理页面
            </a>
            <button onclick="testAPI()" class="btn btn-secondary">
                🧪 测试API
            </button>
            <button onclick="checkHealth()" class="btn btn-danger">
                ❤️ 健康检查
            </button>
        </div>

        <div class="section">
            <h2>🚀 快速开始</h2>
            <div class="button-group">
                <a href="一键部署完成.html" class="btn btn-primary">
                    📖 查看部署指南
                </a>
                <a href="test_video.mp4" class="btn btn-secondary" download>
                    📹 下载测试视频
                </a>
                <a href="test_video_admin.html" class="btn btn-primary">
                    🎬 管理现有视频
                </a>
            </div>
        </div>

        <div class="section">
            <h2>✨ 系统功能</h2>
            <ul class="feature-list">
                <li>✅ 视频上传和管理（支持MP4、WebM、MOV等格式）</li>
                <li>✅ 实时视频预览和流媒体播放</li>
                <li>✅ 视频信息编辑（标题、描述、状态）</li>
                <li>✅ 数据库存储（SQLite，无需额外配置）</li>
                <li>✅ 完整的RESTful API接口</li>
                <li>✅ 跨域支持（CORS）</li>
                <li>✅ 大文件上传支持（最大100MB）</li>
                <li>✅ 自动缩略图生成</li>
                <li>✅ 响应式管理界面</li>
            </ul>
        </div>

        <div class="section">
            <h2>📋 系统信息</h2>
            <div id="system-info">
                <p>后端URL: <code>http://localhost:8000</code></p>
                <p>API接口: <code>http://localhost:8000/api/videos/</code></p>
                <p>视频上传: <code>http://localhost:8000/api/videos/upload</code></p>
                <p>数据库文件: <code>./backend/data/videos.db</code></p>
                <p>上传目录: <code>./backend/uploads/</code></p>
            </div>
        </div>

        <div class="section">
            <h2>📝 测试日志</h2>
            <div id="log-output" class="log-output">
                等待测试结果...
            </div>
        </div>

        <footer>
            <p>🎬 视频管理系统 | 快速部署版本 | 最后更新: 2026-03-18</p>
            <p>💡 提示: 后端服务运行在后台，请勿关闭终端窗口</p>
        </footer>
    </div>

    <script>
        // 初始化检查
        setTimeout(() => {
            checkHealth();
            checkAPI();
        }, 2000);

        async function checkHealth() {
            const log = document.getElementById('log-output');
            log.innerHTML = '🔄 正在检查后端健康状态...';
            
            try {
                const response = await fetch('http://localhost:8000/health');
                if (response.ok) {
                    document.getElementById('backend-status').textContent = '✅ 运行正常';
                    document.getElementById('backend-status').style.color = '#4cd964';
                    log.innerHTML = '✅ 后端服务健康检查通过';
                } else {
                    throw new Error('HTTP错误: ' + response.status);
                }
            } catch (error) {
                document.getElementById('backend-status').textContent = '❌ 连接失败';
                document.getElementById('backend-status').style.color = '#ff3b30';
                log.innerHTML = '❌ 后端健康检查失败: ' + error.message;
            }
        }

        async function checkAPI() {
            const log = document.getElementById('log-output');
            log.innerHTML += '<br>🔄 正在检查API接口...';
            
            try {
                const response = await fetch('http://localhost:8000/api/videos/');
                if (response.ok) {
                    const data = await response.json();
                    document.getElementById('api-status').textContent = '✅ 正常';
                    document.getElementById('api-status').style.color = '#4cd964';
                    document.getElementById('db-status').textContent = `📊 ${data.total} 个视频`;
                    
                    log.innerHTML += `<br>✅ API接口正常，视频总数: ${data.total}`;
                    if (data.videos && data.videos.length > 0) {
                        log.innerHTML += `<br>📹 测试视频: "${data.videos[0].title}"`;
                    }
                } else {
                    throw new Error('API错误: ' + response.status);
                }
            } catch (error) {
                document.getElementById('api-status').textContent = '❌ 失败';
                document.getElementById('api-status').style.color = '#ff3b30';
                log.innerHTML += '<br>❌ API接口检查失败: ' + error.message;
            }
        }

        async function testAPI() {
            const log = document.getElementById('log-output');
            log.innerHTML = '🧪 开始全面API测试...';
            
            // 测试健康检查
            log.innerHTML += '<br>🔍 测试健康检查...';
            try {
                const healthRes = await fetch('http://localhost:8000/health');
                if (!healthRes.ok) throw new Error('健康检查失败');
                log.innerHTML += '<br>✅ 健康检查通过';
            } catch (e) {
                log.innerHTML += '<br>❌ 健康检查失败';
                return;
            }
            
            // 测试获取视频列表
            log.innerHTML += '<br>📋 测试获取视频列表...';
            try {
                const videosRes = await fetch('http://localhost:8000/api/videos/');
                if (!videosRes.ok) throw new Error('获取视频失败');
                const videosData = await videosRes.json();
                log.innerHTML += `<br>✅ 视频列表获取成功 (${videosData.total} 个视频)`;
            } catch (e) {
                log.innerHTML += '<br>❌ 获取视频列表失败';
            }
            
            // 测试流媒体接口
            log.innerHTML += '<br>🎬 测试流媒体接口...';
            try {
                const streamRes = await fetch('http://localhost:8000/api/videos/stream/test_video.mp4', { method: 'HEAD' });
                if (streamRes.ok) {
                    log.innerHTML += '<br>✅ 视频流接口正常';
                } else {
                    log.innerHTML += '<br>⚠️  视频流接口状态异常';
                }
            } catch (e) {
                log.innerHTML += '<br>⚠️  视频流接口测试跳过';
            }
            
            log.innerHTML += '<br><br>🎉 API测试完成！';
        }
    </script>
</body>
</html>
HTML

echo "✅ 前端测试页面已创建: video_system.html"

# 等待服务启动
echo "⏳ 等待后端服务启动..."
sleep 5

# 测试API
echo "🧪 测试系统功能..."
curl -s http://localhost:8000/health > /dev/null && echo "✅ 后端健康检查通过" || echo "⚠️  后端健康检查失败"
curl -s http://localhost:8000/api/videos/ | python3 -c "import sys, json; data=json.load(sys.stdin); print(f'✅ API正常，视频总数: {data.get(\"total\", 0)}')" 2>/dev/null || echo "⚠️  API测试失败"

echo ""
echo "🎉 部署完成！"
echo "========================"
echo "🌐 访问以下地址："
echo "1. 系统主页: file://$(pwd)/video_system.html"
echo "2. 视频管理: file://$(pwd)/test_video_admin.html"
echo "3. 后端API: http://localhost:8000"
echo "4. API文档: http://localhost:8000/docs"
echo ""
echo "📋 管理命令："
echo "   停止后端: kill $BACKEND_PID"
echo "   查看日志: tail -f backend.log"
echo ""
echo "🚀 系统已准备好使用！"