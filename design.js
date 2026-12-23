// Lets students save their own design website links (stored in this browser only)
(function () {
  "use strict";
  var form = document.getElementById("add-form"), list = document.getElementById("my-links");
  var links = [];
  try { links = JSON.parse(localStorage.getItem("gl-links")) || []; } catch (e) {}
  function draw() {
    links = (Array.isArray(links) ? links : []).filter(function (l) { return l && /^https?:\/\//i.test(l.url); });
    list.textContent = "";
    links.forEach(function (l, i) {
      var card = document.createElement("div"); card.className = "res";
      var h = document.createElement("h3"); h.textContent = l.name;
      var a = document.createElement("a"); a.className = "btn"; a.textContent = "Open website ↗";
      a.href = l.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      var x = document.createElement("button"); x.type = "button"; x.className = "remove"; x.textContent = "Remove";
      x.onclick = function () { links.splice(i, 1); store(); };
      card.append(h, a, x); list.append(card);
    });
  }
  function store() { try { localStorage.setItem("gl-links", JSON.stringify(links)); } catch (e) {} draw(); }
  form.onsubmit = function (e) {
    e.preventDefault();
    var name = form.elements.sitename.value.trim(), url = form.elements.url.value.trim();
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    if (!name) return;
    links.push({ name: name, url: url }); form.reset(); store();
  };
  draw();
})();
