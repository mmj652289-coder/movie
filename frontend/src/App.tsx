import React, { useState } from "react"
import { Video, UploadResponse } from "./types/video"
import VideoUpload from "./components/video/VideoUpload"
import VideoList from "./components/video/VideoList"
import VideoPlayer from "./components/video/VideoPlayer"
import { Upload, Home, Video as VideoIcon, Settings } from "lucide-react"
import { cn } from "./lib/utils"

function App() {
  const [activeView, setActiveView] = useState<"home" | "upload" | "player">("home")
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null)
  const [uploadComplete, setUploadComplete] = useState(false)

  const handleVideoSelect = (video: Video) => {
    setSelectedVideo(video)
    setActiveView("player")
  }

  const handleUploadComplete = (response: UploadResponse) => {
    setUploadComplete(true)
    // 3秒后重置状态
    setTimeout(() => setUploadComplete(false), 3000)
  }

  const handleVideoDelete = (videoId: string) => {
    // 如果删除的是当前选中的视频，返回首页
    if (selectedVideo?.id === videoId) {
      setSelectedVideo(null)
      setActiveView("home")
    }
  }

  const renderContent = () => {
    switch (activeView) {
      case "upload":
        return (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold text-gradient">上传视频</h1>
              <p className="text-muted-foreground">
                上传你的视频文件，支持MP4、WebM、MOV等格式
              </p>
            </div>
            <VideoUpload onUploadComplete={handleUploadComplete} />
            <div className="text-center">
              <button
                onClick={() => setActiveView("home")}
                className="px-6 py-2 border border-border rounded-lg hover:bg-secondary transition-colors"
              >
                返回视频列表
              </button>
            </div>
          </div>
        )

      case "player":
        return selectedVideo ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setActiveView("home")}
                className="flex items-center space-x-2 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors"
              >
                <Home className="h-4 w-4" />
                <span>返回列表</span>
              </button>
              <h1 className="text-2xl font-bold">正在播放：{selectedVideo.title}</h1>
              <div className="w-24"></div> {/* 占位符 */}
            </div>
            <VideoPlayer
              video={selectedVideo}
              onClose={() => setActiveView("home")}
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">未选择视频</p>
            <button
              onClick={() => setActiveView("home")}
              className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              返回视频列表
            </button>
          </div>
        )

      default: // home
        return (
          <div className="space-y-8">
            {/* 顶部标题和上传按钮 */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <h1 className="text-3xl font-bold text-gradient">视频托管服务</h1>
                <p className="text-muted-foreground mt-2">
                  永久免费的视频存储与播放平台
                </p>
              </div>
              <button
                onClick={() => setActiveView("upload")}
                className="flex items-center space-x-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 hover:scale-105 transition-all duration-300 neon-glow"
              >
                <Upload className="h-5 w-5" />
                <span>上传视频</span>
              </button>
            </div>

            {/* 上传成功提示 */}
            {uploadComplete && (
              <div className="glass-effect rounded-lg p-4 border-l-4 border-primary">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <VideoIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">视频上传成功！</p>
                    <p className="text-sm text-muted-foreground">
                      视频已成功上传到服务器，现在可以在列表中查看
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 视频列表 */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">视频库</h2>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <VideoIcon className="h-4 w-4" />
                  <span>所有视频</span>
                </div>
              </div>
              <VideoList
                onVideoSelect={handleVideoSelect}
                onVideoDelete={handleVideoDelete}
              />
            </div>

            {/* 功能说明 */}
            <div className="glass-effect rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">功能介绍</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="p-3 bg-primary/10 rounded-lg inline-block">
                    <Upload className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="font-medium">简单上传</h4>
                  <p className="text-sm text-muted-foreground">
                    支持拖拽上传和文件选择，上传进度实时显示
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="p-3 bg-primary/10 rounded-lg inline-block">
                    <VideoIcon className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="font-medium">在线播放</h4>
                  <p className="text-sm text-muted-foreground">
                    支持多种视频格式在线播放，提供完整的播放控制
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="p-3 bg-primary/10 rounded-lg inline-block">
                    <Settings className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="font-medium">永久免费</h4>
                  <p className="text-sm text-muted-foreground">
                    基于去中心化存储技术，确保视频长期安全保存
                  </p>
                </div>
              </div>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-primary to-cyan-400 rounded-lg">
              <VideoIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary via-cyan-400 to-blue-500">
                VideoHost
              </h1>
              <p className="text-xs text-muted-foreground">永久免费视频托管</p>
            </div>
          </div>

          <nav className="flex items-center space-x-6">
            <button
              onClick={() => setActiveView("home")}
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors",
                activeView === "home"
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-secondary"
              )}
            >
              <Home className="h-4 w-4" />
              <span>首页</span>
            </button>
            <button
              onClick={() => setActiveView("upload")}
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors",
                activeView === "upload"
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-secondary"
              )}
            >
              <Upload className="h-4 w-4" />
              <span>上传</span>
            </button>
          </nav>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>

      {/* 底部信息栏 */}
      <footer className="border-t border-border mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                <VideoIcon className="h-5 w-5 text-primary" />
                <span className="font-bold">VideoHost</span>
              </div>
              <p className="text-sm text-muted-foreground">
                一个简单、免费的视频托管服务
              </p>
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} VideoHost • 永久免费视频存储
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                基于去中心化存储技术 • 支持多种视频格式
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App