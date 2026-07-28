#!/usr/bin/env bash
# AI 养护卫士原型 —— 本地构建 + 公网隧道一键启动
# 用法: bash serve-public.sh
set -e
cd "$(dirname "$0")"
CF=/tmp/claude-0/-root-yfxu-hndemo/76870d45-fd99-4247-a6eb-65e5e24dd155/scratchpad/cloudflared
PORT=8080

echo "[1/3] 构建单文件产物 dist/index.html ..."
npm run build

echo "[2/3] 启动本地静态服务 http://127.0.0.1:$PORT ..."
pkill -f "http.server $PORT" 2>/dev/null || true
sleep 1
( cd dist && python3 -m http.server "$PORT" --bind 127.0.0.1 >/tmp/hndemo-httpd.log 2>&1 & )

echo "[3/3] 启动 cloudflare 公网隧道（免安装，无需开放端口）..."
echo "      —— 稍等几秒，下方 *.trycloudflare.com 即为公网地址："
"$CF" tunnel --url "http://127.0.0.1:$PORT" --no-autoupdate
