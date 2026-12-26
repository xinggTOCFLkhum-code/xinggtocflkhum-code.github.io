/* DD4 – ảnh minh hoạ từ mới: nhân vật len (đồng nhất theo nhân vật) */
(function () {
  var GRID = '<svg class="mizi" viewBox="0 0 100 100"><rect x="1" y="1" width="98" height="98" fill="#fff" stroke="#e7a7a0" stroke-width="2"/><g stroke="#f1cbc6" stroke-width="1" stroke-dasharray="3 3"><path d="M0 0L100 100M100 0L0 100M50 0V100M0 50H100"/></g></svg>';
  window.wordPic = function (w, vis) {
    var k = String(w.img || "");
    if (k.indexOf("dd/d") === 0) {
      var box = document.createElement("div");
      box.className = "scenepic";
      var im = document.createElement("img");
      im.src = XGI(k);
      im.alt = "";
      im.style.objectPosition = (w.pan == null ? 50 : w.pan) + "% 50%";
      box.appendChild(im);
      return box;
    }
    if (k && k.indexOf("dd/w") !== 0) return vis(k);
    var t = document.createElement("div");
    t.className = "mini";
    t.innerHTML = '<div class="txt zh">' + w.zh + "</div>";
    return t;
  };
  /* câu ví dụ dài: thu nhỏ chữ */
  window.exClass = function (ex) {
    var n = ((ex && ex.zh) || "").length;
    return n > 40 ? "ex card long xlong" : n > 19 ? "ex card long" : "ex card";
  };
})();
