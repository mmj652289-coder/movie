# ====== 阶段1：构建前端 ======
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install --silent
COPY frontend/ ./
RUN npm run build

# ====== 阶段2：生产运行 ======
FROM python:3.9-slim

WORKDIR /app

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    curl \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

# 安装 Python 依赖
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制后端代码
COPY backend/ ./backend/

# 复制前端构建产物
COPY --from=frontend-build /app/frontend/dist ./frontend/dist/

# 创建必要目录
RUN mkdir -p /app/data /app/uploads/videos /app/uploads/thumbnails

# 设置环境变量
ENV PYTHONPATH=/app/backend
ENV DATABASE_URL=sqlite:////app/data/videos.db
ENV UPLOAD_DIR=/app/uploads/videos
ENV THUMBNAIL_DIR=/app/uploads/thumbnails
ENV HOST=0.0.0.0
ENV PORT=8000
ENV MAX_UPLOAD_SIZE=104857600
ENV ENVIRONMENT=production
ENV DEBUG=false
ENV CORS_ORIGINS=*
ENV SECRET_KEY=video-host-prod-secret-key-2026-march

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

CMD ["python", "-m", "uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
