import React, { useState, useEffect } from "react"
import { Play, Clock, Download, Trash2, Eye, FileVideo, Link2, Check } from "lucide-react"
import { cn, formatFileSize, formatDate } from "@/lib/utils"
import { Video, VideoListResponse } from "@/types/video"
import videoService from "@/services/videoService"

interface VideoListProps {
  videos?: Video[]
  onVideoSelect?: (video: Video) => void
  onVideoDelete?: (videoId: string) => void
  showActions?: boolean
  className?: string
}

const VideoList: React.FC<VideoListProps> = ({
  videos: initialVideos,
  onVideoSelect,
  onVideoDelete,
  showActions = true,
  className,
}) => {
  const [videos, setVideos] = useState<Video[]>(initialVideos || [])
  const [loading, setLoading] = useState(!initialVideos)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 12,
    total: 0,
    totalPages: 0,
  })
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // 如果没有传入视频列表，则从API获取
  useEffect(() => {
    if (!initialVideos) {
      fetchVideos()
    }
  }, [initialVideos, pagination.page])

  const fetchVideos = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await videoService.getVideos(pagination.page, pagination.pageSize)
      setVideos(response.videos)
      setPagination({
        page: response.page,
        pageSize: response.page_size,
        total: response.total,
        totalPages: response.total_pages,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "获取视频列表失败")
      console.error("Failed to fetch videos:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (videoId: string) => {
    if (!window.confirm("确定要删除这个视频吗？此操作不可恢复。")) {
      return
    }

    setDeletingId(videoId)
    try {
      await videoService.deleteVideo(videoId)
      setVideos(videos.filter(video => video.id !== videoId))
      
      if (onVideoDelete) {
        onVideoDelete(videoId)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除视频失败")
      console.error("Failed to delete video:", err)
    } finally {
      setDeletingId(null)
    }
  }

  const handlePlay = (video: Video) => {
    if (onVideoSelect) {
      onVideoSelect(video)
    } else {
      // 默认行为：在新窗口打开视频
      window.open(video.video_url || videoService.getVideoStreamUrl(video.filename), "_blank")
    }
  }

  const handleDownload = (video: Video) => {
    const url = video.video_url || videoService.getVideoStreamUrl(video.filename)
    const link = document.createElement("a")
    link.href = url
    link.download = video.original_filename || video.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleCopyUrl = async (video: Video) => {
    const url = window.location.origin + (video.video_url || videoService.getVideoStreamUrl(video.filename))
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(video.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // fallback for older browsers
      const textarea = document.createElement("textarea")
      textarea.value = url
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      setCopiedId(video.id)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: newPage }))
    }
  }

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">正在加载视频...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
            <Eye className="h-8 w-8 text-destructive" />
          </div>
          <p className="text-lg font-medium">加载失败</p>
          <p className="text-muted-foreground">{error}</p>
          <button
            onClick={fetchVideos}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    )
  }

  if (videos.length === 0) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10">
            <FileVideo className="h-10 w-10 text-primary" />
          </div>
          <div>
            <p className="text-xl font-medium">暂无视频</p>
            <p className="text-muted-foreground">上传第一个视频开始你的视频库吧！</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* 视频网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {videos.map((video) => (
          <div
            key={video.id}
            className={cn(
              "group relative bg-card border border-border rounded-xl overflow-hidden transition-all duration-300",
              "hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10",
              "hover:-translate-y-1"
            )}
          >
            {/* 视频缩略图/播放按钮 */}
            <div 
              className="relative aspect-video bg-secondary overflow-hidden cursor-pointer"
              onClick={() => handlePlay(video)}
            >
              {video.thumbnail_url ? (
                <img
                  src={video.thumbnail_url}
                  alt={video.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary">
                  <FileVideo className="h-16 w-16 text-primary/50" />
                </div>
              )}
              
              {/* 播放覆盖层 */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                <div className="scale-0 group-hover:scale-100 transition-transform duration-300">
                  <div className="p-4 bg-primary/90 rounded-full backdrop-blur-sm">
                    <Play className="h-8 w-8 text-primary-foreground" fill="currentColor" />
                  </div>
                </div>
              </div>
              
              {/* 视频时长 */}
              {video.duration && (
                <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/80 rounded text-xs font-medium">
                  {formatFileSize(video.duration)}
                </div>
              )}
            </div>

            {/* 视频信息 */}
            <div className="p-4 space-y-3">
              <div>
                <h3 className="font-semibold line-clamp-1" title={video.title}>
                  {video.title}
                </h3>
                {video.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {video.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(video.upload_time)}</span>
                  </div>
                  <span>•</span>
                  <span>{formatFileSize(video.file_size)}</span>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            {showActions && (
              <div className="px-4 pb-4 pt-0">
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <button
                    onClick={() => handlePlay(video)}
                    className="flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-primary/10 transition-colors group/play"
                  >
                    <Play className="h-4 w-4 group-hover/play:text-primary" />
                    <span className="text-sm font-medium group-hover/play:text-primary">播放</span>
                  </button>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCopyUrl(video)}
                      className="p-2 hover:bg-primary/10 rounded-full transition-colors"
                      title={copiedId === video.id ? "已复制" : "复制链接"}
                    >
                      {copiedId === video.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Link2 className="h-4 w-4" />
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleDownload(video)}
                      className="p-2 hover:bg-primary/10 rounded-full transition-colors"
                      title="下载"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(video.id)}
                      disabled={deletingId === video.id}
                      className="p-2 hover:bg-destructive/10 rounded-full transition-colors disabled:opacity-50"
                      title="删除"
                    >
                      {deletingId === video.id ? (
                        <div className="h-4 w-4 border-t-2 border-b-2 border-destructive rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-destructive" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 分页 */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-4 pt-6">
          <button
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
            className={cn(
              "px-4 py-2 rounded-lg transition-colors",
              pagination.page === 1
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-primary/10"
            )}
          >
            上一页
          </button>
          
          <div className="flex items-center space-x-2">
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              let pageNum
              if (pagination.totalPages <= 5) {
                pageNum = i + 1
              } else if (pagination.page <= 3) {
                pageNum = i + 1
              } else if (pagination.page >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i
              } else {
                pageNum = pagination.page - 2 + i
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={cn(
                    "w-10 h-10 rounded-lg transition-colors",
                    pageNum === pagination.page
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-primary/10"
                  )}
                >
                  {pageNum}
                </button>
              )
            })}
          </div>
          
          <button
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className={cn(
              "px-4 py-2 rounded-lg transition-colors",
              pagination.page === pagination.totalPages
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-primary/10"
            )}
          >
            下一页
          </button>
        </div>
      )}

      {/* 统计信息 */}
      <div className="text-center text-sm text-muted-foreground pt-4">
        显示 {videos.length} 个视频中的第 {((pagination.page - 1) * pagination.pageSize) + 1}-{
          Math.min(pagination.page * pagination.pageSize, pagination.total)
        } 个 • 共 {pagination.total} 个视频
      </div>
    </div>
  )
}

export default VideoList