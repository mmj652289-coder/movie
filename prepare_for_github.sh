#!/bin/bash

# GitHub推送准备脚本
# 将代码准备好推送到GitHub仓库

echo "📦 准备推送到GitHub仓库..."

# 检查是否在Git仓库中
if [ ! -d .git ]; then
    echo "初始化Git仓库..."
    git init
fi

# 添加所有文件
echo "添加文件到Git..."
git add .

# 提交更改
echo "提交更改..."
git commit -m "部署准备: 视频托管网站 v1.0.0

- 后端: FastAPI + SQLite
- 前端: 响应式HTML界面
- 部署: Docker + Render配置
- 功能: 视频上传/播放/管理
- 优化: 生产环境配置"

# 提示用户
echo ""
echo "✅ 代码已准备好推送到GitHub！"
echo ""
echo "下一步："
echo ""
echo "1. 在GitHub创建新仓库："
echo "   访问 https://github.com/new"
echo "   仓库名: video-hosting"
echo "   描述: 个人视频托管网站"
echo "   选择: Public (公开)"
echo ""
echo "2. 推送代码："
echo "   git remote add origin https://github.com/你的用户名/video-hosting.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. 部署到Render："
echo "   访问 https://render.com/"
echo "   点击「New Web Service」"
echo "   选择你的GitHub仓库"
echo "   点击「Create Web Service」"
echo ""
echo "🎉 完成后，你的网站就可以全球访问了！"

# 显示当前文件结构
echo ""
echo "📁 项目文件结构："
echo "-----------------"
find . -type f -name "*.md" -o -name "*.sh" -o -name "*.yml" -o -name "Dockerfile" -o -name "*.py" | head -20 | sort
echo ""
echo "共 $(find . -type f | wc -l) 个文件"