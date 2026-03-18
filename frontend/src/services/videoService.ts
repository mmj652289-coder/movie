import axios from "axios"
import { Video, VideoListResponse, UploadResponse } from "../types/video"

const API_BASE_URL = "/api/videos"

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30秒超时，用于大文件上传
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token等
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error("API Error:", error)
    
    if (error.response) {
      // 服务器响应错误
      const message = error.response.data?.detail || error.response.data?.message || "服务器错误"
      return Promise.reject(new Error(message))
    } else if (error.request) {
      // 请求发送失败
      return Promise.reject(new Error("网络连接失败，请检查网络设置"))
    } else {
      // 其他错误
      return Promise.reject(error)
    }
  }
)

export const videoService = {
  // 获取视频列表
  async getVideos(page: number = 1, pageSize: number = 12): Promise<VideoListResponse> {
    try {
      const response = await api.get("", {
        params: { page, page_size: pageSize }
      })
      return response
    } catch (error) {
      console.error("Failed to fetch videos:", error)
      throw error
    }
  },

  // 获取单个视频
  async getVideo(id: string): Promise<Video> {
    try {
      return await api.get(`/${id}`)
    } catch (error) {
      console.error(`Failed to fetch video ${id}:`, error)
      throw error
    }
  },

  // 上传视频
  async uploadVideo(
    file: File,
    title: string,
    description: string = "",
    onUploadProgress?: (progressEvent: any) => void
  ): Promise<UploadResponse> {
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("title", title)
      if (description) {
        formData.append("description", description)
      }

      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress,
      })
      
      return response
    } catch (error) {
      console.error("Failed to upload video:", error)
      throw error
    }
  },

  // 更新视频信息
  async updateVideo(id: string, title: string, description: string = ""): Promise<Video> {
    try {
      return await api.put(`/${id}`, {
        title,
        description,
      })
    } catch (error) {
      console.error(`Failed to update video ${id}:`, error)
      throw error
    }
  },

  // 删除视频
  async deleteVideo(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return await api.delete(`/${id}`)
    } catch (error) {
      console.error(`Failed to delete video ${id}:`, error)
      throw error
    }
  },

  // 获取视频流URL
  getVideoStreamUrl(filename: string): string {
    return `${API_BASE_URL}/stream/${filename}`
  },

  // 获取缩略图URL
  getThumbnailUrl(filename: string): string {
    return `${API_BASE_URL}/thumbnail/${filename}`
  },
}

export default videoService