# Website L'amour Classic

Website tiệm bánh L'amour Classic, dựng bằng HTML, CSS và một ít JavaScript.

Thiết kế: [Figma](https://www.figma.com/design/GShFZUPH8YG4sIxERWZBMk/Website_Lamour_Classic?node-id=2001-16)

## Cách xem

Tải dự án về, mở file `index.html` bằng trình duyệt. Không cần cài đặt gì thêm. Phông chữ và bản đồ cần có mạng.

## Cấu trúc thư mục

```
index.html            Trang chủ, mở file này để xem web
pages/
  products/           Danh sách bánh, chi tiết từng loại bánh, tìm kiếm
  orders/             Giỏ hàng, thông tin giao hàng, thanh toán, theo dõi đơn
  account/            Đăng nhập, đăng ký, quên mật khẩu, hồ sơ,
                      lịch sử mua hàng, địa chỉ, yêu thích
  info/               Giới thiệu, blog, liên hệ, hỗ trợ khách hàng
css/
  reset.css           Xóa kiểu mặc định của trình duyệt
  style.css           Kiểu dáng của toàn bộ website
js/
  cart.js             Giỏ hàng, lưu trong trình duyệt
  menu.js             Đóng mở menu trên điện thoại
assets/
  images/             Logo, banner, ảnh nền
  images/products/    Ảnh các loại bánh
  icons/              Biểu tượng
```

## Phần chưa hoạt động thật

Website chưa có máy chủ, nên đăng nhập, đăng ký, gửi phản hồi, gửi email và đặt hàng mới chỉ là giao diện mẫu.

## Quy trình làm việc

1. Mỗi phần việc làm trên một nhánh riêng tạo từ `main`, ví dụ `feature/mobile-menu`.
2. Mỗi commit một việc. Mẫu: `feat: thêm header`, `fix: sửa giá bánh`, `docs: cập nhật README`.
3. Kiểm tra link, ảnh, giá và thông tin liên hệ rồi mới gộp vào `main`.
