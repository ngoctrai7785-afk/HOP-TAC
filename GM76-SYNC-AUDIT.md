# GM76 – Rà soát toàn bộ điểm ghi dữ liệu Global Manager
Nguồn: v51.html main blob c88fa909ef492b1ea4a75e7b2d1dc1ac055c7572; 67 dòng chứa lời gọi hoặc định nghĩa các hàm lưu chính. Đây không phải 67 tính năng độc lập. Không đổi main, không đổi Supabase.

## Danh mục
| Nhóm | Thao tác nghiệp vụ | Điểm ghi | Hiện trạng online V51 | Yêu cầu backend |
|---|---|---|---|---|
| Nhân sự | thêm/sửa, kích hoạt, tạm ngưng, chuyển đội | profiles18/record18; manager15, sup.11, 5s.demo.profile, teams15, 5s.index11 | cục bộ | phân quyền theo org, cấp dưới; PIN băm ở server, không đồng bộ PIN/CCCD trong payload chung |
| Chấm công | đầu/cuối ca, check-in/out, sửa lượt gặp, GPS, ngày nghỉ | attendance51, persist, disk17; shifts/mgr13/supshift11/5s-off | ca đầu/cuối có mã cloud; ảnh và các cập nhật khác cục bộ | revision theo ca, đồng bộ phần thay đổi, ảnh riêng |
| Khách hàng/hợp đồng | thêm/sửa, trùng khách, dùng thử, ký, bổ sung chứng từ, ghi nhận DS, hủy | save8, profiles18, record18, dispatchSave73; 5s.sales.* | nội dung văn bản hợp đồng có hàng chờ; hồ sơ cục bộ | delta từng khách/hợp đồng, ID ổn định, chống trùng; không gửi toàn mảng |
| Lịch công tác/công tác phí | lưu nháp, gửi, duyệt, từ chối, bổ sung, nhận chi, khóa | save8, mutatePlan47, dispatchSave73 | nội dung gửi có hàng chờ; trạng thái cục bộ | trạng thái server, quyền duyệt và CAS |
| Báo cáo | gửi, sửa/bổ sung, ý kiến phê duyệt, phản hồi | key12/reports.11; dispatchSave73, record18, write11 | văn bản gửi có hàng chờ; phản hồi/trạng thái cục bộ | ID báo cáo, revision, recipient ACL |
| Đề xuất | gửi, sửa, chuyển cấp, phê duyệt, trả lại, tệp | dx13/dispatchSave73/record18 | văn bản gửi có hàng chờ; file/quy trình duyệt cục bộ | trạng thái từ server; file tải riêng và xác nhận |
| Kế hoạch | giao việc, tiếp nhận, gửi kết quả, duyệt quản lý/GĐ | work27, dispatchSave73, record18 | văn bản có hàng chờ; trạng thái cục bộ | người được giao, revision, server role checks; GĐ hiện chưa có cloud member |
| Thông báo | gửi, đọc/đã xem | notice70.*, dispatchSave73 | nội dung có hàng chờ; trạng thái đọc cục bộ | thông báo recipient-only, trạng thái đọc riêng |
| Lương/thưởng | chính sách, KPI, đối soát, chốt, thăng bậc, thanh toán và ghi hủy | policy37, months35, close35, levels35, pay34, salaryPaid45; salaryTxn45, profiles18 | cục bộ | không tin lương do client tự tính; quyền, giao dịch atomic, sổ bất biến, không ghi đè xác nhận |
| Tài liệu, ảnh, chữ ký | upload/thêm/bỏ file hoặc gắn kết với nghiệp vụ | IndexedDB items / payload đính kèm | cục bộ | storage riêng, checksum, URL có quyền, nén; không đưa base64 vào bản tin |
| Sao lưu/khôi phục | xuất mã hóa, nhập thay thế | export17/import17/exportFull49/importFull49 | cục bộ | không tự truyền toàn bộ bản sao; yêu cầu xác nhận và đối chiếu trước nhập cloud |

## Thay đổi GM76
Nhánh audit opt-in bằng `?audit-sync=1`. Ghi dấu dữ liệu thay đổi trong cùng giao dịch IndexedDB tại 4 đường ghi: commit18 (bao gồm disk17/profiles18/record18/write11/save8), mutatePlan47, attendance51, salaryTxn45. So sánh dữ liệu cũ/mới, bỏ qua giá trị không đổi, coalescing theo tài khoản và kho nguồn. Dấu chỉ có loại, khóa nguồn, mã người thao tác, thời điểm, ID thay đổi; không có payload, PIN, CCCD, hình ảnh, lương. Không gọi API mới và không tự xóa. Không đánh dấu khóa phiên, cài đặt cá nhân, cache đồng bộ, dữ liệu demo khi chưa đăng nhập hoặc chế độ xem hỗ trợ. Fallback không có IndexedDB chặn ghi nghiệp vụ ở chế độ audit để tránh dấu hàng chờ không atomic. Các thao tác lưu tệp ở DB riêng và khôi phục toàn bộ bypass journal cố ý: thiết kế luồng riêng, không tự động gửi.
Lưu ý: save17/save8 cũ còn có chỗ trả về thành công trước khi IndexedDB commit; cần chuyển các nút này thành await trước khi phát hành. Dấu GM76 không phải hàng đợi dữ liệu gửi thật. Việc đồng bộ hiện chưa hoàn chỉnh.

## Cơ chế mục tiêu
1. Xác thực thiết bị một lần bằng mã ngẫu nhiên được quản lý cấp, có thu hồi và giới hạn quyền; không dùng PIN mặc định hoặc tên để truy cập cloud; không cần Gmail riêng.
2. Giao dịch local ghi dữ liệu + outbox bền vững, serialize theo từng thực thể, ID sự kiện idempotent và revision; gom khi người dùng sửa liên tiếp. Chỉ đánh dấu đã gửi khi server xác nhận.
3. Khi có Internet: gửi ngay lúc commit; nếu offline giữ hàng chờ, thử lại khi có mạng hoặc app mở. Không yêu cầu app biết Wi-Fi nếu trình duyệt không hỗ trợ; Internet đủ dùng.
4. Server xác thực theo tổ chức, người được quản lý, quyền duyệt; RLS; cập nhật dữ liệu/phiên bản và phát một tín hiệu realtime riêng tư cho người được quyền. Tín hiệu chỉ nói phiên bản thay đổi, không có nội dung nhạy cảm. Máy đang mở pull phần delta một lần; máy đóng/đứt kết nối pull theo cursor khi vào lại. Không polling toàn bộ dữ liệu 5 giây.
5. Tệp/media lưu riêng, có checksum và không tự gửi nếu còn nháp; phép xóa/cancel kiểm tra quyền và giữ audit lịch sử. Tránh echo khi áp dụng remote.
6. Kiểm thử máy giả có mạng/mất mạng, thao tác chéo vai trò, nhiều thiết bị cùng chỉnh, retry và trùng event, quyền xóa, báo cáo lương/chứng từ và dung lượng egress. Không đưa vào main trước khi thử nghiệm thực tế.

## Xác minh
Đã kiểm tra cú pháp Node cho 4 khối script bị chỉnh, bộ test 23 khóa nghiệp vụ và 9 khóa loại trừ, dữ liệu không đổi, metadata không chứa giá trị thô, cache chỉ cập nhật sau commit giả lập, guard chế độ xem. Chưa test browser/IndexedDB thực, realtime, API phân quyền đa vai trò hoặc tablet-điện thoại; chưa phát hành.
