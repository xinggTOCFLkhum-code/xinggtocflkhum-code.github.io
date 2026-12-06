/* XING.G — Lịch khai giảng: đọc window.KHAIGIANG (khaigiang-data.js) và hiển thị thẻ lớp, đếm ngược, ưu đãi. */
(function () {
  "use strict";
  var SEC = document.getElementById("khaigiang");
  if (!SEC) return;
  var root = SEC.querySelector(".kg-root");
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var ST = { tuyen: ["Đang tuyển sinh", "ok"], sap: ["Sắp khai giảng", "warn"], du: ["Đã đủ học viên", "full"], khaosat: ["Đang khảo sát", "info"] };
  function money(n) { return (+n || 0).toLocaleString("vi-VN") + "đ"; }
  function dateObj(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][d.getDay()] + ", " + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(); }
  function daysTo(d) { var t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((d - t) / 86400000); }
  function ics(c) {
    var d = dateObj(c.khaiGiang); if (!d) return;
    var hm = (c.gioVN || "18:30–20:30").split(/[–-]/), p = function (n) { return (n < 10 ? "0" : "") + n; };
    var st = function (s) { var x = s.split(":"); var dd = new Date(d); dd.setHours(+x[0] - 7, +x[1], 0); return dd.getFullYear() + p(dd.getMonth() + 1) + p(dd.getDate()) + "T" + p(dd.getHours()) + p(dd.getMinutes()) + "00Z"; };
    var txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//XING.G TOCFL//VI", "BEGIN:VEVENT", "UID:" + c.ma + "@xingg-tocfl-khum.com", "DTSTAMP:" + st(hm[0]), "DTSTART:" + st(hm[0]), "DTEND:" + st(hm[1] || hm[0]), "SUMMARY:Khai giảng lớp " + c.ma + " – XING.G TOCFL", "DESCRIPTION:" + c.ten + " (Google Meet)", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/calendar" })); a.download = c.ma + ".ics"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 800);
  }
  function render() {
    var K = window.KHAIGIANG || { lop: [] }, L = K.lop || [];
    var next = L.filter(function (c) { var d = dateObj(c.khaiGiang); return d && daysTo(d) >= 0 && c.trangThai !== "du"; }).sort(function (a, b) { return dateObj(a.khaiGiang) - dateObj(b.khaiGiang); })[0];
    var open = L.filter(function (c) { return c.trangThai === "tuyen" || c.trangThai === "sap"; }).length;
    var TS = K.tuyenSinh || null, reg = K.dangKy || "#moicafe", ext = K.dangKy ? ' target="_blank" rel="noopener"' : "";
    root.innerHTML =
      (TS ? '<div class="ts-top"><div class="ts-txt"><span class="ts-pill">' + E(TS.nhan) + "</span><h3>" + E(TS.tieuDe) + "</h3><p>" + E(TS.moTa) + '</p><div class="ot-bar"><a class="btn" href="' + reg + '"' + ext + '>💬 Nhắn tin giữ chỗ</a><a class="btn-s" href="#kg-lop">Xem lịch và học phí ↓</a></div></div>' + (TS.poster && TS.poster.length ? '<div class="ts-posters">' + TS.poster.map(function (p, i) { return '<a href="' + E(p) + '" target="_blank" rel="noopener" class="ts-poster"><img src="' + E(p) + '" alt="Ảnh tuyển sinh XING.G ' + (i + 1) + '" loading="lazy" width="825" height="1032"></a>'; }).join("") + "</div>" : "") + "</div>" : "") +
      '<div class="kg-hero" id="kg-lop"><div><span class="kg-k">Khoá mới</span><b>' + (next ? "Lớp " + E(next.ma) + " khai giảng sau " + daysTo(dateObj(next.khaiGiang)) + " ngày" : open + " lớp đang nhận đăng ký") + "</b><span>" + (next ? fmt(dateObj(next.khaiGiang)) + ", " + E(next.ten) : "Lịch học buổi tối, học trực tuyến, lớp nhỏ tối đa 6 người.") + '</span></div><a class="btn kg-cta" href="' + (K.dangKy || "#moicafe") + '"' + (K.dangKy ? ' target="_blank" rel="noopener"' : "") + ">Đăng ký giữ chỗ</a></div>" +
      '<div class="kg-grid">' + L.map(function (c) {
        var d = dateObj(c.khaiGiang), st = ST[c.trangThai] || ST.tuyen, left = Math.max(0, (c.siSo || 0) - (c.daDangKy || 0)), pct = c.siSo ? Math.min(100, Math.round((c.daDangKy || 0) / c.siSo * 100)) : 0;
        return '<article class="kg-card"><header><span class="kg-code">' + E(c.ma) + '</span><span class="kg-st ' + st[1] + '">' + st[0] + "</span></header>" +
          "<h3>" + E(c.ten) + '</h3><div class="kg-lv"><span>' + E(c.tu) + "</span><i>→</i><span>" + E(c.den) + "</span></div>" +
          '<dl><div><dt>Khai giảng</dt><dd>' + (d ? fmt(d) : E(c.khaiGiangChu || "Sẽ thông báo")) + "</dd></div>" +
          "<div><dt>Lịch học</dt><dd>" + E(c.lich) + (c.gioVN ? "<br>" + E(c.gioVN) + " giờ Việt Nam, " + E(c.gioTW) + " giờ Đài Loan" : "") + "</dd></div>" +
          "<div><dt>Thời lượng</dt><dd>" + c.buoi + " buổi, mỗi buổi " + c.phut + " phút</dd></div>" +
          "<div><dt>Giáo trình</dt><dd lang=\"zh-Hant-TW\">" + E(c.giaotrinh) + "</dd></div>" +
          (c.giaoVien ? "<div><dt>Giáo viên</dt><dd>" + E(c.giaoVien) + "</dd></div>" : "") + "</dl>" +
          (c.hocGi && c.hocGi.length ? '<ul class="kg-hoc">' + c.hocGi.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" : "") +
          (c.ghiChu ? '<p class="kg-note">' + E(c.ghiChu) + "</p>" : "") +
          '<div class="kg-seat"><span>Còn ' + left + "/" + c.siSo + ' chỗ</span><span class="bar2"><i style="width:' + pct + '%"></i></span></div>' +
          '<div class="kg-foot"><b class="kg-fee">' + money(c.hocPhi) + "</b>" + (d ? '<button type="button" class="btn-s" data-ics="' + E(c.ma) + '">📅 Thêm vào lịch</button>' : "") + '<a class="btn" href="' + (K.dangKy || "#moicafe") + '"' + (K.dangKy ? ' target="_blank" rel="noopener"' : "") + ">" + (c.trangThai === "du" ? "Đăng ký lớp sau" : "Đăng ký") + "</a></div></article>";
      }).join("") + "</div>" +
      '<div class="kg-info"><div class="hc-box"><h3>Quy định khoá học</h3><ul>' + (K.chinhSach || []).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + '</ul></div><div class="hc-box"><h3>Ưu đãi</h3><ul>' + (K.uuDai || []).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + '</ul><p class="hc-note">Chưa biết nên học lớp nào? Làm <a href="#thitong">thi thử TOCFL tổng hợp</a> hoặc nhắn cô Hạnh để được xếp lớp miễn phí.</p></div></div>';
  }
  root.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-ics]"); if (!b) return;
    var c = (window.KHAIGIANG.lop || []).filter(function (x) { return x.ma === b.getAttribute("data-ics"); })[0]; if (c) ics(c);
  });
  if (window.KHAIGIANG) render();
  else { var s = document.createElement("script"); s.src = "khaigiang-data.js?v=" + Date.now().toString(36).slice(0, 6); s.onload = render; s.onerror = function () { root.innerHTML = '<p class="vl-load">Không tải được lịch khai giảng.</p>'; }; document.head.appendChild(s); }
})();
