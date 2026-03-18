import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from typing import Generator

from .config import settings

# 创建数据库引擎
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
)

# 创建会话工厂
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 声明基类
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    数据库会话依赖注入
    
    Yields:
        Session: SQLAlchemy数据库会话
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """初始化数据库"""
    # 确保上传目录存在
    os.makedirs(settings.upload_dir, exist_ok=True)
    os.makedirs(settings.thumbnail_dir, exist_ok=True)
    
    # 创建数据库表
    Base.metadata.create_all(bind=engine)
    print(f"Database initialized at: {settings.database_url}")
    print(f"Upload directory created at: {settings.upload_dir}")
    print(f"Thumbnail directory created at: {settings.thumbnail_dir}")