#!/usr/bin/env python3
"""
重启视频托管服务
"""
import os
import sys
import subprocess
import time
import signal

def cleanup_port(port=8000):
    """清理占用端口的进程"""
    print(f"清理端口 {port} 上的进程...")
    try:
        # 查找占用端口的进程
        result = subprocess.run(['lsof', '-ti', f':{port}'], 
                              capture_output=True, text=True)
        if result.stdout:
            pids = result.stdout.strip().split()
            for pid in pids:
                print(f"  停止进程 PID {pid}")
                try:
                    os.kill(int(pid), signal.SIGTERM)
                    time.sleep(0.5)
                except:
                    pass
        print("端口清理完成")
    except Exception as e:
        print(f"清理端口时出错: {e}")

def start_service():
    """启动FastAPI服务"""
    print("启动视频托管服务...")
    
    # 切换到backend目录
    os.chdir('/Users/wangjiamin/WorkBuddy/20260318085523/backend')
    
    # 启动服务
    proc = subprocess.Popen(
        ['python3', '-m', 'uvicorn', 'app.main:app', 
         '--host', '0.0.0.0', '--port', '8000', '--reload'],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    
    print("服务启动中，等待3秒...")
    time.sleep(3)
    
    # 检查服务状态
    if proc.poll() is not None:
        print("❌ 服务已退出！")
        stdout, stderr = proc.communicate()
        print("标准输出:")
        print(stdout)
        print("标准错误:")
        print(stderr)
        return False
    else:
        print("✅ 服务正在运行")
        
        # 测试连接
        import socket
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        result = sock.connect_ex(('localhost', 8000))
        if result == 0:
            print(f"✅ 端口 8000 已正常监听")
            print(f"✅ 服务地址: http://localhost:8000")
            print(f"✅ API文档: http://localhost:8000/docs")
            print(f"✅ 视频界面: http://localhost:8000/static/index.html")
        else:
            print(f"❌ 端口 8000 未监听")
        
        sock.close()
        return True

def main():
    """主函数"""
    print("=" * 60)
    print("视频托管服务启动脚本")
    print("=" * 60)
    
    # 清理端口
    cleanup_port(8000)
    time.sleep(1)
    
    # 启动服务
    success = start_service()
    
    if success:
        print("\n" + "=" * 60)
        print("✅ 服务启动成功！")
        print("请打开浏览器访问: http://localhost:8000")
        print("=" * 60)
        print("\n按 Ctrl+C 停止服务")
        
        # 保持脚本运行以保持服务运行
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n\n停止服务...")
    else:
        print("\n❌ 服务启动失败")
        sys.exit(1)

if __name__ == "__main__":
    main()