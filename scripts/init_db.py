#!/usr/bin/env python3
"""
数据库初始化脚本
"""

import os
import sys

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.core.database import init_db, Base, engine
from backend.app.core.config import settings


def main():
    """主函数"""
    print("正在初始化数据库...")
    
    try:
        # 初始化数据库
        init_db()
        
        # 创建一些示例视频（仅用于开发环境）
        if settings.environment == "development":
            print("开发环境：跳过示例数据创建")
        
        print(f"✅ 数据库初始化完成")
        print(f"   数据库: {settings.database_url}")
        print(f"   上传目录: {settings.upload_dir}")
        print(f"   缩略图目录: {settings.thumbnail_dir}")
        
    except Exception as e:
        print(f"❌ 数据库初始化失败: {str(e)}")
        sys.exit(1)


if __name__ == "__main__":
    main()