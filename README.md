# Website L'amour Classic

Website tiệm bánh L'amour Classic, dựng bằng HTML, CSS và một ít JavaScript.

Thiết kế: [Figma](https://www.figma.com/design/GShFZUPH8YG4sIxERWZBMk/Website_Lamour_Classic?node-id=2001-16)

## Cách xem

Tải dự án về, mở file `index.html` bằng trình duyệt. Không cần cài đặt gì thêm. Phông chữ và bản đồ cần có mạng.

## Cấu trúc thư mục

```
index.html            Trang chủ, mở file này để xem web
404.html              Trang báo lỗi khi gõ sai đường dẫn (GitHub Pages tự dùng)
pages/
  products/           Danh sách bánh, chi tiết từng loại bánh, tìm kiếm
  orders/             Giỏ hàng, thông tin giao hàng, phương thức thanh toán,
                      xác nhận đơn, chuyển khoản, chi tiết và theo dõi đơn
  account/            Đăng nhập, đăng ký, quên và đổi mật khẩu,
                      hồ sơ, lịch sử mua hàng, địa chỉ, yêu thích
  info/               Giới thiệu, blog, bài viết, liên hệ, hỗ trợ khách hàng,
                      chính sách bảo mật, điều khoản mua hàng
css/
  reset.css           Xóa kiểu mặc định của trình duyệt
  style.css           Kiểu dáng của toàn bộ website
js/
  cart.js             Giỏ hàng, lưu trong trình duyệt
  orders.js           Đặt hàng, lịch sử, chi tiết và theo dõi đơn
  account.js          Hồ sơ, địa chỉ, yêu thích, đổi mật khẩu
  products.js         Lọc và phân trang danh sách bánh
  menu.js             Đóng mở menu trên điện thoại
  newsletter.js       Ô đăng ký nhận tin cuối trang
assets/
  images/             Logo, banner, ảnh nền
  images/products/    Ảnh các loại bánh
  icons/              Biểu tượng
```

## Phần chưa hoạt động thật

Website chưa có máy chủ, nên đăng nhập, đăng ký, đổi mật khẩu, gửi phản hồi, gửi email, nhận tin và thanh toán mới chỉ là giao diện mẫu. Giỏ hàng, đơn hàng, địa chỉ, hồ sơ và bánh yêu thích chỉ lưu trong trình duyệt đang dùng, tiệm không nhận được đơn.

## Điền số tài khoản ngân hàng

Mở `js/orders.js`, tìm `var BANK` ở đầu file và điền `name` (tên ngân hàng), `number` (số tài khoản), `owner` (chủ tài khoản). Khi chưa điền đủ, trang chuyển khoản sẽ báo khách chờ và liên hệ tiệm.

## Quy trình làm việc

1. Mỗi phần việc làm trên một nhánh riêng tạo từ `main`, ví dụ `feature/mobile-menu`.
2. Mỗi commit một việc. Mẫu: `feat: thêm header`, `fix: sửa giá bánh`, `docs: cập nhật README`.
3. Kiểm tra link, ảnh, giá và thông tin liên hệ rồi mới gộp vào `main`.
