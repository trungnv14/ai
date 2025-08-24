# 🏋️ AI Workout Planner - Next.js Version

Ứng dụng tạo kế hoạch tập luyện thông minh sử dụng AI Groq (miễn phí) được xây dựng bằng Next.js và TypeScript.

## ✨ Tính năng

- 🤖 **AI Groq miễn phí**: Sử dụng model `llama-3.1-70b-versatile` 
- ⚡ **Tốc độ cao**: Groq AI có tốc độ xử lý cực nhanh
- 🎯 **Cá nhân hóa**: Tùy chỉnh theo bộ phận cơ thể, số ngày và trình độ
- 📱 **Responsive**: Giao diện thân thiện trên mọi thiết bị
- 🌐 **Mạng nội bộ**: Dễ dàng deploy lên mạng LAN
- 📥 **Xuất file**: Tải xuống kế hoạch dưới dạng text
- 📋 **Sao chép**: Copy kế hoạch vào clipboard

## 🚀 Cài đặt và chạy

### 1. Cài đặt dependencies

```bash
cd workout-planner-nextjs
npm install
```

### 2. Cấu hình API Key

```bash
# Sao chép file .env.example
cp .env.example .env.local

# Chỉnh sửa .env.local và thêm Groq API key
GROQ_API_KEY=your_groq_api_key_here
```

**Lấy Groq API Key miễn phí:**
1. Truy cập: https://console.groq.com/home
2. Đăng ký tài khoản miễn phí
3. Tạo API key mới
4. Copy và paste vào file `.env.local`

### 3. Chạy ứng dụng

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## 🌐 Deploy lên mạng nội bộ

### Phương pháp 1: Development mode (nhanh)

```bash
# Chạy trên tất cả network interfaces
npm run network

# Hoặc
npx next dev -H 0.0.0.0 -p 3000
```

### Phương pháp 2: Production mode (khuyến nghị)

```bash
# Build ứng dụng
npm run build

# Chạy production server
npm start

# Hoặc với custom host/port
HOST=0.0.0.0 PORT=3000 npm start
```

### Phương pháp 3: Sử dụng PM2 (cho server)

```bash
# Cài đặt PM2
npm install -g pm2

# Build ứng dụng
npm run build

# Chạy với PM2
pm2 start npm --name "workout-planner" -- start

# Xem logs
pm2 logs workout-planner

# Dừng ứng dụng
pm2 stop workout-planner
```

## 📱 Truy cập từ mạng nội bộ

Sau khi chạy ứng dụng, bạn có thể truy cập từ các thiết bị khác trong mạng:

```
http://<IP-máy-chủ>:3000
```

**Tìm IP máy chủ:**

Windows:
```cmd
ipconfig
```

Linux/Mac:
```bash
ifconfig
# hoặc
ip addr show
```

## 🛠️ Cấu trúc dự án

```
workout-planner-nextjs/
├── app/
│   ├── api/generate-workout/route.ts  # API endpoint
│   ├── globals.css                    # Global styles
│   ├── layout.tsx                     # Root layout
│   └── page.tsx                       # Home page
├── components/
│   ├── WorkoutForm.tsx               # Form component
│   └── WorkoutResult.tsx             # Result display
├── lib/
│   └── groq.ts                       # Groq AI integration
├── package.json
├── next.config.js
├── tailwind.config.js
└── README.md
```

## 🔧 Tùy chỉnh

### Thay đổi model AI

Chỉnh sửa file `lib/groq.ts`:

```typescript
// Thay đổi model (các model miễn phí khác)
model: "llama-3.1-8b-instant",     // Nhanh hơn
model: "mixtral-8x7b-32768",       // Thay thế
```

### Thay đổi port

```bash
# Trong package.json
"scripts": {
  "network": "next dev -H 0.0.0.0 -p 8080"
}

# Hoặc sử dụng biến môi trường
PORT=8080 npm run dev
```

### Tùy chỉnh giao diện

- Chỉnh sửa `tailwind.config.js` cho theme
- Cập nhật `app/globals.css` cho custom styles
- Thay đổi components trong `components/`

## 🐛 Troubleshooting

### Lỗi API Key

```
Error: GROQ_API_KEY is not set
```

**Giải pháp:** Kiểm tra file `.env.local` và đảm bảo API key đúng.

### Lỗi network access

```
EADDRINUSE: address already in use
```

**Giải pháp:** Thay đổi port hoặc kill process đang sử dụng port:

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Lỗi build

```
npm run build
```

Kiểm tra TypeScript errors và fix trước khi build.

## 📊 Performance

- **Groq AI**: ~1-2 giây response time
- **Next.js**: Server-side rendering tối ưu
- **Tailwind CSS**: CSS được optimize tự động
- **TypeScript**: Type safety và better DX

## 🔒 Bảo mật

- API key được lưu server-side
- Validation input phía client và server
- Rate limiting có thể thêm nếu cần
- CORS được cấu hình trong `next.config.js`

## 📝 License

MIT License - Sử dụng tự do cho mục đích cá nhân và thương mại.

## 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push và tạo Pull Request

## 📞 Hỗ trợ

Nếu gặp vấn đề, hãy tạo issue trên GitHub hoặc liên hệ qua email.

---

**Lưu ý:** Luôn tham khảo ý kiến bác sĩ trước khi bắt đầu chương trình tập luyện mới.
