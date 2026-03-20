import os
from typing import List
from pydantic_settings import BaseSettings
from pydantic import validator


class Settings(BaseSettings):
    """应用配置类"""
    
    # 应用配置
    app_name: str = "Video Hosting Service"
    debug: bool = True
    environment: str = "development"
    
    # 服务器配置
    host: str = "0.0.0.0"
    port: int = 8000
    cors_origins: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    # 数据库配置
    database_url: str = "sqlite:///./video_hosting.db"
    
    # 文件上传配置
    max_upload_size: int = 104857600  # 100MB
    allowed_video_types: List[str] = ["video/mp4", "video/webm", "video/quicktime"]
    upload_dir: str = "./uploads/videos"
    thumbnail_dir: str = "./uploads/thumbnails"
    
    # JWT 配置
    secret_key: str = "video-host-secret-key-change-in-production-2024"
    
    @validator("cors_origins", pre=True)
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",")]
        return v
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()