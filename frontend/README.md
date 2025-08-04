# Zenith Notes - Hướng dẫn Chỉnh sửa và Tùy chỉnh

Chào mừng bạn đến với Zenith Notes! Ứng dụng này là một ứng dụng Full-Stack được xây dựng bằng React, TypeScript, Node.js, Express, và MongoDB.

## Cấu trúc Dự án

Dự án được chia thành hai phần chính:

- `frontend`: Chứa toàn bộ mã nguồn của giao diện người dùng, được xây dựng bằng React, TypeScript và Tailwind CSS.
  - `components`: Các thành phần giao diện có thể tái sử dụng.
  - `pages`: Các trang chính của ứng dụng (HomePage, LoginPage, QuickNotePage, v.v.).
  - `contexts`: Quản lý trạng thái toàn cục của ứng dụng (theme, ngôn ngữ, authentication).
  - `lib`: Các hàm tiện ích, bao gồm cả hàm để gọi API.
  - `locales`: Các file JSON cho đa ngôn ngữ.

- `backend`: Chứa máy chủ API được xây dựng bằng Node.js và Express.
  - `models`: Định nghĩa các schema cho MongoDB bằng Mongoose (User, QuickNote, v.v.).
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

Frontend được thiết kế để chạy trực tiếp từ file `index.html` gốc trong một môi trường máy chủ file đơn giản. Bạn có thể sử dụng các công cụ như extension `Live Server` trong VS Code.

1. Mở thư mục dự án trong VS Code.
2. Cài đặt extension `Live Server` nếu bạn chưa có.
3. Chuột phải vào file `index.html` (tệp ở thư mục gốc của dự án) và chọn "Open with Live Server".

Khi cả backend và frontend đều đang chạy, bạn có thể truy cập ứng dụng và sử dụng các tính năng đăng ký, đăng nhập và quản lý ghi chú của mình. Dữ liệu sẽ được lưu trữ vĩnh viễn trong cơ sở dữ liệu MongoDB của bạn.

## Tùy chỉnh

Việc tùy chỉnh giao diện được thực hiện bằng cách chỉnh sửa các file component `.tsx` trong thư mục `frontend/` (ví dụ: `frontend/components`, `frontend/pages`) bằng cách sử dụng JSX và các class của Tailwind CSS. Logic xử lý dữ liệu giờ đây sẽ bao gồm các cuộc gọi đến API backend bằng cách sử dụng hàm `authenticatedFetch` trong `frontend/lib/api.ts`.
