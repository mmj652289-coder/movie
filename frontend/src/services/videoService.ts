import axios, { AxiosResponse } from "axios"
import { Video, VideoListResponse, UploadResponse } from "../types/video"

// 开发环境用 localhost，线上用同源相对路径
const API_BASE_URL = import.meta.env.DEV
  ? "http://localhost:8000/api/videos/"
  : "/api/videos/"

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器 —— 直接返回 data，让各调用方拿到业务对象
api.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  (error) => {
    console.error("API Error:", error)
    if (error.response) {
      const message = error.response.data?.detail || error.response.data?.message || "服务器错误"
      return Promise.reject(new Error(message))
    } else if (error.request) {
      return Promise.reject(new Error("网络连接失败，请检查网络设置"))
    } else {
      return Promise.reject(error)
    }
  }
)

export const videoService = {
  // 获取视频列表
  async getVideos(page: number = 1, pageSize: number = 12): Promise<VideoListResponse> {
    const response = await api.get("", { params: { page, page_size: pageSize } })
    return response as unknown as VideoListResponse
  },

  // 获取单个视频
  async getVideo(id: string): Promise<Video> {
    const response = await api.get(`/${id}`)
    return response as unknown as Video
  },

  // 上传视频
  async uploadVideo(
    file: File,
    title: string,
    description: string = "",
    onUploadProgress?: (progressEvent: any) => void
  ): Promise<UploadResponse> {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("title", title)
    if (description) formData.append("description", description)

    const response = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress,
    })
    return response as unknown as UploadResponse
  },

  // 更新视频信息
  async updateVideo(id: string, title: string, description: string = ""): Promise<Video> {
    const response = await api.put(`/${id}`, { title, description })
    return response as unknown as Video
  },

  // 删除视频
  async deleteVideo(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/${id}`)
    return response as unknown as { success: boolean; message: string }
  },

  // 获取视频流URL
  getVideoStreamUrl(filename: string): string {
    return import.meta.env.DEV
      ? `http://localhost:8000/api/videos/stream/${filename}`
      : `/api/videos/stream/${filename}`
  },

  // 获取缩略图URL
  getThumbnailUrl(filename: string): string {
    return import.meta.env.DEV
      ? `http://localhost:8000/api/videos/thumbnail/${filename}`
      : `/api/videos/thumbnail/${filename}`
  },
}

export default videoService