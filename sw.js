/* XING.G service worker: chỉ dùng cho thông báo "từ của hôm nay" và để cài web như ứng dụng.
   Không lưu đệm trang web, nên mỗi lần cập nhật trên GitHub, học viên luôn thấy bản mới nhất. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function showWod() {
  return caches.open("xingg-wod").then(function (c) { return c.match("wod.json"); }).then(function (r) { return r ? r.json() : []; }).then(function (list) {
    var t = today(), w = list.filter(function (x) { return x.d === t; })[0] || list[list.length - 1];
    if (!w) return;
    return self.registration.showNotification("📚 " + w.w + "  " + w.p, {
      body: w.vi + " · Chạm để ôn tập trên XING.G", icon: "icon-192.png", badge: "icon-192.png", tag: "xingg-wod", data: { url: "./#ontap" }
    });
  }).catch(function () {});
}
self.addEventListener("periodicsync", function (e) { if (e.tag === "xingg-wod") e.waitUntil(showWod()); });
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) { cs[i].navigate && cs[i].navigate(url); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
