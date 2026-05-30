# 📋 Material Checking Report System

**Hệ thống quản lý báo cáo kiểm tra nguyên liệu đầu vào với Node.js Server**

## ✨ Tính Năng

- ✅ **Đăng ký / Đăng nhập** - Tạo tài khoản cho mỗi người dùng
- ✅ **Nhập liệu** - Form dễ dùng để ghi nhận kiểm tra
- ✅ **Quản lý dữ liệu** - Sửa, xóa, xem danh sách
- ✅ **Xuất Excel** - Tải dữ liệu ra file .xls
- ✅ **Phân tích** - Biểu đồ phân tích theo tuần/tháng/năm
- ✅ **Bảo mật** - Xác thực JWT, lưu trữ an toàn

## 🚀 Installation

### 1. Cài đặt Node.js

- Tải từ: https://nodejs.org/
- Chọn phiên bản LTS

### 2. Cài đặt dependencies

```bash
cd d:\Sitefinity\Postivius
npm install
```

### 3. Chạy Server

```bash
npm start
```

**Server sẽ chạy tại:** `http://localhost:3000`

## 📂 Cấu trúc File

```
Postivius/
├── server.js              # Node.js server
├── package.json          # Dependencies
├── index.html            # Ứng dụng chính (cần đăng nhập)
├── login.html            # Trang đăng nhập
└── data/                 # Folder lưu dữ liệu (tự tạo)
    ├── users.json        # Danh sách tài khoản
    └── materials.json    # Dữ liệu nguyên liệu
```

## 👤 Tài Khoản Mặc Định

- **Username:** `admin`
- **Password:** `admin123`

## 🌐 Truy Cập Ứng Dụng

1. **Mở browser** và truy cập: `http://localhost:3000/login.html`
2. **Đăng nhập** với tài khoản admin
3. **Đăng ký tài khoản mới** cho người khác
4. **Nhập liệu** - Điền thông tin kiểm tra
5. **Xem dữ liệu** - Tab "Dữ Liệu" để xem danh sách
6. **Phân tích** - Tab "Phân Tích" để xem biểu đồ
7. **Xuất Excel** - Nút "📥 Xuất Excel"

## 📋 Thông Tin Nhập Liệu

- **Mã Code** - Mã sản phẩm/nguyên liệu
- **Số Lượng Nhập** - Tổng SL nhập vào
- **Số Lượng Kiểm Tra** - SL được kiểm tra
- **Nhà Cung Cấp** - Tên nhà cung cấp
- **Ngày Nhập** - Ngày hàng nhập
- **Ngày Kiểm Tra** - Ngày thực hiện kiểm tra
- **Tỉ Lệ Lỗi** - % lỗi phát hiện được

## 🔐 API Endpoints

### Authentication

- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/verify` - Kiểm tra token

### Materials Data

- `GET /api/materials` - Lấy tất cả dữ liệu
- `POST /api/materials` - Thêm dữ liệu mới
- `PUT /api/materials/:id` - Cập nhật dữ liệu
- `DELETE /api/materials/:id` - Xóa dữ liệu

### Admin Only

- `GET /api/admin/users` - Danh sách tài khoản
- `DELETE /api/admin/users/:id` - Xóa tài khoản
- `POST /api/admin/users/:id/reset-password` - Đặt lại mật khẩu

## 📊 Phân Tích Dữ Liệu

### Biểu Đồ Sẵn Có:

1. **Số Lượng Nhập** - Theo tuần/tháng/năm
2. **Tỉ Lệ Lỗi** - Xu hướng theo thời gian
3. **Phân Bố NCC** - Biểu đồ tròn theo nhà cung cấp
4. **Tỉ Lệ Lỗi NCC** - So sánh các nhà cung cấp

## ⚙️ Cách Tạo Tài Khoản Mới (Admin)

### Cách 1: Qua giao diện

1. Truy cập `http://localhost:3000/login.html`
2. Click tab "Đăng Ký"
3. Điền thông tin và nhấn "✓ Đăng Ký"

### Cách 2: Thủ công (Edit users.json)

```json
{
  "id": 2,
  "username": "nguoidung",
  "email": "nguoidung@example.com",
  "password": "bcrypt_hash",
  "role": "user",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

## 🔧 Cấu Hình

### Thay đổi Port (mặc định 3000)

Sửa trong `server.js`:

```javascript
const PORT = 3000; // Thay số port tại đây
```

### Thay đổi Secret Key (bảo mật)

Sửa trong `server.js`:

```javascript
const SECRET_KEY = "your-secret-key-change-this"; // Thay key tại đây
```

## 📁 Lưu Trữ Dữ Liệu

- **Users**: `data/users.json` - Danh sách tài khoản (hashed password)
- **Materials**: `data/materials.json` - Dữ liệu kiểm tra nguyên liệu
- **Tự động tạo** - Folder `data/` được tạo tự động khi chạy server lần đầu

## 🐛 Troubleshooting

### Lỗi: "Cannot find module"

```bash
npm install
```

### Lỗi: "Port 3000 đang bị dùng"

- Đóng ứng dụng khác dùng port 3000
- Hoặc thay đổi port trong `server.js`

### Lỗi: "CORS"

- Đảm bảo server đang chạy
- Check URL API: `http://localhost:3000`

### Lỗi: "Token hết hạn"

- Đăng xuất rồi đăng nhập lại

## 📝 Ví Dụ API Call

### Đăng nhập

```javascript
fetch("http://localhost:3000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: "admin",
    password: "admin123",
  }),
})
  .then((res) => res.json())
  .then((data) => {
    console.log("Token:", data.token);
    localStorage.setItem("token", data.token);
  });
```

### Thêm dữ liệu

```javascript
fetch("http://localhost:3000/api/materials", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    maCode: "NL001",
    soLuongNhap: 100,
    soLuongKiemTra: 100,
    nhaCungCap: "Công ty A",
    ngayNhap: "2024-01-15",
    ngayKiemTra: "2024-01-16",
    tiLeLoi: 2.5,
  }),
});
```

## 💡 Gợi Ý

- Luôn đăng xuất khi rời khỏi máy công cộng
- Thay đổi mật khẩu admin mặc định
- Backup file `data/users.json` và `data/materials.json` định kỳ
- Sử dụng HTTPS khi deploy trên production

## 📧 Liên Hệ

Liên hệ với quản trị viên để:

- Đặt lại mật khẩu
- Khôi phục dữ liệu
- Báo cáo lỗi

---

**Version:** 1.0.0  
**Last Updated:** 2024
