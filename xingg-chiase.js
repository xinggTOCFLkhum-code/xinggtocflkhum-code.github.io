/* XING.G — Thành tích & Trao đổi: đăng bài kèm ảnh/PDF, bình luận, chúc mừng */
(function () {
  "use strict";
  var root = document.getElementById("chiase");
  if (!root) return;
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var KIND = { thanhtich: "Thành tích TOCFL", hoidap: "Hỏi đáp", chiase: "Chia sẻ" };
  var MAXF = 3, MAXB = 5 * 1024 * 1024;
  var st = { kind: "", posts: [], more: false, loading: false, loaded: false, files: [], newKind: "thanhtich" };

  function acc() { return window.XACC || null; }
  function api() { var a = acc(); return a && a.api; }
  function me() { var a = acc(); try { return a && a.user; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ago(t) {
    var d = (Date.now() - t) / 1000;
    if (d < 60) return "vừa xong";
    if (d < 3600) return Math.floor(d / 60) + " phút trước";
    if (d < 86400) return Math.floor(d / 3600) + " giờ trước";
    if (d < 86400 * 7) return Math.floor(d / 86400) + " ngày trước";
    return new Date(t).toLocaleDateString("vi-VN");
  }
  function img(id, w) { return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w" + (w || 1200); }
  function view(id) { return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view"; }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function call(action, data) {
    var f = api();
    if (!f) return Promise.reject(new Error("Web chưa kết nối máy chủ."));
    var u = me();
    return f(action, Object.assign({ token: u ? u.token : "" }, data || {}));
  }
  function msg(el, text, ok) { el.textContent = text || ""; el.className = "acct-msg" + (text ? (ok ? " ok" : " err") : ""); }

  /* ---------- người đăng ---------- */
  function renderComposer() {
    var u = me(), box = $("#sxCompose");
    if (!api()) { box.innerHTML = '<p class="sx-note">Tính năng này cần máy chủ tài khoản. Cô Hạnh đang thiết lập, bạn quay lại sau nhé.</p>'; return; }
    if (!u) {
      box.innerHTML = '<div class="sx-login"><p><b>Đăng nhập để chia sẻ thành tích, đặt câu hỏi và chúc mừng bạn học.</b> Bạn vẫn xem được mọi bài viết khi chưa đăng nhập.</p><div><button type="button" class="sx-btn pri" data-acc="up">Đăng ký miễn phí</button><button type="button" class="sx-btn" data-acc="in">Đăng nhập</button></div></div>';
      return;
    }
    box.innerHTML =
      '<form class="sx-form" id="sxForm" novalidate>' +
      '<div class="sx-who"><span class="sx-av">' + esc(String(u.u).charAt(0).toUpperCase()) + '</span><b>' + esc(u.u) + '</b></div>' +
      '<div class="sx-kinds" role="group" aria-label="Loại bài">' +
      Object.keys(KIND).map(function (k) { return '<button type="button" class="chip" data-nk="' + k + '" aria-pressed="' + (k === st.newKind) + '">' + KIND[k] + '</button>'; }).join("") +
      '</div>' +
      '<div class="sx-ach"' + (st.newKind === "thanhtich" ? "" : " hidden") + '>' +
      '<label><span>Cấp đạt được</span><select id="sxLevel"><option value="">Chọn cấp</option><option>A1</option><option>A2</option><option>B1</option><option>B2</option><option>C1</option><option>C2</option></select></label>' +
      '<label><span>Điểm <small class="acct-hint">(không bắt buộc)</small></span><input id="sxScore" maxlength="40" placeholder="Ví dụ: Nghe 72, Đọc 68"></label>' +
      '</div>' +
      '<label class="sx-tl"><span>Nội dung</span><textarea id="sxText" maxlength="3000" placeholder="' + (st.newKind === "hoidap" ? "Bạn muốn hỏi gì về TOCFL hoặc tiếng Trung?" : st.newKind === "thanhtich" ? "Kể một chút về hành trình ôn thi của bạn: học bao lâu, phần nào khó nhất, mẹo nào hiệu quả…" : "Chia sẻ tài liệu, mẹo học hoặc kinh nghiệm của bạn…") + '"></textarea></label>' +
      '<div class="sx-files" id="sxFiles"></div>' +
      '<div class="sx-bar">' +
      '<label class="sx-btn sx-attach"><input type="file" id="sxPick" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg>Ảnh hoặc PDF</label>' +
      '<button type="submit" class="sx-btn pri" id="sxSend">Đăng bài</button>' +
      '</div>' +
      '<p class="sx-priv">Tối đa 3 tệp, mỗi tệp 5 MB. Trước khi đăng ảnh hoặc PDF bảng điểm, hãy <b>che số báo danh, số hộ chiếu/CCCD và ngày sinh</b>. Bài viết được hiển thị công khai trên web.</p>' +
      '<div class="acct-msg" id="sxOut" role="status"></div>' +
      '</form>';
    renderFiles();
  }

  function renderFiles() {
    var el = $("#sxFiles"); if (!el) return;
    el.innerHTML = st.files.map(function (f, i) {
      return '<div class="sx-fp">' + (f.mime === "application/pdf" ? '<span class="sx-pdfic">PDF</span>' : '<img src="' + f.url + '" alt="">') +
        '<span class="sx-fn">' + esc(f.name) + '<small>' + kb(f.size) + '</small></span>' +
        '<button type="button" data-rm="' + i + '" aria-label="Bỏ tệp ' + esc(f.name) + '">×</button></div>';
    }).join("");
  }

  function b64(blob) {
    return new Promise(function (ok, bad) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1] || ""); };
      r.onerror = function () { bad(new Error("Không đọc được tệp.")); };
      r.readAsDataURL(blob);
    });
  }
  function shrink(file) {
    // ảnh: thu về cạnh dài 2000px, JPEG chất lượng 0,88 cho nhẹ mà vẫn rõ chữ
    return new Promise(function (ok) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight));
        if (k === 1 && file.size < 1.5 * 1048576 && file.type !== "image/png") { ok(file); URL.revokeObjectURL(url); return; }
        var c = document.createElement("canvas");
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(function (b) { URL.revokeObjectURL(url); ok(b && b.size < file.size ? b : file); }, "image/jpeg", 0.88);
      };
      im.onerror = function () { URL.revokeObjectURL(url); ok(file); };
      im.src = url;
    });
  }
  function addFiles(list) {
    var out = $("#sxOut");
    msg(out, "");
    var arr = Array.prototype.slice.call(list || []);
    var chain = Promise.resolve();
    arr.forEach(function (file) {
      chain = chain.then(function () {
        if (st.files.length >= MAXF) { msg(out, "Mỗi bài đính kèm tối đa 3 tệp."); return; }
        var isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
        var isImg = /^image\/(jpeg|png|webp)$/.test(file.type);
        if (!isPdf && !isImg) { msg(out, "Chỉ nhận ảnh JPG, PNG, WEBP hoặc tệp PDF."); return; }
        if (isPdf && file.size > MAXB) { msg(out, "Tệp PDF “" + file.name + "” lớn hơn 5 MB."); return; }
        return (isPdf ? Promise.resolve(file) : shrink(file)).then(function (b) {
          if (b.size > MAXB) { msg(out, "Ảnh “" + file.name + "” vẫn lớn hơn 5 MB sau khi nén."); return; }
          var mime = isPdf ? "application/pdf" : (b.type || file.type);
          var name = isPdf ? file.name : file.name.replace(/\.(png|webp|jpe?g)$/i, "") + (mime === "image/jpeg" ? ".jpg" : mime === "image/png" ? ".png" : ".webp");
          st.files.push({ blob: b, name: name, mime: mime, size: b.size, url: isPdf ? "" : URL.createObjectURL(b) });
        });
      });
    });
    chain.then(renderFiles);
  }

  function submit(e) {
    e.preventDefault();
    var out = $("#sxOut"), btn = $("#sxSend");
    var text = $("#sxText").value.trim();
    var level = st.newKind === "thanhtich" ? $("#sxLevel").value : "";
    var score = st.newKind === "thanhtich" ? $("#sxScore").value.trim() : "";
    if (st.newKind === "thanhtich" && !level) { msg(out, "Bạn chọn cấp TOCFL đã đạt nhé."); $("#sxLevel").focus(); return; }
    if (text.length < 2 && !st.files.length) { msg(out, "Bạn viết vài dòng hoặc đính kèm ảnh/PDF nhé."); $("#sxText").focus(); return; }
    btn.disabled = true; btn.textContent = st.files.length ? "Đang tải tệp lên…" : "Đang đăng…";
    Promise.all(st.files.map(function (f) { return b64(f.blob).then(function (d) { return { name: f.name, mime: f.mime, data: d }; }); }))
      .then(function (files) { return call("post", { kind: st.newKind, level: level, score: score, text: text, files: files }); })
      .then(function (j) {
        st.files.forEach(function (f) { if (f.url) URL.revokeObjectURL(f.url); });
        st.files = [];
        renderComposer();
        msg($("#sxOut"), j.pending ? "Đã gửi! Bài có ảnh/PDF sẽ hiện công khai sau khi cô Hạnh duyệt." : "Đăng bài thành công 🎉", true);
        load(true);
      })
      .catch(function (err) { msg(out, err.message || "Có lỗi xảy ra."); })
      .then(function () { var b = $("#sxSend"); if (b) { b.disabled = false; b.textContent = "Đăng bài"; } });
  }

  /* ---------- bảng tin ---------- */
  function fileHtml(p) {
    if (!p.files || !p.files.length) return "";
    var imgs = p.files.filter(function (f) { return f.mime !== "application/pdf"; });
    var pdfs = p.files.filter(function (f) { return f.mime === "application/pdf"; });
    var h = "";
    if (imgs.length) h += '<div class="sx-gal n' + imgs.length + '">' + imgs.map(function (f) {
      return '<button type="button" class="sx-im" data-zoom="' + esc(f.id) + '" aria-label="Phóng to ảnh ' + esc(f.name) + '"><img src="' + img(f.id, 900) + '" alt="' + esc(f.name) + '" loading="lazy" referrerpolicy="no-referrer"></button>';
    }).join("") + "</div>";
    h += pdfs.map(function (f) {
      return '<a class="sx-pdf" href="' + view(f.id) + '" target="_blank" rel="noopener"><img src="' + img(f.id, 300) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><span class="sx-pdfic">PDF</span><span class="sx-fn">' + esc(f.name) + '<small>' + kb(f.size || 0) + ' · Bấm để mở</small></span></a>';
    }).join("");
    return h;
  }
  function repHtml(r) {
    return '<li data-rid="' + esc(r.id) + '"><span class="sx-av s">' + esc(String(r.u).charAt(0).toUpperCase()) + '</span><div><b>' + esc(r.u) + '</b> <time>' + ago(r.time) + '</time>' +
      (r.mine ? ' <button type="button" class="sx-lnk" data-delr="' + esc(r.id) + '">Xoá</button>' : "") + '<p>' + esc(r.text) + '</p></div></li>';
  }
  function postHtml(p) {
    var u = me();
    return '<article class="sx-post k-' + esc(p.kind) + '" data-pid="' + esc(p.id) + '">' +
      '<div class="sx-ph"><span class="sx-av">' + esc(String(p.u).charAt(0).toUpperCase()) + '</span><div><b>' + esc(p.u) + '</b><small>' + ago(p.time) + ' · ' + (KIND[p.kind] || "Chia sẻ") + (p.pending ? ' · <em>Đang chờ duyệt</em>' : "") + '</small></div>' +
      (p.mine ? '<button type="button" class="sx-lnk" data-delp="' + esc(p.id) + '">Xoá bài</button>' : "") + '</div>' +
      (p.kind === "thanhtich" && p.level ? '<div class="sx-badge"><span class="lv">' + esc(p.level) + '</span><span><b>Đạt TOCFL ' + esc(p.level) + '</b>' + (p.score ? "<small>" + esc(p.score) + "</small>" : "") + '</span></div>' : "") +
      (p.text ? '<p class="sx-text">' + esc(p.text) + '</p>' : "") +
      fileHtml(p) +
      '<div class="sx-pf"><button type="button" class="sx-act' + (p.cheered ? " on" : "") + '" data-cheer="' + esc(p.id) + '" aria-pressed="' + !!p.cheered + '">🎉 Chúc mừng<span>' + (p.cheers || "") + '</span></button>' +
      '<button type="button" class="sx-act" data-rep="' + esc(p.id) + '" aria-expanded="false">💬 Bình luận<span>' + (p.replies.length || "") + '</span></button></div>' +
      '<div class="sx-reps" hidden><ul>' + p.replies.map(repHtml).join("") + '</ul>' +
      (u ? '<form class="sx-rf" data-pid="' + esc(p.id) + '"><input maxlength="1000" placeholder="Viết bình luận…" aria-label="Viết bình luận"><button type="submit" class="sx-btn pri">Gửi</button></form>'
         : '<p class="sx-note"><button type="button" class="sx-lnk" data-acc="in">Đăng nhập</button> để bình luận.</p>') + '</div>' +
      '</article>';
  }
  function renderFeed() {
    var el = $("#sxFeed");
    if (!api()) { el.innerHTML = ""; return; }
    if (!st.posts.length) {
      el.innerHTML = st.loading ? '<p class="sx-note">Đang tải bài viết…</p>' : '<div class="sx-empty"><p><b>Chưa có bài nào ở mục này.</b></p><p>Hãy là người đầu tiên chia sẻ thành tích TOCFL hoặc đặt câu hỏi nhé!</p></div>';
    } else el.innerHTML = st.posts.map(postHtml).join("");
    $("#sxMore").hidden = !st.more;
  }
  function renderCounts(c) {
    if (!c) return;
    root.querySelectorAll("[data-fk]").forEach(function (b) { var n = c[b.dataset.fk || "all"]; var s = b.querySelector("span"); if (s) s.textContent = n ? n : ""; });
  }
  function load(reset) {
    if (!api() || st.loading) { renderFeed(); return; }
    st.loading = true;
    if (reset) { st.posts = []; renderFeed(); }
    var before = reset || !st.posts.length ? 0 : st.posts[st.posts.length - 1].time;
    call("feed", { kind: st.kind, before: before })
      .then(function (j) { st.posts = reset ? j.posts : st.posts.concat(j.posts); st.more = j.more; st.loaded = true; renderCounts(j.counts); })
      .catch(function (err) { $("#sxFeed").innerHTML = '<p class="sx-note">' + esc(err.message || "Không tải được bài viết.") + ' <button type="button" class="sx-lnk" data-reload>Thử lại</button></p>'; st.loading = false; throw err; })
      .then(function () { st.loading = false; renderFeed(); }, function () {});
  }
  function findP(id) { for (var i = 0; i < st.posts.length; i++) if (st.posts[i].id === id) return st.posts[i]; return null; }

  /* ---------- xem ảnh lớn ---------- */
  function zoom(id) {
    var d = document.getElementById("sxZoom");
    if (!d) {
      d = document.createElement("div"); d.id = "sxZoom"; d.className = "sx-zoom"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Xem ảnh");
      d.innerHTML = '<button type="button" class="x" aria-label="Đóng">×</button><img alt=""><a target="_blank" rel="noopener">Mở ảnh gốc</a>';
      d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".x")) close(); });
      document.body.appendChild(d);
    }
    d.querySelector("img").src = img(id, 2000); d.querySelector("a").href = view(id);
    d.hidden = false; document.body.style.overflow = "hidden"; d.querySelector(".x").focus();
    function close() { d.hidden = true; document.body.style.overflow = ""; }
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
  }

  /* ---------- sự kiện ---------- */
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button, [data-acc]"); if (!t) return;
    var a = acc();
    if (t.dataset.acc) { if (a && a.open) a.open(t.dataset.acc); return; }
    if (t.dataset.nk) { st.newKind = t.dataset.nk; var keep = $("#sxText") ? $("#sxText").value : ""; renderComposer(); $("#sxText").value = keep; return; }
    if (t.dataset.rm != null) { var f = st.files.splice(+t.dataset.rm, 1)[0]; if (f && f.url) URL.revokeObjectURL(f.url); renderFiles(); return; }
    if (t.dataset.fk != null) {
      st.kind = t.dataset.fk;
      root.querySelectorAll("[data-fk]").forEach(function (b) { b.setAttribute("aria-pressed", b === t); });
      load(true); return;
    }
    if (t.id === "sxMore") { load(false); return; }
    if (t.hasAttribute("data-reload")) { load(true); return; }
    if (t.dataset.zoom) { zoom(t.dataset.zoom); return; }
    if (t.dataset.rep) {
      var box = t.closest(".sx-post").querySelector(".sx-reps");
      box.hidden = !box.hidden; t.setAttribute("aria-expanded", !box.hidden);
      if (!box.hidden) { var inp = box.querySelector("input"); if (inp) inp.focus(); }
      return;
    }
    if (t.dataset.cheer) {
      if (!me()) { if (a && a.open) a.open("in"); return; }
      var p = findP(t.dataset.cheer); if (!p) return;
      t.disabled = true;
      call("cheer", { pid: p.id }).then(function (j) {
        p.cheers = j.cheers; p.cheered = j.cheered;
        t.classList.toggle("on", j.cheered); t.setAttribute("aria-pressed", j.cheered); t.querySelector("span").textContent = j.cheers || "";
      }).catch(function (err) { alertBox(t, err.message); }).then(function () { t.disabled = false; });
      return;
    }
    if (t.dataset.delp) {
      if (!confirmInline(t, "Xoá bài này?")) return;
      call("del", { what: "post", id: t.dataset.delp }).then(function () {
        st.posts = st.posts.filter(function (x) { return x.id !== t.dataset.delp; }); renderFeed(); load(true);
      }).catch(function (err) { alertBox(t, err.message); });
      return;
    }
    if (t.dataset.delr) {
      if (!confirmInline(t, "Xoá?")) return;
      var pid = t.closest(".sx-post").dataset.pid, rid = t.dataset.delr;
      call("del", { what: "reply", id: rid }).then(function () {
        var p2 = findP(pid); if (p2) p2.replies = p2.replies.filter(function (r) { return r.id !== rid; });
        var li = t.closest("li"), post = t.closest(".sx-post"); li.remove();
        post.querySelector("[data-rep] span").textContent = p2 && p2.replies.length ? p2.replies.length : "";
      }).catch(function (err) { alertBox(t, err.message); });
    }
  });
  // bấm lần 1 hiện "Bấm lần nữa để xoá", tránh hộp thoại trình duyệt
  function confirmInline(btn, q) {
    if (btn.dataset.armed) return true;
    var old = btn.textContent; btn.dataset.armed = "1"; btn.textContent = q + " Bấm lần nữa";
    setTimeout(function () { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = old; } }, 3500);
    return false;
  }
  function alertBox(near, text) {
    var p = document.createElement("p"); p.className = "acct-msg err"; p.textContent = text || "Có lỗi xảy ra.";
    var host = near.closest("article") || root; host.appendChild(p); setTimeout(function () { p.remove(); }, 4000);
  }
  root.addEventListener("change", function (e) { if (e.target.id === "sxPick") { addFiles(e.target.files); e.target.value = ""; } });
  root.addEventListener("submit", function (e) {
    if (e.target.id === "sxForm") { submit(e); return; }
    if (e.target.classList.contains("sx-rf")) {
      e.preventDefault();
      var f = e.target, inp = f.querySelector("input"), btn = f.querySelector("button"), text = inp.value.trim();
      if (!text) return;
      btn.disabled = true;
      call("reply", { pid: f.dataset.pid, text: text }).then(function (j) {
        var p = findP(f.dataset.pid); if (p) p.replies.push(j.reply);
        f.parentNode.querySelector("ul").insertAdjacentHTML("beforeend", repHtml(j.reply));
        inp.value = "";
        f.closest(".sx-post").querySelector("[data-rep] span").textContent = p ? p.replies.length : "";
      }).catch(function (err) { alertBox(f, err.message); }).then(function () { btn.disabled = false; });
    }
  });
  // kéo thả tệp vào khung đăng bài
  root.addEventListener("dragover", function (e) { if (e.target.closest && e.target.closest("#sxForm")) { e.preventDefault(); } });
  root.addEventListener("drop", function (e) { if (e.target.closest && e.target.closest("#sxForm")) { e.preventDefault(); addFiles(e.dataTransfer.files); } });

  function onShow() { if (location.hash === "#chiase" && !st.loaded) load(true); }
  window.addEventListener("hashchange", onShow);
  document.addEventListener("xingg-auth", function () { renderComposer(); if (st.loaded || location.hash === "#chiase") load(true); });
  renderComposer(); renderFeed();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !st.loaded) load(true); }).observe(root);
  }
  onShow();
})();
