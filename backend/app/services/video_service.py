from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc, func

from ..models.video import Video
from ..schemas.video import VideoCreate, VideoUpdate


def create_video(
    db: Session,
    video_data: VideoCreate,
    filename: str,
    original_filename: str,
    file_size: int,
    mime_type: str,
    duration: Optional[int] = None,
    thumbnail_path: Optional[str] = None
) -> Video:
    """
    创建视频记录
    
    Args:
        db: 数据库会话
        video_data: 视频创建数据
        filename: 文件名
        original_filename: 原始文件名
        file_size: 文件大小
        mime_type: MIME类型
        duration: 视频时长（可选）
        thumbnail_path: 缩略图路径（可选）
        
    Returns:
        Video: 创建的视频对象
    """
    db_video = Video(
        title=video_data.title,
        description=video_data.description,
        filename=filename,
        original_filename=original_filename,
        file_size=file_size,
        mime_type=mime_type,
        duration=duration,
        thumbnail_path=thumbnail_path
    )
    
    db.add(db_video)
    db.commit()
    db.refresh(db_video)
    
    return db_video


def get_videos(db: Session, page: int = 1, page_size: int = 10) -> Tuple[List[Video], int]:
    """
    获取视频列表
    
    Args:
        db: 数据库会话
        page: 页码
        page_size: 每页数量
        
    Returns:
        Tuple[List[Video], int]: (视频列表, 总数量)
    """
    # 计算偏移量
    offset = (page - 1) * page_size
    
    # 查询总数量
    total = db.query(func.count(Video.id)).filter(Video.is_active == True).scalar()
    
    # 查询视频列表
    videos = db.query(Video).filter(Video.is_active == True).order_by(
        desc(Video.upload_time)
    ).offset(offset).limit(page_size).all()
    
    return videos, total


def get_video_by_id(db: Session, video_id: str) -> Optional[Video]:
    """
    通过ID获取视频
    
    Args:
        db: 数据库会话
        video_id: 视频ID
        
    Returns:
        Optional[Video]: 视频对象或None
    """
    return db.query(Video).filter(
        Video.id == video_id,
        Video.is_active == True
    ).first()


def update_video(
    db: Session,
    video_id: str,
    video_update: VideoUpdate
) -> Optional[Video]:
    """
    更新视频信息
    
    Args:
        db: 数据库会话
        video_id: 视频ID
        video_update: 视频更新数据
        
    Returns:
        Optional[Video]: 更新后的视频对象或None
    """
    db_video = get_video_by_id(db, video_id)
    if not db_video:
        return None
    
    # 只更新提供的字段
    update_data = video_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(db_video, field, value)
    
    db.commit()
    db.refresh(db_video)
    
    return db_video


def delete_video(db: Session, video_id: str) -> bool:
    """
    软删除视频（标记为不活跃）
    
    Args:
        db: 数据库会话
        video_id: 视频ID
        
    Returns:
        bool: 是否删除成功
    """
    db_video = get_video_by_id(db, video_id)
    if not db_video:
        return False
    
    db_video.is_active = False
    db.commit()
    
    return True


def upload_video_file(
    db: Session,
    title: str,
    description: Optional[str],
    filename: str,
    original_filename: str,
    file_size: int,
    mime_type: str
) -> Video:
    """
    上传视频文件并创建记录
    
    Args:
        db: 数据库会话
        title: 视频标题
        description: 视频描述
        filename: 文件名
        original_filename: 原始文件名
        file_size: 文件大小
        mime_type: MIME类型
        
    Returns:
        Video: 创建的视频对象
    """
    video_data = VideoCreate(title=title, description=description)
    
    return create_video(
        db=db,
        video_data=video_data,
        filename=filename,
        original_filename=original_filename,
        file_size=file_size,
        mime_type=mime_type
    )