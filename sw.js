// Offline support. Online visitors always get the newest files; the saved copy is used when there is no internet.
// Change VERSION after you edit the website.
var VERSION = "graphilearn-693bbac3";
var FILES = ["404.html", "ADVERTISEMENT.jpg", "L.jpg", "LOGO1.jpg", "about.html", "alvin.jpeg", "baw.jpg", "ben.jpeg", "blur-tool.jpg", "brush-tool.jpg", "clipping-mask.jpg", "clone-stamp-tool.jpg", "clonestamp.jpg", "crop-tool.jpg", "default-switch-colors.jpg", "design.html", "design.js", "document.jpg", "dodge-tool.jpg", "enhance.css", "enhance.js", "enhancing-photo.jpg", "eraser-tool.jpg", "eyedropper-tool.jpg", "featured-artwork.svg", "features.js", "fonts/fraunces.woff2", "fonts/jakarta.woff2", "foreground-background-swatches.jpg", "gallery-digital-painting.svg", "gallery-logo-project.svg", "gallery-photo-manipulation.svg", "gallery-poster-design.svg", "gallery-social-graphic.svg", "gif.jpg", "gradient-tool.jpg", "hana.jpeg", "hand-tool.jpg", "healing.jpg", "help.html", "history-brush-tool.jpg", "home.html", "home.js", "horizontal-type-tool.jpg", "icon-192.png", "icon-512.png", "images.jpg", "index.html", "jhuwan.jpeg", "kiara.png", "lasso-tool.jpg", "lesson-01.svg", "lesson-02.svg", "lesson-03.svg", "lesson-04.svg", "lesson-05.svg", "lesson-06.svg", "lesson-07.svg", "lesson-08.svg", "lesson-09.svg", "lesson-10.svg", "logo.jpg", "logo2.jpg", "logo3.jpg", "manifest.webmanifest", "marquee-tool.jpg", "menu.jpg", "move-tool.jpg", "omar.png", "option.jpg", "panel.jpg", "path-selection-tool.jpg", "pen-tool.jpg", "phlip.jpeg", "photo-overlay.jpg", "photocollage.jpg", "photoshop.html", "photoshop.js", "plus.css", "plus.js", "practice.html", "practice.js", "progress.html", "progress.js", "quick-mask-mode.jpg", "quick-selection-tool.jpg", "quiz.html", "quiz.js", "rectangle-tool.jpg", "removing-and-change-the-image-background.jpg", "screen-mode-toggle.jpg", "search-data.js", "shortcuts.html", "spot-healing-brush-tool.jpg", "status.jpg", "studio.html", "studio.js", "style.css", "theme.css", "tool.jpg", "tools.html", "tutorial-01.html", "tutorial-02.html", "tutorial-03.html", "tutorial-04.html", "tutorial-05.html", "tutorial-06.html", "tutorial-07.html", "tutorial-08.html", "tutorial-09.html", "tutorial-10.html", "tutorials.html", "upgrade.css", "zoom-tool.jpg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("graphilearn-") === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range") || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) { var copy = res.clone(); e.waitUntil(caches.open(VERSION).then(function (c) { return c.put(req, copy); })); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      var path = new URL(req.url).pathname;
      return req.mode === "navigate" ? caches.match(path.replace(/\/$/, "/index") + ".html").then(function (p) { return p || caches.match("404.html"); }) : Response.error();
    });
  }));
});
