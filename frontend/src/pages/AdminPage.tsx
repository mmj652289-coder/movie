import React, { useState } from "react"
import { Settings, BarChart, Database, Upload, Users, FileVideo, Shield } from "lucide-react"
import VideoAdmin from "@/components/admin/VideoAdmin"
import { cn } from "@/lib/utils"

const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"videos" | "analytics" | "users" | "settings">("videos")
  
  const tabs = [
    { id: "videos", label: "视频管理", icon: FileVideo, description: "管理所有上传的视频文件" },
    { id: "analytics", label: "数据统计", icon: BarChart, description: "查看使用情况和统计数据" },
    { id: "users", label: "用户管理", icon: Users, description: "管理用户账户和权限" },
    { id: "settings", label: "系统设置", icon: Settings, description: "配置系统参数和选项" },
  ]
  
  const renderContent = () => {
    switch (activeTab) {
      case "videos":
        return <VideoAdmin />
        
      case "analytics":
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center">
            <BarChart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">数据统计</h3>
            <p className="text-muted-foreground mb-6">
              数据统计功能正在开发中，将提供详细的图表和数据分析。
            </p>
            <div className="inline-grid grid-cols-2 gap-6 p-6 bg-secondary/50 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold">24</div>
                <div className="text-sm text-muted-foreground">今日访问</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">156</div>
                <div className="text-sm text-muted-foreground">总播放量</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">8.2GB</div>
                <div className="text-sm text-muted-foreground">存储使用</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">94%</div>
                <div className="text-sm text-muted-foreground">系统健康</div>
              </div>
            </div>
          </div>
        )
        
      case "users":
        return (
          <div className="bg-card border border-border rounded-xl p-8 text-center">
            <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">用户管理</h3>
            <p className="text-muted-foreground mb-6">
              用户管理功能正在开发中，将支持用户账户、权限和角色管理。
            </p>
            <div className="max-w-md mx-auto space-y-4 p-6 bg-secondary/50 rounded-lg text-left">
              <div className="flex items-center justify-between p-3 bg-background rounded">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium">A</span>
                  </div>
                  <div>
                    <p className="font-medium">管理员</p>
                    <p className="text-xs text-muted-foreground">admin@example.com</p>
                  </div>
                </div>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">管理员</span>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                当前版本仅支持单用户管理，多用户功能即将推出。
              </p>
            </div>
          </div>
        )
        
      case "settings":
        return (
          <div className="bg-card border border-border rounded-xl p-8">
            <div className="text-center mb-8">
              <Settings className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">系统设置</h3>
              <p className="text-muted-foreground">配置系统参数和选项</p>
            </div>
            
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">上传限制</label>
                <div className="p-4 bg-secondary/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>最大文件大小</span>
                    <span className="font-medium">100 MB</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span>支持格式</span>
                    <span className="font-medium">MP4, WebM, MOV, AVI, MKV</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>并发上传数</span>
                    <span className="font-medium">3 个</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">存储设置</label>
                <div className="p-4 bg-secondary/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>视频存储路径</span>
                    <span className="font-mono text-sm">/uploads/videos</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>缩略图存储路径</span>
                    <span className="font-mono text-sm">/uploads/thumbnails</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">安全设置</label>
                <div className="p-4 bg-secondary/50 rounded-lg space-y-3">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-green-500" />
                    <div className="flex-1">
                      <p className="font-medium">HTTPS 强制</p>
                      <p className="text-sm text-muted-foreground">在生产环境中强制使用HTTPS</p>
                    </div>
                    <div className="w-12 h-6 bg-primary rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Database className="h-5 w-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="font-medium">自动备份</p>
                      <p className="text-sm text-muted-foreground">每日自动备份数据库</p>
                    </div>
                    <div className="w-12 h-6 bg-gray-300 rounded-full relative">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
        
      default:
        return <VideoAdmin />
    }
  }
  
  return (
    <div className="min-h-screen bg-background">
      {/* 管理页面头部 */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-primary to-cyan-400 rounded-lg">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl">视频管理后台</h1>
              <p className="text-xs text-muted-foreground">专业视频内容管理系统</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm">
              <Shield className="h-4 w-4" />
              <span>管理员模式</span>
            </div>
            <div className="text-sm text-muted-foreground">
              系统状态: <span className="text-green-500 font-medium">正常</span>
            </div>
          </div>
        </div>
      </header>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 侧边导航 */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-card border border-border rounded-xl p-4 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left",
                      activeTab === tab.id
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-secondary"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <div>
                      <p className="font-medium">{tab.label}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{tab.description}</p>
                    </div>
                  </button>
                )
              })}
            </div>
            
            {/* 系统信息 */}
            <div className="mt-6 bg-card border border-border rounded-xl p-4">
              <h3 className="font-semibold mb-3">系统信息</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">版本</span>
                  <span className="font-medium">v1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">最后更新</span>
                  <span className="font-medium">2026-03-18</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">API状态</span>
                  <span className="text-green-500 font-medium">在线</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">数据库</span>
                  <span className="font-medium">SQLite</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">存储使用</span>
                  <span className="font-medium">24%</span>
                </div>
                <div className="mt-2 w-full bg-secondary rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: "24%" }} />
                </div>
              </div>
            </div>
          </div>
          
          {/* 主内容区域 */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </div>
      
      {/* 管理页面页脚 */}
      <footer className="border-t border-border mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                <Settings className="h-5 w-5 text-primary" />
                <span className="font-bold">视频管理后台</span>
              </div>
              <p className="text-sm text-muted-foreground">
                专业视频内容管理系统 • 仅供管理员使用
              </p>
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} VideoHost Admin • 版本 1.0.0
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                安全模式启用 • 所有操作已记录
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default AdminPage