import React, { useState, useEffect } from "react"
import { 
  RefreshCw, 
  Filter, 
  Search, 
  CheckCircle, 
  XCircle, 
  Eye, 
  EyeOff,
  Edit,
  Trash2,
  Upload,
  FileVideo,
  BarChart,
  Database,
  AlertCircle,
  PlayCircle,
  Download,
  Clock,
  FileText,
  Settings,
  Link2,
  Check
} from "lucide-react"
import { cn, formatFileSize, formatDate, formatDuration } from "@/lib/utils"
import { Video, UploadResponse } from "@/types/video"
import videoService from "@/services/videoService"

interface VideoAdminProps {
  className?: string
}

const VideoAdmin: React.FC<VideoAdminProps> = ({ className }) => {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  })
  
  // 筛选和搜索状态
  const [searchTerm, setSearchTerm] = useState("")
  const [filterActive, setFilterActive] = useState<boolean | null>(null)
  const [filterSize, setFilterSize] = useState<string>("all")
  
  // 操作状态
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null)
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [editVideoId, setEditVideoId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  
  // 上传表单状态
  const [uploadTitle, setUploadTitle] = useState("")
  const [uploadDescription, setUploadDescription] = useState("")
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  // 统计数据
  const [stats, setStats] = useState({
    totalVideos: 0,
    activeVideos: 0,
    totalSize: 0,
    averageSize: 0,
    recentUploads: 0,
  })

  // 获取视频列表
  const fetchVideos = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await videoService.getVideos(pagination.page, pagination.pageSize)
      
      // 应用筛选和搜索
      let filteredVideos = response.videos
      
      // 搜索筛选
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase()
        filteredVideos = filteredVideos.filter(video => 
          video.title.toLowerCase().includes(term) ||
          video.description?.toLowerCase().includes(term) ||
          video.original_filename.toLowerCase().includes(term)
        )
      }
      
      // 状态筛选
      if (filterActive !== null) {
        filteredVideos = filteredVideos.filter(video => video.is_active === filterActive)
      }
      
      // 文件大小筛选
      if (filterSize !== "all") {
        const sizeMap: Record<string, (size: number) => boolean> = {
          "small": (size) => size < 10 * 1024 * 1024, // < 10MB
          "medium": (size) => size >= 10 * 1024 * 1024 && size < 100 * 1024 * 1024, // 10-100MB
          "large": (size) => size >= 100 * 1024 * 1024, // >= 100MB
        }
        filteredVideos = filteredVideos.filter(video => sizeMap[filterSize](video.file_size))
      }
      
      setVideos(filteredVideos)
      
      // 更新统计信息
      updateStats(filteredVideos)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "获取视频列表失败")
      console.error("Failed to fetch videos:", err)
    } finally {
      setLoading(false)
    }
  }

  // 更新统计信息
  const updateStats = (videoList: Video[]) => {
    const totalVideos = videoList.length
    const activeVideos = videoList.filter(v => v.is_active).length
    const totalSize = videoList.reduce((sum, v) => sum + v.file_size, 0)
    const averageSize = totalVideos > 0 ? Math.round(totalSize / totalVideos) : 0
    
    // 最近24小时上传的视频
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const recentUploads = videoList.filter(v => 
      new Date(v.upload_time) > oneDayAgo
    ).length

    setStats({
      totalVideos,
      activeVideos,
      totalSize,
      averageSize,
      recentUploads,
    })
  }

  // 处理视频上传
  const handleUpload = async () => {
    if (!uploadFile || !uploadTitle.trim()) {
      setError("请填写标题并选择文件")
      return
    }

    setUploading(true)
    setError(null)
    setUploadResult(null)

    try {
      const result = await videoService.uploadVideo(
        uploadFile,
        uploadTitle,
        uploadDescription,
        (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1))
          setUploadProgress(percent)
        }
      )

      setUploadResult(result)
      
      if (result.success) {
        // 重置表单
        setUploadTitle("")
        setUploadDescription("")
        setUploadFile(null)
        setUploadProgress(0)
        setShowUploadForm(false)
        
        // 重新加载视频列表
        setTimeout(() => fetchVideos(), 1000)
      } else {
        setError(result.message || "上传失败")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传过程中发生错误")
    } finally {
      setUploading(false)
    }
  }

  // 处理删除视频
  const handleDelete = async (videoId: string) => {
    if (!window.confirm("确定要删除这个视频吗？此操作不可恢复，视频文件也将被删除。")) {
      return
    }

    setDeletingId(videoId)
    try {
      await videoService.deleteVideo(videoId)
      setVideos(videos.filter(video => video.id !== videoId))
      updateStats(videos.filter(video => video.id !== videoId))
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除视频失败")
      console.error("Failed to delete video:", err)
    } finally {
      setDeletingId(null)
    }
  }

  // 切换视频状态（激活/禁用）
  const handleToggleStatus = async (videoId: string, currentStatus: boolean) => {
    setTogglingId(videoId)
    try {
      // 注意：这里需要一个更新状态的API，暂时使用重新获取列表来刷新
      // 在实际应用中，应该调用一个专门的API来更新is_active字段
      setTimeout(() => {
        const updatedVideos = videos.map(video => 
          video.id === videoId ? { ...video, is_active: !currentStatus } : video
        )
        setVideos(updatedVideos)
        updateStats(updatedVideos)
        setTogglingId(null)
      }, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新状态失败")
      console.error("Failed to toggle status:", err)
      setTogglingId(null)
    }
  }

  // 处理下载视频
  const handleDownload = (video: Video) => {
    const url = video.video_url || videoService.getVideoStreamUrl(video.filename)
    const link = document.createElement("a")
    link.href = url
    link.download = video.original_filename || video.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // 处理预览视频
  const handlePreview = (video: Video) => {
    const url = video.video_url || videoService.getVideoStreamUrl(video.filename)
    window.open(url, "_blank")
  }

  // 复制视频链接
  const handleCopyUrl = async (video: Video) => {
    const url = window.location.origin + (video.video_url || videoService.getVideoStreamUrl(video.filename))
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(video.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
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

  // 处理文件选择
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // 验证文件类型
      const validTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska']
      if (!validTypes.includes(file.type)) {
        setError(`不支持的文件类型: ${file.type}。支持的格式: MP4, WebM, MOV, AVI, MKV`)
        return
      }
      
      // 验证文件大小（最大100MB）
      const maxSize = 100 * 1024 * 1024 // 100MB
      if (file.size > maxSize) {
        setError(`文件大小超过限制: ${formatFileSize(file.size)} > ${formatFileSize(maxSize)}`)
        return
      }
      
      setUploadFile(file)
      setError(null)
      
      // 自动设置标题
      if (!uploadTitle.trim()) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "")
        setUploadTitle(nameWithoutExt)
      }
    }
  }

  // 初始化加载
  useEffect(() => {
    fetchVideos()
  }, [pagination.page, filterActive, filterSize])

  // 应用搜索的防抖
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVideos()
    }, 500)
    
    return () => clearTimeout(timer)
  }, [searchTerm])

  if (loading && !videos.length) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">正在加载视频管理数据...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            视频管理系统
          </h1>
          <p className="text-muted-foreground mt-1">
            管理所有上传的视频，查看状态，处理上传结果
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchVideos()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            刷新
          </button>
          
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Upload className="h-4 w-4" />
            上传视频
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">总视频数</p>
              <p className="text-2xl font-bold mt-1">{stats.totalVideos}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-full">
              <FileVideo className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">活跃视频</p>
              <p className="text-2xl font-bold mt-1">{stats.activeVideos}</p>
            </div>
            <div className="p-3 bg-green-500/10 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">总存储</p>
              <p className="text-2xl font-bold mt-1">{formatFileSize(stats.totalSize)}</p>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-full">
              <Database className="h-6 w-6 text-blue-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">平均大小</p>
              <p className="text-2xl font-bold mt-1">{formatFileSize(stats.averageSize)}</p>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-full">
              <BarChart className="h-6 w-6 text-amber-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">今日上传</p>
              <p className="text-2xl font-bold mt-1">{stats.recentUploads}</p>
            </div>
            <div className="p-3 bg-purple-500/10 rounded-full">
              <Clock className="h-6 w-6 text-purple-500" />
            </div>
          </div>
        </div>
      </div>

      {/* 上传表单 */}
      {showUploadForm && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              上传新视频
            </h3>
            <button
              onClick={() => setShowUploadForm(false)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <XCircle className="h-5 w-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">视频标题 *</label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="输入视频标题"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">视频描述</label>
              <input
                type="text"
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="输入视频描述（可选）"
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">选择视频文件 *</label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                {uploadFile ? (
                  <div className="space-y-2">
                    <FileText className="h-12 w-12 text-primary mx-auto" />
                    <p className="font-medium">{uploadFile.name}</p>
                    <p className="text-sm text-muted-foreground">{formatFileSize(uploadFile.size)}</p>
                    <button
                      onClick={() => setUploadFile(null)}
                      className="text-sm text-destructive hover:underline"
                    >
                      重新选择
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-2">点击或拖拽文件到这里上传</p>
                    <p className="text-xs text-muted-foreground mb-4">
                      支持 MP4, WebM, MOV, AVI, MKV 格式，最大100MB
                    </p>
                    <label className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg cursor-pointer hover:bg-primary/90 transition-colors">
                      选择文件
                      <input
                        type="file"
                        accept=".mp4,.webm,.mov,.avi,.mkv,video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* 上传进度 */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>上传中...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* 上传结果 */}
          {uploadResult && (
            <div className={cn(
              "rounded-lg p-4 border",
              uploadResult.success 
                ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                : "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
            )}>
              <div className="flex items-center gap-3">
                {uploadResult.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                )}
                <div>
                  <p className={cn(
                    "font-medium",
                    uploadResult.success ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"
                  )}>
                    {uploadResult.success ? "上传成功！" : "上传失败"}
                  </p>
                  <p className={cn(
                    "text-sm",
                    uploadResult.success ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    {uploadResult.message}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between pt-4">
            <div className="text-sm text-muted-foreground">
              * 必填字段
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowUploadForm(false)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors"
                disabled={uploading}
              >
                取消
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading || !uploadFile || !uploadTitle.trim()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? "上传中..." : "开始上传"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            <div>
              <p className="font-medium text-red-800 dark:text-red-200">错误</p>
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* 筛选和搜索工具栏 */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索视频标题、描述或文件名..."
              className="w-full md:w-64 pl-10 pr-4 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">状态:</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterActive(null)}
              className={cn(
                "px-3 py-1.5 text-sm rounded-lg transition-colors",
                filterActive === null
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary hover:bg-secondary/80"
              )}
            >
              全部
            </button>
            <button
              onClick={() => setFilterActive(true)}
              className={cn(
                "px-3 py-1.5 text-sm rounded-lg transition-colors",
                filterActive === true
                  ? "bg-green-500 text-white"
                  : "bg-secondary hover:bg-secondary/80"
              )}
            >
              活跃
            </button>
            <button
              onClick={() => setFilterActive(false)}
              className={cn(
                "px-3 py-1.5 text-sm rounded-lg transition-colors",
                filterActive === false
                  ? "bg-red-500 text-white"
                  : "bg-secondary hover:bg-secondary/80"
              )}
            >
              禁用
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">大小:</span>
            <select
              value={filterSize}
              onChange={(e) => setFilterSize(e.target.value)}
              className="px-3 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">全部大小</option>
              <option value="small">小于 10MB</option>
              <option value="medium">10MB - 100MB</option>
              <option value="large">大于 100MB</option>
            </select>
          </div>
        </div>
      </div>

      {/* 视频列表表格 */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="text-left p-4 font-semibold">视频信息</th>
                <th className="text-left p-4 font-semibold">文件详情</th>
                <th className="text-left p-4 font-semibold">状态</th>
                <th className="text-left p-4 font-semibold">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {videos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center">
                    <div className="space-y-3">
                      <FileVideo className="h-12 w-12 text-muted-foreground mx-auto" />
                      <p className="text-lg font-medium">暂无视频</p>
                      <p className="text-muted-foreground">
                        {searchTerm || filterActive !== null || filterSize !== "all"
                          ? "没有找到符合条件的视频"
                          : "上传第一个视频开始管理吧！"}
                      </p>
                      {!searchTerm && filterActive === null && filterSize === "all" && (
                        <button
                          onClick={() => setShowUploadForm(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                          <Upload className="h-4 w-4" />
                          上传视频
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                videos.map((video) => (
                  <tr key={video.id} className="hover:bg-secondary/50 transition-colors">
                    <td className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-10 bg-primary/10 rounded flex items-center justify-center flex-shrink-0">
                            <FileVideo className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold truncate" title={video.title}>
                              {video.title}
                            </h4>
                            {video.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1" title={video.description}>
                                {video.description}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              ID: {video.id}
                            </p>
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div className="space-y-2">
                        <div className="text-sm">
                          <span className="text-muted-foreground">文件名: </span>
                          <span title={video.original_filename} className="truncate block">
                            {video.original_filename}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">大小: </span>
                          <span>{formatFileSize(video.file_size)}</span>
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">格式: </span>
                          <span>{video.mime_type}</span>
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">上传时间: </span>
                          <span>{formatDate(video.upload_time)}</span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          video.is_active ? "bg-green-500" : "bg-red-500"
                        )} />
                        <span className={cn(
                          "text-sm font-medium",
                          video.is_active ? "text-green-600" : "text-red-600"
                        )}>
                          {video.is_active ? "活跃" : "禁用"}
                        </span>
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePreview(video)}
                          className="p-2 hover:bg-primary/10 rounded transition-colors"
                          title="预览"
                        >
                          <PlayCircle className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDownload(video)}
                          className="p-2 hover:bg-primary/10 rounded transition-colors"
                          title="下载"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => handleCopyUrl(video)}
                          className="p-2 hover:bg-primary/10 rounded transition-colors"
                          title={copiedId === video.id ? "已复制" : "复制链接"}
                        >
                          {copiedId === video.id ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Link2 className="h-4 w-4" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => handleToggleStatus(video.id, video.is_active)}
                          disabled={togglingId === video.id}
                          className="p-2 hover:bg-primary/10 rounded transition-colors disabled:opacity-50"
                          title={video.is_active ? "禁用视频" : "激活视频"}
                        >
                          {togglingId === video.id ? (
                            <div className="h-4 w-4 border-t-2 border-b-2 border-primary rounded-full animate-spin" />
                          ) : video.is_active ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => handleDelete(video.id)}
                          disabled={deletingId === video.id}
                          className="p-2 hover:bg-destructive/10 rounded transition-colors disabled:opacity-50"
                          title="删除"
                        >
                          {deletingId === video.id ? (
                            <div className="h-4 w-4 border-t-2 border-b-2 border-destructive rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4 text-destructive" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* 分页 */}
        {pagination.totalPages > 1 && (
          <div className="border-t border-border p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                显示 {videos.length} 个视频中的第 {((pagination.page - 1) * pagination.pageSize) + 1}-
                {Math.min(pagination.page * pagination.pageSize, pagination.total)} 个
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-secondary transition-colors disabled:opacity-50"
                >
                  上一页
                </button>
                
                <div className="flex items-center gap-1">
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
                        onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                        className={cn(
                          "w-9 h-9 rounded-lg transition-colors",
                          pageNum === pagination.page
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-secondary"
                        )}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-secondary transition-colors disabled:opacity-50"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default VideoAdmin