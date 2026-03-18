import os
import uuid
from typing import Tuple
from fastapi import UploadFile, HTTPException
from ..core.config import settings


def validate_video_file(file: UploadFile) -> Tuple[bool, str]:
    """
    验证视频文件
    
    Args:
        file: 上传的文件对象
        
    Returns:
        Tuple[bool, str]: (是否有效, 错误信息或MIME类型)
    """
    try:
        # 检查文件扩展名
        filename = file.filename.lower()
        allowed_extensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv']
        
        # 检查文件扩展名
        if not any(filename.endswith(ext) for ext in allowed_extensions):
            return False, f"不支持的文件类型。支持的格式: {', '.join(allowed_extensions)}"
        
        # 检查文件大小
        file_size = get_file_size(file)
        if file_size > settings.max_upload_size:
            max_size_mb = settings.max_upload_size // (1024 * 1024)
            return False, f"文件太大，最大支持 {max_size_mb}MB"
        
        # 简单检查文件内容（前几个字节）
        content = file.file.read(12)
        file.file.seek(0)  # 重置文件指针
        
        # 检查是否是视频文件（基于文件头）
        # MP4文件头: 'ftyp' (66 74 79 70)
        # WebM文件头: 'matroska' (1A 45 DF A3)
        if content.startswith(b'ftyp') or b'matroska' in content:
            return True, "video/mp4" if content.startswith(b'ftyp') else "video/webm"
        elif filename.endswith('.mov') or filename.endswith('.avi'):
            return True, "video/quicktime" if filename.endswith('.mov') else "video/x-msvideo"
        
        return True, "video/mp4"  # 默认返回
    except Exception as e:
        return False, f"文件验证失败: {str(e)}"


def generate_unique_filename(original_filename: str) -> str:
    """
    生成唯一文件名
    
    Args:
        original_filename: 原始文件名
        
    Returns:
        str: 唯一的文件名
    """
    ext = os.path.splitext(original_filename)[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    return unique_name


def get_file_size(file: UploadFile) -> int:
    """
    获取文件大小
    
    Args:
        file: 上传的文件对象
        
    Returns:
        int: 文件大小（字节）
    """
    # 保存当前位置
    current_position = file.file.tell()
    
    # 移动到文件末尾
    file.file.seek(0, 2)  # 0表示偏移量，2表示从文件末尾
    file_size = file.file.tell()
    
    # 重置位置
    file.file.seek(current_position)
    
    return file_size


def save_upload_file(file: UploadFile, unique_filename: str) -> str:
    """
    保存上传的文件
    
    Args:
        file: 上传的文件对象
        unique_filename: 唯一的文件名
        
    Returns:
        str: 保存的文件路径
    """
    file_path = os.path.join(settings.upload_dir, unique_filename)
    
    # 确保目录存在
    os.makedirs(os.path.dirname(file_path), exist_ok=True)
    
    # 写入文件
    with open(file_path, "wb") as buffer:
        # 分块写入，避免内存占用过大
        while chunk := file.file.read(8192):  # 8KB chunks
            buffer.write(chunk)
    
    return file_path


def get_video_url(filename: str) -> str:
    """
    获取视频URL
    
    Args:
        filename: 文件名
        
    Returns:
        str: 视频URL
    """
    return f"/api/videos/stream/{filename}"


def get_thumbnail_url(filename: str) -> str:
    """
    获取缩略图URL
    
    Args:
        filename: 文件名
        
    Returns:
        str: 缩略图URL
    """
    return f"/api/videos/thumbnail/{filename}"