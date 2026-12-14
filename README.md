# Website L'amour Classic

Website tiệm bánh L'amour Classic, dựng bằng HTML và CSS.

Thiết kế: [Figma](https://www.figma.com/design/GShFZUPH8YG4sIxERWZBMk/Website_Lamour_Classic?node-id=2001-16)

## Cấu trúc thư mục

```
index.html       Trang chủ
css/reset.css    Xóa kiểu mặc định của trình duyệt
css/style.css    Kiểu dáng chính
assets/images/   Ảnh xuất từ Figma
assets/fonts/    Font chữ
```

## Quy trình làm việc

1. Nhánh `main` luôn là bản chạy được, không code trực tiếp trên `main`.
2. Mỗi phần việc làm trên một nhánh riêng, ví dụ `feature/header-footer`.
3. Commit nhỏ, mỗi commit một việc. Mẫu: `feat: thêm header`, `fix: sửa giá bánh`, `style: chỉnh khoảng cách`, `docs: cập nhật README`.
4. Đẩy nhánh lên GitHub, mở Pull Request, xem lại rồi mới gộp vào `main`.

Trước khi gộp, kiểm tra:

- [ ] Giống thiết kế Figma
- [ ] Link và ảnh không bị lỗi
- [ ] Nội dung (giá, email, số điện thoại, địa chỉ) thống nhất giữa các trang

## Kế hoạch

- [ ] Header và footer
- [ ] Trang chủ
- [ ] Sản phẩm và chi tiết sản phẩm
- [ ] Giới thiệu, tin tức, liên hệ
- [ ] Đặt hàng và thanh toán
- [ ] Đăng nhập, đăng ký, hồ sơ
