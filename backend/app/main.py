from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse
from contextlib import asynccontextmanager
from pathlib import Path
import os

from .core.config import settings
from .core.database import init_db, engine
from .models.video import Base
from .models.user import User  # noqa: F401 - 确保用户表被创建
from .api.videos import router as video_router
from .api.auth import router as auth_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    print("启动应用...")
    init_db()
    yield
    print("关闭应用...")


# 创建FastAPI应用实例
app = FastAPI(
    title=settings.app_name,
    description="一个简单的视频上传和播放网站",
    version="1.0.0",
    lifespan=lifespan
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 包含API路由（必须在静态文件挂载之前注册）
app.include_router(video_router, prefix="/api/videos", tags=["videos"])
app.include_router(auth_router, prefix="/api/auth", tags=["auth"])


@app.get("/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "environment": settings.environment
    }


# ─── 静态资源托管 ────────────────────────────────────────────────
# 优先查找 React 构建产物目录
FRONTEND_DIST = Path(__file__).parent.parent.parent / "frontend" / "dist"
LEGACY_STATIC = Path(__file__).parent / "static"

if FRONTEND_DIST.exists():
    # 挂载 assets 子目录（JS/CSS/图片等哈希资源）
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/")
    async def serve_index():
        return FileResponse(str(FRONTEND_DIST / "index.html"))

    # SPA 路由回退：所有非 /api / /assets 的路径都返回 index.html
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # 跳过 API 和已挂载的静态资源
        if full_path.startswith("api/") or full_path.startswith("assets/"):
            from fastapi import HTTPException
            raise HTTPException(status_code=404)
        index = FRONTEND_DIST / "index.html"
        return FileResponse(str(index))

elif LEGACY_STATIC.exists():
    # 兼容旧版静态文件
    app.mount("/static", StaticFiles(directory=str(LEGACY_STATIC)), name="static")

    @app.get("/")
    async def root():
        return RedirectResponse(url="/static/index.html")
else:
    @app.get("/")
    async def root_fallback():
        return {"message": "VideoHost API", "docs": "/docs", "health": "/health"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug
    )