# GM74 – Đồng bộ hồ sơ giám sát (bản thử nghiệm)
**Không triển khai production.** Mã v51 chỉ bật phần mới khi URL có `profile-pilot=1`. Không merge hoặc chạy SQL vào dự án HOP-TAC đang hoạt động trước khi Giám đốc duyệt kiểm thử.

## Phạm vi
- Chỉ tên và địa bàn của giám sát đã tồn tại, theo tổ chức và mã giám sát. Quản lý được cấp quyền ghi, giám sát chỉ đọc hồ sơ của mình.
- Không truyền PIN, CCCD, ảnh, số điện thoại, khách hàng, doanh số, lương hay bản ghi phân quyền. Không tạo hoặc xóa tài khoản giám sát từ pilot.
- Dùng phiên Supabase của v51 đã được xác thực và có gm71_members. Cấp quyền bằng mã nhân viên, không phụ thuộc Gmail là giai đoạn tiếp theo; **chưa thực hiện trong pilot**.
- Hàng chờ lưu cùng giao dịch IndexedDB khi quản lý chỉnh hồ sơ đã liên kết. Mất mạng giữ nguyên hàng chờ; gửi lại khi app có mạng và mở. Nếu chưa liên kết, gửi hồ sơ nguồn lần đầu bằng nút riêng sau khi xác thực.
- Bản máy chủ có revision; cập nhật có điều kiện, xung đột giữ lại bản cục bộ để quản lý đối chiếu. Không có thao tác tự xóa. Bản tên/địa bàn cũ được giữ cục bộ khi nhận bản mới.
- Kiểm tra cùng các chu kỳ v51: mở app, trở lại màn hình, có mạng, gửi ngay sau lưu, chu kỳ 3 phút đang mở. Không chạy nền khi app bị đóng. Bản Supabase chấm công/văn bản hiện tại giữ nguyên.

## Kiểm thử bắt buộc trên staging
1. Tạo môi trường Supabase riêng có schema gm71_members và chính sách thành viên tương đương; dùng dữ liệu giả. Chạy SQL gm74 chỉ trên staging. Dùng nguồn v51 nhánh này, đổi endpoint/key publishable sang staging; không dùng khóa service_role trong trình duyệt.
2. Tạo quản lý A, giám sát A và quản lý B ở tổ chức khác bằng danh tính thử nghiệm được cấp quyền; kiểm tra RLS: không đăng nhập không đọc được, sale không đọc, SUP chỉ đọc chính mình, quản lý B không xem/sửa tổ chức A, không ai được DELETE. Xác minh PATCH sai revision không ghi đè.
3. Hai trình duyệt dùng một quản lý A; thiết bị nguồn chọn đúng hồ sơ thử nghiệm (ví dụ đổi C thành Thùy), liên kết rồi gửi tên/địa bàn lần đầu; thiết bị nhận mở lại app hoặc bấm Kiểm tra hồ sơ; tên đổi, PIN và các trường khác không đổi.
4. Ngắt mạng, lưu tên mới, đóng/mở và kiểm tra hàng chờ; có mạng và phiên xác thực thì tự gửi. Kiểm tra không báo đã gửi khi máy chủ lỗi.
5. Sửa cùng hồ sơ từ hai máy; xác minh xung đột giữ bản cục bộ, không xóa hàng chờ, không ghi đè bản máy chủ.
6. Kiểm tra không ảnh hưởng chấm công, văn bản, hồ sơ, lương, danh sách giám sát, giao diện iPhone/tablet. Kiểm tra mức egress trước/sau.
7. Sao lưu có mã hóa từ thiết bị nguồn trước khi chọn triển khai thật; chốt phương thức xác thực không cần Gmail (cấp tài khoản qua quản trị viên hoặc mã kích hoạt một lần, xác thực phía máy chủ; không dùng PIN mặc định/public làm thông tin xác thực trực tuyến). Trình Giám đốc duyệt trước khi nâng cấp.

## Kiểm tra đã thực hiện
`node --check` cho script đã sửa; `node gm74-profile-pilot.test.cjs` kiểm tra 12 tình huống quyết định đồng bộ và giới hạn payload. Chưa chạy SQL trên database staging, chưa có tài khoản test backend hay thử hai máy thật, chưa chứng minh toàn bộ quy trình.
