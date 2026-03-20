import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime

from ..core.database import Base


class User(Base):
    """用户数据模型"""
    
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    is_admin = Column(Boolean, default=True)  # 默认所有注册用户都是管理员
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    
    def __repr__(self):
        return f"<User(id={self.id}, username={self.username})>"
    
    def to_dict(self):
        """转换为字典格式（不包含密码）"""
        return {
            "id": self.id,
            "username": self.username,
            "is_admin": self.is_admin,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "is_active": self.is_active,
        }
