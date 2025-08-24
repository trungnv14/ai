#!/bin/bash

# AI Workout Planner - Deploy Script
# Tự động deploy ứng dụng lên mạng nội bộ

echo "🏋️ AI Workout Planner - Deploy Script"
echo "======================================"

# Kiểm tra Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js chưa được cài đặt!"
    echo "Vui lòng cài đặt Node.js từ: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Kiểm tra npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm chưa được cài đặt!"
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Kiểm tra file .env.local
if [ ! -f ".env.local" ]; then
    echo "⚠️  File .env.local không tồn tại!"
    echo "Tạo file .env.local từ .env.example..."
    cp .env.example .env.local
    echo "📝 Vui lòng chỉnh sửa .env.local và thêm GROQ_API_KEY"
    echo "Lấy API key miễn phí tại: https://console.groq.com/home"
    read -p "Nhấn Enter sau khi đã cấu hình .env.local..."
fi

# Cài đặt dependencies
echo "📦 Cài đặt dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Lỗi khi cài đặt dependencies!"
    exit 1
fi

# Build ứng dụng
echo "🔨 Build ứng dụng..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Lỗi khi build ứng dụng!"
    exit 1
fi

# Lấy IP address
if command -v ip &> /dev/null; then
    IP=$(ip route get 1 | awk '{print $7; exit}')
elif command -v ifconfig &> /dev/null; then
    IP=$(ifconfig | grep -Eo 'inet (addr:)?([0-9]*\.){3}[0-9]*' | grep -Eo '([0-9]*\.){3}[0-9]*' | grep -v '127.0.0.1' | head -1)
else
    IP="localhost"
fi

PORT=3000

echo ""
echo "🚀 Khởi động ứng dụng..."
echo "📍 Truy cập từ máy này: http://localhost:$PORT"
echo "🌐 Truy cập từ mạng nội bộ: http://$IP:$PORT"
echo ""
echo "Nhấn Ctrl+C để dừng ứng dụng"
echo ""

# Khởi động server
HOST=0.0.0.0 PORT=$PORT npm start
