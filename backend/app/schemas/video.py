from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, HttpUrl


class VideoBase(BaseModel):
    """视频基础模式"""
    title: str = Field(..., min_length=1, max_length=200, description="视频标题")
    description: Optional[str] = Field(None, max_length=500, description="视频描述")


class VideoCreate(VideoBase):
    """视频创建模式"""
    pass


class VideoUpdate(BaseModel):
    """视频更新模式"""
    title: Optional[str] = Field(None, min_length=1, max_length=200, description="视频标题")
    description: Optional[str] = Field(None, max_length=500, description="视频描述")


class VideoInDB(VideoBase):
    """数据库中的视频模式"""
    id: str
    filename: str
    original_filename: str
    file_size: int
    mime_type: str
    upload_time: datetime
    duration: Optional[int] = None
    thumbnail_path: Optional[str] = None
    is_active: bool = True
    
    class Config:
        from_attributes = True


class VideoResponse(VideoInDB):
    """视频响应模式"""
    video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    
    class Config:
        from_attributes = True


class VideoListResponse(BaseModel):
    """视频列表响应模式"""
    videos: list[VideoResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class UploadResponse(BaseModel):
    """上传响应模式"""
    success: bool
    message: str
    video: Optional[VideoResponse] = None