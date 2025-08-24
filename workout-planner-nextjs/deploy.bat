@echo off
title AI Workout Planner - Deploy Script

echo 🏋️ AI Workout Planner - Deploy Script
echo ======================================

REM Kiểm tra Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js chưa được cài đặt!
    echo Vui lòng cài đặt Node.js từ: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js version:
node --version

REM Kiểm tra npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm chưa được cài đặt!
    pause
    exit /b 1
)

echo ✅ npm version:
npm --version

REM Kiểm tra file .env.local
if not exist ".env.local" (
    echo ⚠️  File .env.local không tồn tại!
    echo Tạo file .env.local từ .env.example...
    copy .env.example .env.local
    echo 📝 Vui lòng chỉnh sửa .env.local và thêm GROQ_API_KEY
    echo Lấy API key miễn phí tại: https://console.groq.com/home
    pause
)

REM Cài đặt dependencies
echo 📦 Cài đặt dependencies...
npm install

if %errorlevel% neq 0 (
    echo ❌ Lỗi khi cài đặt dependencies!
    pause
    exit /b 1
)

REM Build ứng dụng
echo 🔨 Build ứng dụng...
npm run build

if %errorlevel% neq 0 (
    echo ❌ Lỗi khi build ứng dụng!
    pause
    exit /b 1
)

REM Lấy IP address
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP: =%

set PORT=3000

echo.
echo 🚀 Khởi động ứng dụng...
echo 📍 Truy cập từ máy này: http://localhost:%PORT%
echo 🌐 Truy cập từ mạng nội bộ: http://%IP%:%PORT%
echo.
echo Nhấn Ctrl+C để dừng ứng dụng
echo.

REM Khởi động server
set HOST=0.0.0.0
set PORT=%PORT%
npm start

pause
