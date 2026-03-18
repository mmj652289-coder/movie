#!/usr/bin/env python3
"""
部署配置检查脚本
验证所有部署文件是否完整和正确
"""

import os
import sys
from pathlib import Path

# 必需的文件列表
REQUIRED_FILES = [
    "Dockerfile",
    "docker-compose.prod.yml",
    "render.yaml",
    ".env.production",
    "DEPLOYMENT_GUIDE.md",
    "QUICK_DEPLOY.md",
    "deploy.sh",
    "prepare_for_github.sh",
    "check_deployment.py",
]

# 后端必需文件
BACKEND_FILES = [
    "backend/requirements.txt",
    "backend/app/main.py",
    "backend/app/api/videos.py",
    "backend/app/core/config.py",
    "backend/app/core/database.py",
    "backend/app/models/video.py",
    "backend/app/utils/file_utils.py",
]

def check_file_exists(filepath):
    """检查文件是否存在"""
    exists = os.path.exists(filepath)
    status = "✅" if exists else "❌"
    size = os.path.getsize(filepath) if exists else 0
    return exists, status, size

def check_backend_imports():
    """检查后端导入是否正常"""
    try:
        sys.path.append('backend')
        from app.main import app
        from app.core.config import settings
        print("✅ 后端导入检查通过")
        return True
    except Exception as e:
        print(f"❌ 后端导入失败: {e}")
        return False

def main():
    print("🔍 部署配置完整性检查")
    print("=" * 50)
    
    all_ok = True
    
    # 检查必需文件
    print("\n📁 检查部署文件:")
    print("-" * 30)
    for file in REQUIRED_FILES:
        exists, status, size = check_file_exists(file)
        print(f"{status} {file:30} {size:8} bytes")
        if not exists:
            all_ok = False
    
    # 检查后端文件
    print("\n🐍 检查后端文件:")
    print("-" * 30)
    for file in BACKEND_FILES:
        exists, status, size = check_file_exists(file)
        print(f"{status} {file:40} {size:8} bytes")
        if not exists:
            all_ok = False
    
    # 检查Dockerfile内容
    print("\🐳 检查Docker配置:")
    print("-" * 30)
    try:
        with open("Dockerfile", "r") as f:
            docker_content = f.read()
        
        checks = [
            ("FROM python:", "使用Python基础镜像"),
            ("WORKDIR /app", "设置工作目录"),
            ("COPY backend", "复制后端代码"),
            ("RUN pip install", "安装依赖"),
            ("EXPOSE 8000", "暴露端口"),
            ("CMD", "启动命令"),
        ]
        
        for check, desc in checks:
            if check in docker_content:
                print(f"✅ {desc:20} 配置正确")
            else:
                print(f"❌ {desc:20} 配置缺失")
                all_ok = False
    except Exception as e:
        print(f"❌ 读取Dockerfile失败: {e}")
        all_ok = False
    
    # 检查环境变量配置
    print("\n⚙️  检查环境变量:")
    print("-" * 30)
    try:
        with open(".env.production", "r") as f:
            env_content = f.read()
        
        required_vars = [
            "DATABASE_URL",
            "UPLOAD_DIR",
            "MAX_UPLOAD_SIZE",
            "HOST",
            "PORT",
        ]
        
        for var in required_vars:
            if var in env_content:
                print(f"✅ {var:20} 已配置")
            else:
                print(f"❌ {var:20} 未配置")
                all_ok = False
    except Exception as e:
        print(f"❌ 读取环境变量文件失败: {e}")
        all_ok = False
    
    # 总结
    print("\n" + "=" * 50)
    if all_ok:
        print("🎉 所有检查通过！可以开始部署了！")
        print("\n下一步：")
        print("1. 运行: bash prepare_for_github.sh")
        print("2. 按照提示推送到GitHub")
        print("3. 访问Render.com一键部署")
    else:
        print("⚠️  检查未通过，请修复上述问题后再部署")
    
    return 0 if all_ok else 1

if __name__ == "__main__":
    sys.exit(main())