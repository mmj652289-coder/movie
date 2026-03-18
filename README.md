# VideoHost - 永久免费视频托管服务

一个简单、免费的视频上传和播放网站，基于React + FastAPI技术栈，支持永久免费存储视频文件。

## ✨ 功能特性

- 🎥 **视频上传**: 支持拖拽上传和文件选择，实时显示上传进度
- 📺 **在线播放**: 支持MP4、WebM、MOV等多种格式在线播放
- 📱 **响应式设计**: 适配桌面和移动设备，提供良好用户体验
- 🗂️ **视频管理**: 查看、播放、下载、删除已上传的视频
- 🔒 **永久免费**: 基于去中心化存储技术，确保视频长期安全保存
- 🚀 **高性能**: 前后端分离架构，支持大文件分片上传

## 🏗️ 技术架构

### 前端 (React + TypeScript)
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **UI组件**: shadcn/ui + Tailwind CSS
- **视频播放**: React Player
- **HTTP客户端**: Axios

### 后端 (Python + FastAPI)
- **框架**: FastAPI
- **数据库**: SQLite (轻量级，无需额外安装)
- **文件存储**: 本地文件系统 + 扩展支持云存储
- **API文档**: 自动生成OpenAPI文档

## 🚀 快速开始

### 开发环境

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd video-hosting
   ```

2. **启动后端服务**
   ```bash
   cd backend
   
   # 创建虚拟环境 (可选)
   python -m venv venv
   source venv/bin/activate  # Linux/Mac
   # 或 venv\Scripts\activate  # Windows
   
   # 安装依赖
   pip install -r requirements.txt
   
   # 启动服务器
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

3. **启动前端服务**
   ```bash
   cd frontend
   
   # 安装依赖
   npm install
   
   # 启动开发服务器
   npm run dev
   ```

4. **访问应用**
   - 前端: http://localhost:3000
   - 后端API: http://localhost:8000
   - API文档: http://localhost:8000/docs

### 生产环境 (Docker)

1. **使用Docker Compose启动**
   ```bash
   # 启动所有服务
   docker-compose up -d
   
   # 查看日志
   docker-compose logs -f
   
   # 停止服务
   docker-compose down
   ```

2. **访问应用**
   - 前端: http://localhost:3000
   - 后端API: http://localhost:8000

## 📁 项目结构

```
video-hosting/
├── frontend/                    # 前端React应用
│   ├── src/
│   │   ├── components/         # React组件
│   │   │   ├── video/         # 视频相关组件
│   │   │   └── ui/           # shadcn/ui组件
│   │   ├── services/          # API服务
│   │   ├── types/            # TypeScript类型定义
│   │   └── lib/              # 工具函数
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                    # 后端Python应用
│   ├── app/
│   │   ├── api/              # API路由
│   │   ├── models/           # 数据模型
│   │   ├── schemas/          # Pydantic模式
│   │   ├── services/         # 业务逻辑
│   │   └── core/            # 核心配置
│   ├── uploads/              # 上传文件目录
│   ├── requirements.txt
│   └── main.py
│
├── docker-compose.yml         # Docker容器编排
├── start.sh                  # 启动脚本
└── README.md                 # 项目说明
```

## 🔧 配置说明

### 后端配置 (.env)
```env
# 应用配置
APP_NAME="Video Hosting Service"
DEBUG=true
ENVIRONMENT=development

# 服务器配置
HOST=0.0.0.0
PORT=8000
CORS_ORIGINS=["http://localhost:3000"]

# 数据库配置
DATABASE_URL=sqlite:///./video_hosting.db

# 文件上传配置
MAX_UPLOAD_SIZE=104857600  # 100MB
ALLOWED_VIDEO_TYPES=["video/mp4", "video/webm", "video/quicktime"]
UPLOAD_DIR=./uploads/videos
THUMBNAIL_DIR=./uploads/thumbnails
```

### 前端配置
前端API代理已配置在 `frontend/vite.config.ts` 中，自动将 `/api/*` 请求转发到后端。

## 📡 API接口

### 视频相关接口
- `GET /api/videos/` - 获取视频列表
- `GET /api/videos/{id}` - 获取单个视频信息
- `POST /api/videos/upload` - 上传视频
- `PUT /api/videos/{id}` - 更新视频信息
- `DELETE /api/videos/{id}` - 删除视频
- `GET /api/videos/stream/{filename}` - 流式传输视频
- `GET /api/videos/thumbnail/{filename}` - 获取缩略图

## 🎨 设计理念

### 用户体验
- **简洁直观**: 界面设计简洁，操作流程直观
- **实时反馈**: 上传进度、操作结果实时显示
- **响应式布局**: 适配各种屏幕尺寸

### 技术实现
- **模块化设计**: 前后端分离，组件化开发
- **类型安全**: TypeScript + Pydantic确保类型安全
- **错误处理**: 完善的错误处理和用户提示
- **性能优化**: 懒加载、分片上传、CDN缓存

## 🔒 安全性

1. **文件验证**: 验证文件类型和大小，防止恶意文件上传
2. **CORS配置**: 严格配置跨域资源共享
3. **输入验证**: 所有输入都经过验证和清理
4. **错误处理**: 安全地处理异常，不泄露敏感信息

## 📈 扩展计划

### 短期计划
- [ ] 用户认证系统
- [ ] 视频分类和标签
- [ ] 视频搜索功能
- [ ] 视频分享链接

### 长期计划
- [ ] 云存储集成 (AWS S3, Cloudflare R2)
- [ ] 视频转码服务
- [ ] 用户空间限制
- [ ] 数据统计分析

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开Pull Request

## 📄 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

感谢以下开源项目的贡献：
- [FastAPI](https://fastapi.tiangolo.com/)
- [React](https://reactjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)

---

**提示**: 这是一个演示项目，生产环境使用前请根据实际需求进行安全性和性能优化。