import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Boolean, DateTime
from sqlalchemy.dialects.sqlite import BLOB

from ..core.database import Base


class Video(Base):
    """视频数据模型"""
    
    __tablename__ = "videos"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    mime_type = Column(String, nullable=False)
    upload_time = Column(DateTime, default=datetime.utcnow)
    duration = Column(Integer, nullable=True)  # 视频时长（秒）
    thumbnail_path = Column(String, nullable=True)  # 缩略图路径
    is_active = Column(Boolean, default=True)
    
    def __repr__(self):
        return f"<Video(id={self.id}, title={self.title}, filename={self.filename})>"
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "filename": self.filename,
            "original_filename": self.original_filename,
            "file_size": self.file_size,
            "mime_type": self.mime_type,
            "upload_time": self.upload_time.isoformat() if self.upload_time else None,
            "duration": self.duration,
            "thumbnail_path": self.thumbnail_path,
            "is_active": self.is_active
        }