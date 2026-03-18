export interface Video {
  id: string
  title: string
  description: string | null
  filename: string
  original_filename: string
  file_size: number
  mime_type: string
  upload_time: string
  duration: number | null
  thumbnail_path: string | null
  is_active: boolean
  video_url?: string
  thumbnail_url?: string
}

export interface VideoListResponse {
  videos: Video[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface UploadResponse {
  success: boolean
  message: string
  video: Video | null
}

export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface UploadStatus {
  isUploading: boolean
  progress: UploadProgress
  error: string | null
  success: boolean
}