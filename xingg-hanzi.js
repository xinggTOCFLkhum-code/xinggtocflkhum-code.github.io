/* XING.G: nút chuyển chữ phồn thể ⇄ giản thể
   - Chỉ đổi mặt chữ (dùng OpenCC, bản tw → cn), giữ nguyên từ vựng và pinyin Đài Loan.
   - Vùng nào có thuộc tính data-hz-keep thì giữ nguyên (ví dụ bảng so sánh phồn/giản).
   - Lựa chọn được nhớ trên máy học viên. */
(function () {
  var KEY = 'xingg-script';
  var CJK = /[㐀-鿿豈-﫿]/;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1, PRE: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var conv = null, loading = null, mode = 'tc', busy = false, obs = null;
  var origText = new WeakMap(), outText = new WeakMap(), origAttr = new WeakMap();

  try { if (localStorage.getItem(KEY) === 'sc') mode = 'sc'; } catch (e) {}

  function load() {
    if (conv) return Promise.resolve(conv);
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'opencc-t2cn.js';
      s.onload = function () {
        try { conv = window.OpenCC.Converter({ from: 'tw', to: 'cn' }); res(conv); } catch (e) { rej(e); }
      };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return loading;
  }

  function kept(el) {
    return !el || SKIP[el.nodeName] || (el.closest && el.closest('[data-hz-keep]'));
  }

  /* ---- đổi một nút chữ ---- */
  function doText(n) {
    var v = n.nodeValue;
    if (!v || !CJK.test(v) || kept(n.parentNode)) return;
    if (outText.get(n) !== v) origText.set(n, v); // trang vừa ghi chữ mới: đó là bản gốc
    var o = origText.get(n), out = conv(o);
    outText.set(n, out);
    if (out !== v) n.nodeValue = out;
  }
  function undoText(n) {
    var o = origText.get(n);
    if (o !== undefined && outText.get(n) === n.nodeValue) n.nodeValue = o;
    outText.delete(n);
  }
  function doAttrs(el) {
    if (kept(el)) return;
    var rec = origAttr.get(el) || {};
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a);
      if (!v || !CJK.test(v)) return;
      if (!rec[a] || rec[a][1] !== v) rec[a] = [v, ''];
      rec[a][1] = conv(rec[a][0]);
      if (rec[a][1] !== v) el.setAttribute(a, rec[a][1]);
    });
    origAttr.set(el, rec);
    var l = el.getAttribute('lang');
    if (l && /^zh-Hant/i.test(l)) { el.setAttribute('data-hz-lang', l); el.setAttribute('lang', 'zh-Hans'); }
  }
  function undoAttrs(el) {
    var rec = origAttr.get(el);
    if (rec) ATTRS.forEach(function (a) {
      if (rec[a] && el.getAttribute(a) === rec[a][1]) el.setAttribute(a, rec[a][0]);
    });
    origAttr.delete(el);
    var l = el.getAttribute('data-hz-lang');
    if (l) { el.setAttribute('lang', l); el.removeAttribute('data-hz-lang'); }
  }

  function walk(root, fnText, fnEl) {
    if (!root) return;
    if (root.nodeType === 3) { fnText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) { if (kept(root)) return; fnEl(root); }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1) return kept(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) fnText(n); else fnEl(n); }
  }

  /* ---- theo dõi nội dung trang vẽ thêm ---- */
  var queue = [], queued = false;
  function flush() {
    queued = false;
    if (mode !== 'sc' || !conv) { queue = []; return; }
    busy = true;
    var q = queue; queue = [];
    q.forEach(function (n) { if (n.isConnected) walk(n, doText, doAttrs); });
    busy = false;
  }
  function watch() {
    if (obs) return;
    obs = new MutationObserver(function (ms) {
      if (busy) return;
      ms.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { queue.push(n); });
        else if (m.type === 'characterData') { if (outText.get(m.target) !== m.target.nodeValue) queue.push(m.target); }
        else if (m.type === 'attributes') queue.push(m.target);
      });
      if (queue.length && !queued) { queued = true; requestAnimationFrame(flush); }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function unwatch() { if (obs) { obs.disconnect(); obs = null; } queue = []; }

  /* ---- giao diện nút ---- */
  function paint() {
    document.documentElement.classList.toggle('hz-sc', mode === 'sc');
    document.querySelectorAll('.hz-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', mode === 'sc' ? 'true' : 'false');
      b.setAttribute('aria-label', mode === 'sc' ? 'Đang xem chữ giản thể. Bấm để về chữ phồn thể' : 'Đang xem chữ phồn thể. Bấm để xem chữ giản thể');
      b.title = mode === 'sc' ? 'Đang xem giản thể (简). Bấm để về phồn thể' : 'Đang xem phồn thể (繁). Bấm để xem giản thể';
    });
    var st = document.getElementById('hzState');
    if (st) st.textContent = mode === 'sc' ? 'Cả web đang hiện chữ giản thể (简体).' : 'Cả web đang hiện chữ phồn thể (繁體).';
  }
  function fontSC() {
    if (document.getElementById('hzFontSC')) return;
    var l = document.createElement('link');
    l.id = 'hzFontSC'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@500;700;900&display=swap';
    document.head.appendChild(l);
  }
  function apply(m) {
    mode = m;
    try { localStorage.setItem(KEY, m); } catch (e) {}
    if (m === 'sc') {
      fontSC();
      paint();
      return load().then(function () {
        if (mode !== 'sc') return;
        busy = true; walk(document.body, doText, doAttrs); busy = false;
        watch();
      }).catch(function () {
        mode = 'tc'; paint();
        alertBox('Chưa tải được bộ chuyển chữ. Bạn kiểm tra mạng rồi thử lại nhé.');
      });
    }
    unwatch();
    busy = true; walk(document.body, undoText, undoAttrs); busy = false;
    paint();
  }
  function alertBox(msg) {
    var st = document.getElementById('hzState');
    if (st) st.textContent = msg;
  }
  window.XINGG_HZ = { set: apply, get: function () { return mode; }, toggle: function () { return apply(mode === 'sc' ? 'tc' : 'sc'); } };

  function makeBtn() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'hz-btn'; b.setAttribute('data-hz-keep', '');
    b.innerHTML = '<span class="t" lang="zh-Hant">繁</span><span class="s" lang="zh-Hans">简</span>';
    return b;
  }
  function css() {
    if (document.getElementById('hzCss')) return;
    var s = document.createElement('style'); s.id = 'hzCss';
    s.textContent =
      '.hz-btn{display:inline-flex;align-items:center;height:40px;padding:3px;border-radius:999px;border:1.5px solid var(--line,#E9DCDA);background:var(--surface,#fff);cursor:pointer;flex:none;font:700 15px/1 "Noto Serif TC","Noto Serif SC",serif}' +
      '.hz-btn span{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;color:var(--muted,#6B6261);transition:background .15s,color .15s}' +
      '.hz-btn[aria-pressed="false"] .t,.hz-btn[aria-pressed="true"] .s{background:var(--jade,#982A2B);color:#fff}' +
      '.hz-btn:hover{border-color:var(--jade,#982A2B)}' +
      '.hz-btn:focus-visible{outline:3px solid var(--jade,#982A2B);outline-offset:2px}' +
      'html.hz-sc{--f-han:"Noto Serif SC","Noto Serif TC","Songti SC",serif}' +
      'header .bar>.hz-btn{margin-left:8px}' +
      '@media (max-width:420px){.hz-btn{height:36px}.hz-btn span{width:26px;height:26px;font-size:14px}}';
    document.head.appendChild(s);
  }

  /* ---- tìm trong bảng từ vựng Đài Loan / Đại lục ---- */
  function fold(t) { return (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function bindFind() {
    var inp = document.getElementById('hzFind'), tb = document.getElementById('hzVoc');
    if (!inp || !tb) return;
    inp.addEventListener('input', function () {
      var q = fold(inp.value.trim()), any = false;
      tb.querySelectorAll('tbody tr').forEach(function (tr) {
        var ok = !q || fold(tr.textContent).indexOf(q) >= 0;
        tr.hidden = !ok; if (ok) any = true;
      });
      var em = document.getElementById('hzVocEmpty'); if (em) em.hidden = any;
    });
  }
  function init() {
    css();
    bindFind();
    var btns = document.querySelectorAll('.hz-btn');
    if (!btns.length) {
      var bar = document.querySelector('header .bar') || document.querySelector('header');
      if (bar) bar.appendChild(makeBtn());
    }
    document.addEventListener('click', function (e) {
      var d = e.target.closest && e.target.closest('[data-open-diff]');
      if (d) { setTimeout(function () { var t = document.querySelector('#vTabs [data-v="diff"]'); if (t) t.click(); }, 500); return; }
      var b = e.target.closest && e.target.closest('.hz-btn,[data-hz-set]');
      if (!b) return;
      var want = b.getAttribute('data-hz-set');
      apply(want ? want : (mode === 'sc' ? 'tc' : 'sc'));
    });
    paint();
    if (mode === 'sc') apply('sc');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
