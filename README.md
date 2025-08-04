# Zenith Notes - Hướng dẫn Chỉnh sửa và Tùy chỉnh

Chào mừng bạn đến với Zenith Notes! Ứng dụng này là một ứng dụng Full-Stack với backend Node.js và giao diện người dùng HTML/CSS/JS đơn giản.

## Cấu trúc Dự án

Dự án được chia thành hai phần chính:

- `frontend`: Chứa các file giao diện người dùng tĩnh (`index.html`, `login.html`, `signup.html`, `style.css`).
- `backend`: Chứa máy chủ API được xây dựng bằng Node.js và Express.
  - `models`: Định nghĩa các schema cho MongoDB bằng Mongoose.
  - `routes`: Định nghĩa các API endpoints cho authentication và xử lý dữ liệu.
  - `middleware`: Chứa middleware để xác thực token JWT.
  - `server.js`: File khởi tạo máy chủ.

## Yêu cầu để chạy dự án

1.  **Node.js và npm** (hoặc yarn) được cài đặt.
2.  **MongoDB**: Bạn cần có một instance MongoDB đang chạy (có thể là local hoặc trên cloud như MongoDB Atlas).

## Hướng dẫn Cài đặt và Chạy

### 1. Cài đặt Backend

1.  Mở terminal và di chuyển vào thư mục `backend`:
    ```bash
    cd backend
    ```
2.  Cài đặt các dependencies:
    ```bash
    npm install
    ```
3.  Tạo một file `.env` trong thư mục `backend`.
4.  Mở file `.env` và thêm các biến môi trường sau:
    - `MONGO_URI`: Thay thế bằng chuỗi kết nối MongoDB của bạn. (Ví dụ: `mongodb://localhost:27017/zenith-notes`)
    - `JWT_SECRET`: Thay thế bằng một chuỗi ký tự bí mật, ngẫu nhiên và dài để bảo mật token.
5.  Khởi động máy chủ backend:
    ```bash
    npm start
    ```
    Máy chủ sẽ chạy tại `http://localhost:3001`.

### 2. Chạy Frontend

1.  Sau khi backend đã chạy, hãy mở file `frontend/index.html` trong trình duyệt web của bạn.
2.  Từ đó, bạn có thể điều hướng đến các trang Đăng nhập hoặc Đăng ký.

Khi cả backend và frontend đều đang chạy, bạn có thể truy cập ứng dụng và sử dụng các tính năng đăng ký và đăng nhập.
