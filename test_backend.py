#!/usr/bin/env python3
"""
后端服务测试脚本
"""

import os
import sys
import subprocess

def check_python_deps():
    """检查Python依赖"""
    print("检查Python依赖...")
    
    try:
        import sqlalchemy
        import fastapi
        import uvicorn
        print("✅ Python依赖已安装")
        return True
    except ImportError as e:
        print(f"❌ 缺少依赖: {e}")
        print("请运行: pip install -r backend/requirements.txt")
        return False

def check_directory_structure():
    """检查目录结构"""
    print("\n检查目录结构...")
    
    required_dirs = [
        "backend/app",
        "backend/app/api",
        "backend/app/core", 
        "backend/app/models",
        "backend/app/schemas",
        "backend/app/services",
        "backend/app/utils",
        "backend/uploads/videos",
        "backend/uploads/thumbnails",
        "frontend/src",
        "frontend/src/components",
        "frontend/src/components/video",
        "frontend/src/services",
        "frontend/src/types",
        "frontend/src/lib",
    ]
    
    all_ok = True
    for dir_path in required_dirs:
        full_path = os.path.join(os.path.dirname(__file__), dir_path)
        if os.path.exists(full_path):
            print(f"✅ {dir_path}")
        else:
            print(f"❌ {dir_path} (不存在)")
            all_ok = False
    
    return all_ok

def check_config_files():
    """检查配置文件"""
    print("\n检查配置文件...")
    
    required_files = [
        "backend/requirements.txt",
        "backend/.env",
        "backend/app/main.py",
        "backend/app/core/config.py",
        "backend/app/core/database.py",
        "backend/app/api/videos.py",
        "backend/app/models/video.py",
        "backend/app/schemas/video.py",
        "backend/app/services/video_service.py",
        "backend/app/utils/file_utils.py",
        "frontend/package.json",
        "frontend/vite.config.ts",
        "frontend/tailwind.config.js",
        "frontend/src/App.tsx",
        "frontend/src/main.tsx",
        "frontend/src/index.css",
        "frontend/src/services/videoService.ts",
        "frontend/src/types/video.ts",
        "frontend/src/lib/utils.ts",
        "docker-compose.yml",
        "README.md",
        ".gitignore",
    ]
    
    all_ok = True
    for file_path in required_files:
        full_path = os.path.join(os.path.dirname(__file__), file_path)
        if os.path.exists(full_path):
            file_size = os.path.getsize(full_path)
            print(f"✅ {file_path} ({file_size} bytes)")
        else:
            print(f"❌ {file_path} (不存在)")
            all_ok = False
    
    return all_ok

def main():
    print("=" * 60)
    print("视频托管服务 - 环境检查")
    print("=" * 60)
    
    # 检查Python依赖
    deps_ok = check_python_deps()
    
    # 检查目录结构
    dirs_ok = check_directory_structure()
    
    # 检查配置文件
    files_ok = check_config_files()
    
    print("\n" + "=" * 60)
    print("检查结果:")
    
    if deps_ok and dirs_ok and files_ok:
        print("✅ 所有检查通过！项目结构完整。")
        print("\n启动说明:")
        print("1. 后端开发: cd backend && uvicorn app.main:app --reload")
        print("2. 前端开发: cd frontend && npm run dev")
        print("3. 生产环境: docker-compose up -d")
        print("\n访问地址:")
        print("前端: http://localhost:3000")
        print("后端API: http://localhost:8000")
        print("API文档: http://localhost:8000/docs")
    else:
        print("❌ 部分检查未通过，请查看上面的错误信息。")
    
    print("=" * 60)

if __name__ == "__main__":
    main()