/* ============================================================
   TUYỂN SINH & LỊCH KHAI GIẢNG XING.G — cô Hạnh sửa trực tiếp tệp này trên GitHub
   (bấm vào tệp → biểu tượng bút chì → sửa → Commit changes).

   Mỗi lớp là một khối { ... }:
     ma        : mã lớp, ví dụ "XG2702-A1"
     ten       : tên khoá học;  tu, den : trình độ đầu vào → đầu ra
     giaotrinh : giáo trình;  buoi : số buổi;  phut : phút mỗi buổi
     lich      : các buổi trong tuần;  gioVN, gioTW : giờ học (giờ Đài Loan = giờ Việt Nam + 1 tiếng)
     khaiGiang : ngày khai giảng "năm-tháng-ngày", ví dụ "2027-02-18"
     siSo, daDangKy : sĩ số tối đa và số người đã đăng ký (cập nhật để web hiện số chỗ còn lại)
     hocPhi    : học phí (đồng);  trangThai : "tuyen" | "sap" | "du" | "khaosat"
     giaoVien  : người dạy (để trống thì không hiện);  hocGi : các ý "lớp học gì";  ghiChu : ghi chú
   ============================================================ */
window.KHAIGIANG = {
  dangKy: "https://www.facebook.com/share/1Cg684BXvg/",   // trang Facebook của cô: dùng cho nút "Nhắn tin Facebook" (nút Đăng ký mở form ngay trên web)
  tuyenSinh: {
    nhan: "Tuyển sinh tháng 2 và 3/2027",
    tieuDe: "Lớp tiếng Trung sơ cấp 0 → A2 và trung cấp B1, B2",
    moTa: "Luyện thi TOCFL, chữ phồn thể, pinyin chuẩn khẩu âm Đài Loan. Học qua Google Meet, giờ Việt Nam (giờ Đài Loan +1 tiếng), 120 phút mỗi buổi, tối đa 6 bạn mỗi lớp (lớp B2 6–8 bạn).",
    poster: ["tuyensinh-1.webp", "tuyensinh-2.webp", "tuyensinh-3.webp", "tuyensinh-4.webp"]
  },
  lop: [
    { ma: "XG2702-A1", ten: "Sơ cấp: từ con số 0 đến A1", tu: "0", den: "A1 入門級", giaotrinh: "時代華語 / 當代中文課程",
      buoi: 32, phut: 120, lich: "Thứ 2 và Thứ 5", gioVN: "18:30–20:30", gioTW: "19:30–21:30",
      khaiGiang: "2027-02-18", siSo: 6, daDangKy: 0, hocPhi: 4200000, trangThai: "tuyen", giaoVien: "Cô Ngô Thị Hạnh (吳氏幸)",
      hocGi: ["Phát âm, pinyin và chú âm chuẩn Đài Loan", "Viết chữ phồn thể đúng nét", "Từ vựng, ngữ pháp và đề TOCFL Band A"], ghiChu: "" },
    { ma: "XG2702-A2", ten: "Sơ cấp: A1 lên A2", tu: "A1", den: "A2 基礎級", giaotrinh: "時代華語 / 當代中文課程",
      buoi: 32, phut: 120, lich: "Thứ 2 và Thứ 5", gioVN: "20:30–22:30", gioTW: "21:30–23:30",
      khaiGiang: "2027-02-22", siSo: 6, daDangKy: 0, hocPhi: 4800000, trangThai: "tuyen", giaoVien: "Cô Ngô Thị Hạnh (吳氏幸)",
      hocGi: ["Củng cố ngữ pháp Band A", "Nghe, nói tình huống đời sống ở Đài Loan", "Luyện đề TOCFL Band A"], ghiChu: "" },
    { ma: "XG2703-B1", ten: "Trung cấp: A2 lên B1", tu: "A2", den: "B1 進階級", giaotrinh: "時代華語 / 當代中文課程",
      buoi: 34, phut: 120, lich: "Thứ 4 và Thứ 7", gioVN: "18:30–20:30", gioTW: "19:30–21:30",
      khaiGiang: "2027-03-10", siSo: 6, daDangKy: 0, hocPhi: 5800000, trangThai: "tuyen", giaoVien: "Cô Ngô Thị Hạnh (吳氏幸)",
      hocGi: ["Đọc hiểu, nghe hội thoại Band B", "Từ vựng và ngữ pháp trung cấp", "Luyện đề TOCFL Band B"], ghiChu: "" },
    { ma: "XG2703-B2", ten: "Chinh phục TOCFL B2", tu: "B1", den: "B2 高階級", giaotrinh: "Tài liệu XING.G Band B",
      buoi: 32, phut: 120, lich: "Thứ 3 và Thứ 6", gioVN: "18:30–20:30", gioTW: "19:30–21:30",
      khaiGiang: "2027-03-09", siSo: 8, daDangKy: 0, hocPhi: 5800000, trangThai: "tuyen", giaoVien: "",
      hocGi: ["Đọc hiểu bài dài: báo chí, khoa học, văn hóa", "Từ vựng và ngữ pháp Band B trọng tâm", "Luyện đề TOCFL Band B, chữa đề chi tiết", "Miễn phí tài liệu PDF, bài tập, video ghi hình"], ghiChu: "Trung cao cấp, lớp 6–8 học viên, khoảng 181.000đ mỗi buổi." }
  ],
  chinhSach: [
    "Học trực tuyến qua Google Meet, 120 phút mỗi buổi; lớp sơ cấp tối đa 6 học viên, lớp B2 6–8 học viên.",
    "Giờ học tính theo giờ Việt Nam (giờ Đài Loan +1 tiếng).",
    "Miễn phí tài liệu PDF, bài tập và video ghi hình buổi học.",
    "Học phí đóng một lần trước buổi học đầu tiên. Không hoàn phí nếu nghỉ giữa khóa.",
    "Nghỉ các ngày lễ của cả Việt Nam và Đài Loan, buổi nghỉ được học bù sau."
  ],
  uuDai: [
    "Học viên cũ lên cấp: giảm 700.000đ và được ưu tiên chọn lịch.",
    "Giới thiệu bạn cùng học: mỗi người giảm 200.000đ."
  ]
};
