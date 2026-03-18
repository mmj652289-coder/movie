import React, { useState, useCallback } from "react"
import { Upload, X, CheckCircle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { UploadResponse, UploadStatus } from "@/types/video"
import videoService from "@/services/videoService"

interface VideoUploadProps {
  onUploadComplete?: (response: UploadResponse) => void
  className?: string
}

const VideoUpload: React.FC<VideoUploadProps> = ({ onUploadComplete, className }) => {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    isUploading: false,
    progress: { loaded: 0, total: 0, percentage: 0 },
    error: null,
    success: false,
  })

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      const file = files[0]
      if (file.type.startsWith("video/")) {
        setSelectedFile(file)
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, ""))
        }
      } else {
        setUploadStatus(prev => ({
          ...prev,
          error: "请选择视频文件（支持MP4、WebM等格式）"
        }))
      }
    }
  }, [title])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type.startsWith("video/")) {
        setSelectedFile(file)
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, ""))
        }
      } else {
        setUploadStatus(prev => ({
          ...prev,
          error: "请选择视频文件（支持MP4、WebM等格式）"
        }))
      }
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) {
      setUploadStatus(prev => ({
        ...prev,
        error: "请选择视频文件并填写标题"
      }))
      return
    }

    setUploadStatus({
      isUploading: true,
      progress: { loaded: 0, total: selectedFile.size, percentage: 0 },
      error: null,
      success: false,
    })

    try {
      const response = await videoService.uploadVideo(
        selectedFile,
        title,
        description,
        (progressEvent) => {
          const loaded = progressEvent.loaded
          const total = progressEvent.total || selectedFile.size
          const percentage = total ? Math.round((loaded * 100) / total) : 0
          
          setUploadStatus(prev => ({
            ...prev,
            progress: { loaded, total, percentage }
          }))
        }
      )

      setUploadStatus({
        isUploading: false,
        progress: { loaded: selectedFile.size, total: selectedFile.size, percentage: 100 },
        error: null,
        success: true,
      })

      if (onUploadComplete) {
        onUploadComplete(response)
      }

      // 重置表单
      setTimeout(() => {
        setSelectedFile(null)
        setTitle("")
        setDescription("")
        setUploadStatus({
          isUploading: false,
          progress: { loaded: 0, total: 0, percentage: 0 },
          error: null,
          success: false,
        })
      }, 2000)
    } catch (error) {
      setUploadStatus({
        isUploading: false,
        progress: { loaded: 0, total: 0, percentage: 0 },
        error: error instanceof Error ? error.message : "上传失败",
        success: false,
      })
    }
  }

  const handleCancel = () => {
    setSelectedFile(null)
    setTitle("")
    setDescription("")
    setUploadStatus({
      isUploading: false,
      progress: { loaded: 0, total: 0, percentage: 0 },
      error: null,
      success: false,
    })
  }

  return (
    <div className={cn("w-full max-w-2xl mx-auto", className)}>
      <div className="space-y-6">
        {/* 上传区域标题 */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-gradient">上传视频</h2>
          <p className="text-muted-foreground">
            选择视频文件并填写信息，即可开始上传
          </p>
        </div>

        {/* 拖拽上传区域 */}
        <div
          className={cn(
            "relative border-2 border-dashed rounded-xl p-8 transition-all duration-300",
            dragActive 
              ? "border-primary bg-primary/5 neon-glow" 
              : "border-border hover:border-primary/50 hover:bg-primary/5",
            selectedFile ? "border-primary/50" : ""
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <Upload className="h-12 w-12 text-primary" />
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">
                {selectedFile ? selectedFile.name : "拖放视频文件到这里"}
              </p>
              <p className="text-sm text-muted-foreground">
                或点击选择文件（支持MP4、WebM、MOV格式）
              </p>
            </div>
            
            <label className="cursor-pointer">
              <input
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploadStatus.isUploading}
              />
              <div className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
                选择文件
              </div>
            </label>
          </div>
        </div>

        {/* 文件信息 */}
        {selectedFile && (
          <div className="glass-effect rounded-lg p-4 space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded">
                  <Upload className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedFile.type}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCancel}
                disabled={uploadStatus.isUploading}
                className="p-2 hover:bg-destructive/10 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-destructive" />
              </button>
            </div>

            {/* 上传进度 */}
            {uploadStatus.isUploading && (
              <div className="space-y-2">
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${uploadStatus.progress.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">上传中...</span>
                  <span className="font-medium">{uploadStatus.progress.percentage}%</span>
                </div>
              </div>
            )}

            {/* 上传成功 */}
            {uploadStatus.success && (
              <div className="flex items-center space-x-3 p-3 bg-primary/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-primary">上传成功！</p>
                  <p className="text-sm text-muted-foreground">
                    视频已成功上传到服务器
                  </p>
                </div>
              </div>
            )}

            {/* 错误提示 */}
            {uploadStatus.error && (
              <div className="flex items-center space-x-3 p-3 bg-destructive/10 rounded-lg">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <div>
                  <p className="font-medium text-destructive">上传失败</p>
                  <p className="text-sm">{uploadStatus.error}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 视频信息表单 */}
        {(selectedFile || uploadStatus.isUploading) && (
          <div className="glass-effect rounded-lg p-6 space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-medium mb-2">视频标题</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入视频标题"
                disabled={uploadStatus.isUploading}
                className="w-full px-4 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">视频描述（可选）</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="请输入视频描述..."
                disabled={uploadStatus.isUploading}
                rows={3}
                className="w-full px-4 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:opacity-50"
              />
            </div>

            {/* 操作按钮 */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={handleCancel}
                disabled={uploadStatus.isUploading}
                className="px-6 py-2 border border-border rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleUpload}
                disabled={uploadStatus.isUploading || !selectedFile || !title.trim()}
                className={cn(
                  "px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium transition-all",
                  uploadStatus.isUploading 
                    ? "opacity-50 cursor-not-allowed" 
                    : "hover:bg-primary/90 hover:scale-105"
                )}
              >
                {uploadStatus.isUploading ? "上传中..." : "开始上传"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default VideoUpload