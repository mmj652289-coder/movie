from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from .core.config import settings
from .core.database import init_db, engine
from .models.video import Base
from .api.videos import router as video_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时初始化数据库
    print("启动应用...")
    init_db()
    yield
    # 关闭时清理资源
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
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 包含API路由
app.include_router(video_router, prefix="/api/videos", tags=["videos"])

# 挂载静态文件服务
app.mount("/static", StaticFiles(directory="app/static"), name="static")


@app.get("/")
async def root():
    """根路由 - 重定向到静态界面"""
    from fastapi.responses import RedirectResponse
    return RedirectResponse(url="/static/index.html")


@app.get("/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "environment": settings.environment
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug
    )