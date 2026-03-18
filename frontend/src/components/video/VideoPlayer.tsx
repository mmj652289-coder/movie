import React, { useState, useRef, useEffect } from "react"
import ReactPlayer from "react-player"
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Download, Clock, FileVideo, X } from "lucide-react"
import { cn, formatFileSize, formatDate, formatDuration } from "@/lib/utils"
import { Video } from "@/types/video"
import videoService from "@/services/videoService"

interface VideoPlayerProps {
  video: Video
  onClose?: () => void
  autoPlay?: boolean
  controls?: boolean
  className?: string
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  onClose,
  autoPlay = true,
  controls = true,
  className,
}) => {
  const playerRef = useRef<ReactPlayer>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const [playing, setPlaying] = useState(autoPlay)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [played, setPlayed] = useState(0)
  const [seeking, setSeeking] = useState(false)
  const [duration, setDuration] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1.0)
  const [loaded, setLoaded] = useState(false)

  const videoUrl = video.video_url || videoService.getVideoStreamUrl(video.filename)

  // 处理全屏
  useEffect(() => {
    const handleFullscreenChange = () => {
      setFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  const toggleFullscreen = () => {
    if (!containerRef.current) return

    if (!fullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen()
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
  }

  const handlePlayPause = () => {
    setPlaying(!playing)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    setMuted(newVolume === 0)
  }

  const toggleMute = () => {
    setMuted(!muted)
  }

  const handleSeekMouseDown = () => {
    setSeeking(true)
  }

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayed(parseFloat(e.target.value))
  }

  const handleSeekMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
    setSeeking(false)
    if (playerRef.current) {
      playerRef.current.seekTo(parseFloat(e.currentTarget.value))
    }
  }

  const handleProgress = (state: { played: number; loaded: number }) => {
    if (!seeking) {
      setPlayed(state.played)
    }
  }

  const handleDuration = (duration: number) => {
    setDuration(duration)
  }

  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate)
  }

  const handleDownload = () => {
    const link = document.createElement("a")
    link.href = videoUrl
    link.download = video.original_filename || video.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleReady = () => {
    setLoaded(true)
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative bg-black rounded-xl overflow-hidden",
        fullscreen ? "fixed inset-0 z-50" : "w-full",
        className
      )}
    >
      {/* 视频播放器 */}
      <div className="relative aspect-video bg-black">
        <ReactPlayer
          ref={playerRef}
          url={videoUrl}
          playing={playing}
          volume={volume}
          muted={muted}
          playbackRate={playbackRate}
          width="100%"
          height="100%"
          onProgress={handleProgress}
          onDuration={handleDuration}
          onReady={handleReady}
          config={{
            file: {
              attributes: {
                controlsList: "nodownload",
              },
            },
          }}
        />

        {/* 加载指示器 */}
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              <p className="mt-4 text-white/70">正在加载视频...</p>
            </div>
          </div>
        )}

        {/* 自定义控制栏 */}
        {controls && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity duration-300 hover:opacity-100">
            {/* 进度条 */}
            <div className="mb-4">
              <input
                type="range"
                min={0}
                max={1}
                step="any"
                value={played}
                onChange={handleSeekChange}
                onMouseDown={handleSeekMouseDown}
                onMouseUp={handleSeekMouseUp}
                className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
              />
              <div className="flex justify-between text-sm text-white/70 mt-1">
                <span>{formatDuration(played * duration)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            {/* 控制按钮 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* 播放/暂停 */}
                <button
                  onClick={handlePlayPause}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  {playing ? (
                    <Pause className="h-6 w-6 text-white" />
                  ) : (
                    <Play className="h-6 w-6 text-white" fill="currentColor" />
                  )}
                </button>

                {/* 音量控制 */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleMute}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-5 w-5 text-white" />
                    ) : (
                      <Volume2 className="h-5 w-5 text-white" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-24 h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                  />
                </div>

                {/* 播放速度 */}
                <div className="relative group">
                  <button className="px-3 py-1 bg-white/10 rounded text-sm text-white hover:bg-white/20 transition-colors">
                    {playbackRate.toFixed(1)}x
                  </button>
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block">
                    <div className="bg-black/90 rounded-lg p-2 space-y-1 min-w-24">
                      {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                        <button
                          key={rate}
                          onClick={() => handlePlaybackRateChange(rate)}
                          className={cn(
                            "block w-full text-left px-3 py-1 rounded text-sm hover:bg-white/20 transition-colors",
                            playbackRate === rate ? "text-primary" : "text-white"
                          )}
                        >
                          {rate.toFixed(1)}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {/* 下载 */}
                <button
                  onClick={handleDownload}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="下载视频"
                >
                  <Download className="h-5 w-5 text-white" />
                </button>

                {/* 全屏 */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  {fullscreen ? (
                    <Minimize className="h-5 w-5 text-white" />
                  ) : (
                    <Maximize className="h-5 w-5 text-white" />
                  )}
                </button>

                {/* 关闭按钮（如果有onClose回调） */}
                {onClose && (
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X className="h-5 w-5 text-white" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 视频信息 */}
      <div className="p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white">{video.title}</h2>
          {video.description && (
            <p className="text-white/70 mt-2">{video.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-effect rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded">
                <FileVideo className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-white/70">文件大小</p>
                <p className="font-medium">{formatFileSize(video.file_size)}</p>
              </div>
            </div>
          </div>

          <div className="glass-effect rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-white/70">上传时间</p>
                <p className="font-medium">{formatDate(video.upload_time)}</p>
              </div>
            </div>
          </div>

          <div className="glass-effect rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded">
                <Play className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-white/70">视频时长</p>
                <p className="font-medium">
                  {video.duration ? formatDuration(video.duration) : "未知"}
                </p>
              </div>
            </div>
          </div>

          <div className="glass-effect rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded">
                <div className="h-5 w-5 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">MP4</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-white/70">文件格式</p>
                <p className="font-medium">{video.mime_type.split('/')[1]?.toUpperCase() || "视频"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 原始文件名 */}
        <div className="glass-effect rounded-lg p-4">
          <p className="text-sm text-white/70 mb-1">原始文件名</p>
          <p className="font-mono text-sm bg-black/30 rounded px-3 py-2 truncate">
            {video.original_filename}
          </p>
        </div>
      </div>
    </div>
  )
}

export default VideoPlayer