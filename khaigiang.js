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
      (TS ? '<div class="ts-top"><div class="ts-txt"><span class="ts-pill">' + E(TS.nhan) + "</span><h3>" + E(TS.tieuDe) + "</h3><p>" + E(TS.moTa) + '</p><div class="ot-bar"><button type="button" class="btn" data-dk="">📝 Đăng ký giữ chỗ</button><a class="btn-s" href="' + reg + '"' + ext + '>💬 Nhắn tin Facebook</a><a class="btn-s" href="#kg-lop">Xem lịch và học phí ↓</a></div></div>' + (TS.poster && TS.poster.length ? '<div class="ts-posters">' + TS.poster.map(function (p, i) { return '<a href="' + E(p) + '" target="_blank" rel="noopener" class="ts-poster"><img src="' + E(p) + '" alt="Ảnh tuyển sinh XING.G ' + (i + 1) + '" loading="lazy" width="825" height="1032"></a>'; }).join("") + "</div>" : "") + "</div>" : "") +
      '<div class="kg-hero" id="kg-lop"><div><span class="kg-k">Khoá mới</span><b>' + (next ? "Lớp " + E(next.ma) + " khai giảng sau " + daysTo(dateObj(next.khaiGiang)) + " ngày" : open + " lớp đang nhận đăng ký") + "</b><span>" + (next ? fmt(dateObj(next.khaiGiang)) + ", " + E(next.ten) : "Lịch học buổi tối, học trực tuyến, lớp nhỏ tối đa 6 người.") + '</span></div><button type="button" class="btn kg-cta" data-dk="' + (next ? E(next.ma) : "") + '">Đăng ký giữ chỗ</button></div>' +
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
          '<div class="kg-foot"><b class="kg-fee">' + money(c.hocPhi) + "</b>" + (d ? '<button type="button" class="btn-s" data-ics="' + E(c.ma) + '">📅 Thêm vào lịch</button>' : "") + '<button type="button" class="btn" data-dk="' + E(c.ma) + '">' + (c.trangThai === "du" ? "Đăng ký lớp sau" : "Đăng ký") + "</button></div></article>";
      }).join("") + "</div>" +
      '<div class="kg-info"><div class="hc-box"><h3>Quy định khoá học</h3><ul>' + (K.chinhSach || []).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + '</ul></div><div class="hc-box"><h3>Ưu đãi</h3><ul>' + (K.uuDai || []).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + '</ul><p class="hc-note">Chưa biết nên học lớp nào? Làm <a href="#thitong">thi thử TOCFL tổng hợp</a> hoặc nhắn cô Hạnh để được xếp lớp miễn phí.</p></div></div>';
  }

  /* ---------- form đăng ký: gửi về Google Trang tính (tab Feedback) qua máy chủ tài khoản ---------- */
  function me() { try { return JSON.parse(localStorage.getItem("xingg-user") || "null"); } catch (e) { return null; } }
  function ensureCss() {
    if (document.getElementById("kg-modal-css")) return;
    var st = document.createElement("style"); st.id = "kg-modal-css"; st.textContent = '.kg-modal{position:fixed;inset:0;z-index:2147483000;background:rgba(20,12,12,.55);display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;-webkit-overflow-scrolling:touch}\n.kg-form{position:relative;box-sizing:border-box;margin:auto;width:min(520px,100%);background:var(--surface,#fff);color:var(--ink,#1e1715);border-radius:20px;padding:22px clamp(16px,4vw,26px);display:grid;gap:12px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:var(--f-body,system-ui,sans-serif)}\n.kg-form h3{margin:0;font-size:1.3rem;font-weight:800}\n.kg-form label{display:grid;gap:4px;font-size:.85rem;font-weight:600}\n.kg-form input,.kg-form select,.kg-form textarea{box-sizing:border-box;width:100%;font:500 1rem var(--f-body,system-ui,sans-serif);padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:10px;background:var(--bg,#faf8f6);color:var(--ink,#1e1715)}\n.kg-form .btn{background:var(--jade,#982A2B);color:#fff;border:0;border-radius:999px;padding:10px 20px;font-weight:700;cursor:pointer}\n.kg-form .btn-s{border-radius:999px;padding:8px 16px;cursor:pointer}\n.kg-form .ko-px{position:absolute;top:8px;right:12px;border:0;background:none;font-size:1.5rem;line-height:1;color:var(--muted,#777);cursor:pointer}\n.kg-form .ot-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}\n.kg-err{margin:0;color:#B3261E;font-weight:600;font-size:.9rem}.kg-ok{text-align:center;display:grid;gap:8px;justify-items:center}.kg-ok p{margin:0;color:var(--muted,#666)}.kg-ok .ot-big{font-size:3rem}\nhtml.kg-lock,html.kg-lock body{overflow:hidden}';
    document.head.appendChild(st);
  }
  function openForm(ma) {
    ensureCss();
    var K = window.KHAIGIANG || { lop: [] }, L = K.lop || [], u = me() || {};
    var dlg = document.createElement("div"); dlg.className = "kg-modal"; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-label", "Đăng ký lớp học");
    dlg.innerHTML = '<form class="kg-form" novalidate><button type="button" class="ko-px" data-x aria-label="Đóng">×</button><h3>Đăng ký giữ chỗ</h3><p class="hc-note" style="margin:0">Điền thông tin, cô Hạnh sẽ liên hệ qua Zalo hoặc điện thoại để xác nhận lớp và hướng dẫn đóng học phí.</p>' +
      '<label>Lớp muốn học *<select name="lop" required>' + L.map(function (c) { return '<option value="' + E(c.ma) + '"' + (c.ma === ma ? " selected" : "") + ">" + E(c.ma) + ": " + E(c.ten) + (c.khaiGiang ? " (khai giảng " + c.khaiGiang.split("-").reverse().join("/") + ")" : "") + "</option>"; }).join("") + '<option value="Chưa biết">Chưa biết, nhờ cô xếp lớp</option></select></label>' +
      '<label>Họ và tên *<input name="ten" required maxlength="80" autocomplete="name" value="' + E(u.u || "") + '"></label>' +
      '<label>Số điện thoại hoặc Zalo *<input name="sdt" required maxlength="30" inputmode="tel" autocomplete="tel" placeholder="Ví dụ: 0912 345 678"></label>' +
      '<label>Email<input name="email" type="email" maxlength="120" autocomplete="email" value="' + E(u.email || "") + '"></label>' +
      '<label>Trình độ hiện tại<select name="tdo"><option>Chưa học tiếng Trung</option><option>Đã học một chút</option><option>Khoảng A1</option><option>Khoảng A2</option><option>Khoảng B1</option><option>Đã có chứng chỉ TOCFL</option></select></label>' +
      '<label>Ghi chú (giờ rảnh, mục tiêu, câu hỏi…)<textarea name="note" rows="3" maxlength="1000"></textarea></label>' +
      '<p class="kg-err" role="alert" hidden></p><div class="ot-bar"><button type="submit" class="btn">Gửi đăng ký</button><button type="button" class="btn-s" data-x>Huỷ</button></div></form>';
    document.body.appendChild(dlg); document.documentElement.classList.add("kg-lock");
    var close = function () { dlg.remove(); document.documentElement.classList.remove("kg-lock"); };
    var f = dlg.querySelector("form");
    setTimeout(function () { var i = f.querySelector(u.u ? '[name="sdt"]' : '[name="ten"]'); if (i) i.focus(); }, 30);
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg || ev.target.closest("[data-x]")) close(); });
    dlg.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(); });
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
      var err = f.querySelector(".kg-err");
      if (!d.ten || d.sdt.replace(/\D/g, "").length < 8) { err.textContent = "Bạn điền họ tên và số điện thoại hoặc Zalo (ít nhất 8 số) nhé."; err.hidden = false; return; }
      if (!window.XINGG_API) { err.innerHTML = 'Web chưa kết nối máy chủ. Bạn nhắn tin cho cô qua <a href="' + E((window.KHAIGIANG || {}).dangKy || "#moicafe") + '" target="_blank" rel="noopener">Facebook</a> nhé.'; err.hidden = false; return; }
      var btn = f.querySelector('[type="submit"]'); btn.disabled = true; btn.textContent = "Đang gửi…"; err.hidden = true;
      var msg = "ĐĂNG KÝ LỚP " + d.lop + "\nHọ tên: " + d.ten + "\nSĐT/Zalo: " + d.sdt + (d.email ? "\nEmail: " + d.email : "") + "\nTrình độ: " + d.tdo + (d.note ? "\nGhi chú: " + d.note : "");
      fetch(window.XINGG_API, { method: "POST", body: JSON.stringify({ action: "feedback", type: "Đăng ký lớp " + d.lop, rating: "", message: msg, name: d.ten, email: d.email, token: (me() || {}).token || "", page: "khaigiang" }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.error || "Có lỗi xảy ra.");
          try { localStorage.setItem("xingg-dk-" + d.lop, String(Date.now())); } catch (e) {}
          f.innerHTML = '<div class="kg-ok"><div class="ot-big">🎉</div><h3>Đã gửi đăng ký lớp ' + E(d.lop) + "</h3><p>Cô Hạnh sẽ liên hệ với bạn qua số " + E(d.sdt) + ' trong 1–2 ngày. Muốn được trả lời nhanh hơn, bạn nhắn thêm cho cô qua Facebook.</p><div class="ot-bar" style="justify-content:center"><a class="btn" href="' + E((window.KHAIGIANG || {}).dangKy || "#moicafe") + '" target="_blank" rel="noopener">💬 Nhắn tin Facebook</a><button type="button" class="btn-s" data-x>Đóng</button></div></div>';
        })
        .catch(function (e) { btn.disabled = false; btn.textContent = "Gửi đăng ký"; err.textContent = "Chưa gửi được: " + e.message + " Bạn thử lại hoặc nhắn tin cho cô qua Facebook."; err.hidden = false; });
    });
  }
  root.addEventListener("click", function (ev) {
    var dk = ev.target.closest("[data-dk]"); if (dk) { openForm(dk.getAttribute("data-dk")); return; }
    var b = ev.target.closest("[data-ics]"); if (!b) return;
    var c = (window.KHAIGIANG.lop || []).filter(function (x) { return x.ma === b.getAttribute("data-ics"); })[0]; if (c) ics(c);
  });
  if (window.KHAIGIANG) render();
  else { var s = document.createElement("script"); s.src = "khaigiang-data.js?v=" + Date.now().toString(36).slice(0, 6); s.onload = render; s.onerror = function () { root.innerHTML = '<p class="vl-load">Không tải được lịch khai giảng.</p>'; }; document.head.appendChild(s); }
})();
