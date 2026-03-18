# 使用Python 3.9作为基础镜像
FROM python:3.9-slim

# 设置工作目录
WORKDIR /app

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    curl \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

# 复制后端代码
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制后端应用代码
COPY backend/ ./backend/

# 复制前端构建文件（如果有的话）
COPY frontend/build/ ./frontend/build/ 2>/dev/null || true

# 创建必要的目录
RUN mkdir -p /app/data /app/uploads /app/static

# 设置环境变量
ENV PYTHONPATH=/app/backend
ENV DATABASE_URL=sqlite:////app/data/videos.db
ENV UPLOAD_DIR=/app/uploads
ENV STATIC_DIR=/app/static
ENV HOST=0.0.0.0
ENV PORT=8000
ENV MAX_UPLOAD_SIZE=104857600  # 100MB

# 暴露端口
EXPOSE 8000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

# 启动命令
CMD ["python", "-m", "uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]