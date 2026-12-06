/* ============================================================
   LỊCH KHAI GIẢNG XING.G — cô Hạnh sửa trực tiếp tệp này trên GitHub
   (bấm vào tệp → biểu tượng bút chì → sửa → Commit changes).

   Mỗi lớp là một khối { ... }. Giải thích các mục:
     ma        : mã lớp, ví dụ "XG2702-A1"
     ten       : tên khoá học
     tu, den   : trình độ đầu vào → đầu ra
     giaotrinh : giáo trình dùng
     buoi      : số buổi;  phut : số phút mỗi buổi
     lich      : các buổi trong tuần, ví dụ "Thứ 3 và Thứ 5"
     gioVN, gioTW : giờ học theo Việt Nam và Đài Loan
     khaiGiang : ngày khai giảng dạng "2027-02-16" (năm-tháng-ngày);
                 nếu chưa chốt ngày thì để "" và ghi vào khaiGiangChu
     khaiGiangChu : chữ hiển thị khi chưa có ngày, ví dụ "Tháng 2/2027"
     siSo, daDangKy : sĩ số tối đa, số người đã đăng ký
     hocPhi    : học phí (số, đơn vị đồng)
     trangThai : "tuyen" (đang tuyển) | "sap" (sắp khai giảng) | "du" (đã đủ) | "khaosat" (đang khảo sát)
     giaoVien  : người dạy
     ghiChu    : ghi chú thêm
   ============================================================ */
window.KHAIGIANG = {
  dangKy: "",   // đường dẫn Google Form đăng ký (để trống thì nút Đăng ký mở phần Liên hệ)
  lop: [
    { ma: "XG2702-A1", ten: "Nhập môn: từ con số 0 đến A1", tu: "0", den: "A1 入門級", giaotrinh: "時代華語 / 當代中文課程",
      buoi: 32, phut: 120, lich: "2 buổi tối mỗi tuần (báo lịch cụ thể khi chốt lớp)", gioVN: "18:30–20:30", gioTW: "19:30–21:30",
      khaiGiang: "", khaiGiangChu: "Tháng 2/2027", siSo: 6, daDangKy: 0, hocPhi: 4200000, trangThai: "tuyen", giaoVien: "Cô Ngô Thị Hạnh (吳氏幸)",
      ghiChu: "Học phát âm, pinyin và chú âm theo chuẩn Đài Loan, viết chữ phồn thể." },
    { ma: "XG2702-A2", ten: "Sơ cấp: A1 lên A2", tu: "A1", den: "A2 基礎級", giaotrinh: "時代華語 / 當代中文課程",
      buoi: 32, phut: 120, lich: "2 buổi tối mỗi tuần (báo lịch cụ thể khi chốt lớp)", gioVN: "18:30–20:30", gioTW: "19:30–21:30",
      khaiGiang: "", khaiGiangChu: "Tháng 2/2027", siSo: 6, daDangKy: 0, hocPhi: 4800000, trangThai: "tuyen", giaoVien: "Cô Ngô Thị Hạnh (吳氏幸)",
      ghiChu: "Củng cố ngữ pháp Band A, luyện đề TOCFL Band A." },
    { ma: "XG2702-B1", ten: "Trung cấp: A2 lên B1", tu: "A2", den: "B1 進階級", giaotrinh: "時代華語 / 當代中文課程",
      buoi: 34, phut: 120, lich: "2 buổi tối mỗi tuần (báo lịch cụ thể khi chốt lớp)", gioVN: "18:30–20:30", gioTW: "19:30–21:30",
      khaiGiang: "", khaiGiangChu: "Tháng 2/2027", siSo: 6, daDangKy: 0, hocPhi: 5800000, trangThai: "tuyen", giaoVien: "Cô Ngô Thị Hạnh (吳氏幸)",
      ghiChu: "Luyện đọc hiểu, nghe hội thoại và đề TOCFL Band B." },
    { ma: "XG2703-B2", ten: "Lớp B2 cùng giáo viên Đài Loan", tu: "B1", den: "B2 高階級", giaotrinh: "Tài liệu XING.G Band B",
      buoi: 32, phut: 120, lich: "Đang khảo sát lịch học", gioVN: "", gioTW: "",
      khaiGiang: "", khaiGiangChu: "Dự kiến tháng 3/2027", siSo: 8, daDangKy: 0, hocPhi: 5800000, trangThai: "khaosat", giaoVien: "Giáo viên người Đài Loan",
      ghiChu: "Lớp 6–8 học viên. Mở lớp khi đủ người đăng ký." }
  ],
  chinhSach: [
    "Học trực tuyến qua Google Meet, mỗi lớp tối đa 6 học viên, mỗi buổi 120 phút.",
    "Tặng tài liệu PDF, bài tập và bản ghi buổi học.",
    "Học phí đóng một lần trước buổi học đầu tiên; không hoàn học phí nếu nghỉ giữa khoá. Học viên ký thỏa thuận tham gia khoá học.",
    "Nghỉ các ngày lễ của cả Việt Nam và Đài Loan, buổi nghỉ được học bù sau.",
    "Kết thúc mỗi khoá, nghỉ một tuần rồi khai giảng khoá tiếp theo. Mỗi quý tuyển một đợt mới."
  ],
  uuDai: [
    "Học viên cũ học tiếp cấp sau: giảm 700.000đ và được ưu tiên chọn lịch, giữ chỗ.",
    "Giới thiệu bạn cùng học: cả hai được giảm 200.000đ."
  ]
};
