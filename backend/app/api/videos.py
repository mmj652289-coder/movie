import os
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, Request
from fastapi.responses import FileResponse, StreamingResponse, Response
from sqlalchemy.orm import Session
from sqlalchemy import desc, func

from ..core.database import get_db
from ..core.config import settings
from ..models.video import Video
from ..schemas.video import (
    VideoCreate, VideoUpdate, VideoResponse, 
    VideoListResponse, UploadResponse
)
from ..services.video_service import (
    create_video, get_videos, get_video_by_id,
    update_video, delete_video, upload_video_file
)
from ..utils.file_utils import (
    validate_video_file, generate_unique_filename,
    get_file_size, save_upload_file, get_video_url, get_thumbnail_url
)

router = APIRouter()


@router.get("/", response_model=VideoListResponse)
async def list_videos(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(10, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db)
):
    """
    获取视频列表
    
    Args:
        page: 页码
        page_size: 每页数量
        db: 数据库会话
        
    Returns:
        VideoListResponse: 视频列表响应
    """
    try:
        videos, total = get_videos(db, page, page_size)
        
        # 转换为响应格式
        video_responses = []
        for video in videos:
            video_dict = video.to_dict()
            video_response = VideoResponse(**video_dict)
            video_response.video_url = get_video_url(video.filename)
            if video.thumbnail_path:
                video_response.thumbnail_url = get_thumbnail_url(video.thumbnail_path)
            video_responses.append(video_response)
        
        total_pages = (total + page_size - 1) // page_size
        
        return VideoListResponse(
            videos=video_responses,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取视频列表失败: {str(e)}")


@router.get("/{video_id}", response_model=VideoResponse)
async def get_video(
    video_id: str,
    db: Session = Depends(get_db)
):
    """
    获取单个视频信息
    
    Args:
        video_id: 视频ID
        db: 数据库会话
        
    Returns:
        VideoResponse: 视频响应
    """
    video = get_video_by_id(db, video_id)
    if not video:
        raise HTTPException(status_code=404, detail="视频未找到")
    
    video_dict = video.to_dict()
    video_response = VideoResponse(**video_dict)
    video_response.video_url = get_video_url(video.filename)
    if video.thumbnail_path:
        video_response.thumbnail_url = get_thumbnail_url(video.thumbnail_path)
    
    return video_response


@router.post("/upload", response_model=UploadResponse)
async def upload_video(
    title: str = Form(..., description="视频标题"),
    description: Optional[str] = Form(None, description="视频描述"),
    file: UploadFile = File(..., description="视频文件"),
    db: Session = Depends(get_db)
):
    """
    上传视频文件
    
    Args:
        title: 视频标题
        description: 视频描述
        file: 视频文件
        db: 数据库会话
        
    Returns:
        UploadResponse: 上传响应
    """
    try:
        # 验证文件
        is_valid, mime_type_or_error = validate_video_file(file)
        if not is_valid:
            return UploadResponse(
                success=False,
                message=f"文件验证失败: {mime_type_or_error}"
            )
        
        # 获取文件大小
        file_size = get_file_size(file)
        if file_size > settings.max_upload_size:
            return UploadResponse(
                success=False,
                message=f"文件大小超过限制: {file_size}字节 > {settings.max_upload_size}字节"
            )
        
        # 生成唯一文件名
        unique_filename = generate_unique_filename(file.filename)
        
        # 保存文件
        file_path = save_upload_file(file, unique_filename)
        
        # 创建视频记录
        video_data = VideoCreate(title=title, description=description)
        video = create_video(
            db=db,
            video_data=video_data,
            filename=unique_filename,
            original_filename=file.filename,
            file_size=file_size,
            mime_type=mime_type_or_error
        )
        
        # 构建响应
        video_dict = video.to_dict()
        video_response = VideoResponse(**video_dict)
        video_response.video_url = get_video_url(video.filename)
        
        return UploadResponse(
            success=True,
            message="视频上传成功",
            video=video_response
        )
    except Exception as e:
        return UploadResponse(
            success=False,
            message=f"上传失败: {str(e)}"
        )


@router.put("/{video_id}", response_model=VideoResponse)
async def update_video_info(
    video_id: str,
    video_update: VideoUpdate,
    db: Session = Depends(get_db)
):
    """
    更新视频信息
    
    Args:
        video_id: 视频ID
        video_update: 视频更新数据
        db: 数据库会话
        
    Returns:
        VideoResponse: 更新后的视频响应
    """
    video = update_video(db, video_id, video_update)
    if not video:
        raise HTTPException(status_code=404, detail="视频未找到")
    
    video_dict = video.to_dict()
    video_response = VideoResponse(**video_dict)
    video_response.video_url = get_video_url(video.filename)
    if video.thumbnail_path:
        video_response.thumbnail_url = get_thumbnail_url(video.thumbnail_path)
    
    return video_response


@router.delete("/{video_id}")
async def remove_video(
    video_id: str,
    db: Session = Depends(get_db)
):
    """
    删除视频
    
    Args:
        video_id: 视频ID
        db: 数据库会话
        
    Returns:
        dict: 删除结果
    """
    try:
        success = delete_video(db, video_id)
        if not success:
            raise HTTPException(status_code=404, detail="视频未找到")
        
        return {
            "success": True,
            "message": "视频删除成功"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除视频失败: {str(e)}")


@router.get("/stream/{filename}")
@router.head("/stream/{filename}")
async def stream_video(filename: str, request: Request):
    """
    流式传输视频文件，支持 Range 分段请求和 HEAD 探测
    """
    file_path = os.path.join(settings.upload_dir, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="视频文件未找到")

    file_size = os.path.getsize(file_path)

    # 根据 MIME type 判断 media_type
    mime_map = {
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".mov": "video/quicktime",
        ".avi": "video/x-msvideo",
        ".mkv": "video/x-matroska",
    }
    ext = os.path.splitext(filename)[1].lower()
    media_type = mime_map.get(ext, "video/mp4")

    # 处理 Range 请求（分段加载，视频 seek 必需）
    range_header = request.headers.get("range")
    if range_header:
        # 解析 Range: bytes=start-end
        range_match = __import__("re").search(r"bytes=(\d+)-(\d*)", range_header)
        if not range_match:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})

        start = int(range_match.group(1))
        end = int(range_match.group(2)) if range_match.group(2) else file_size - 1

        if start >= file_size or end >= file_size:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})

        chunk_size = end - start + 1

        def iter_range():
            with open(file_path, "rb") as f:
                f.seek(start)
                remaining = chunk_size
                while remaining > 0:
                    block_size = min(65536, remaining)
                    data = f.read(block_size)
                    if not data:
                        break
                    remaining -= len(data)
                    yield data

        return StreamingResponse(
            iter_range(),
            status_code=206,
            media_type=media_type,
            headers={
                "Content-Range": f"bytes {start}-{end}/{file_size}",
                "Accept-Ranges": "bytes",
                "Content-Length": str(chunk_size),
                "Cache-Control": "public, max-age=86400",
            },
        )

    # HEAD 请求只返回头信息，不返回 body
    if request.method == "HEAD":
        return Response(
            status_code=200,
            media_type=media_type,
            headers={
                "Content-Length": str(file_size),
                "Accept-Ranges": "bytes",
                "Cache-Control": "public, max-age=86400",
            },
        )

    # 完整文件流
    def iterfile():
        with open(file_path, "rb") as f:
            while True:
                chunk = f.read(65536)
                if not chunk:
                    break
                yield chunk

    return StreamingResponse(
        iterfile(),
        media_type=media_type,
        headers={
            "Accept-Ranges": "bytes",
            "Content-Length": str(file_size),
            "Cache-Control": "public, max-age=86400",
        },
    )


@router.get("/thumbnail/{filename}")
async def get_thumbnail(filename: str):
    """
    获取视频缩略图
    
    Args:
        filename: 文件名
        
    Returns:
        FileResponse: 缩略图文件响应
    """
    file_path = os.path.join(settings.thumbnail_dir, filename)
    
    if not os.path.exists(file_path):
        # 返回默认缩略图
        default_thumbnail = os.path.join(
            os.path.dirname(os.path.dirname(__file__)),
            "static",
            "default-thumbnail.png"
        )
        if os.path.exists(default_thumbnail):
            file_path = default_thumbnail
        else:
            raise HTTPException(status_code=404, detail="缩略图未找到")
    
    return FileResponse(
        file_path,
        media_type="image/png",
        filename=filename
    )