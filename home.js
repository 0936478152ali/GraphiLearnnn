// Home page: Tool of the Day
(function () {
  "use strict";
  var box = document.getElementById("tod");
  var tools = (window.GL_DATA || []).filter(function (d) { return d.kind === "Tool"; });
  if (!box || !tools.length) return;
  var at = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5) % tools.length;
  function add(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function draw() {
    var t = tools[at], img = add("img"), info = add("div"), link = add("a", "Learn this tool →", "btn"), next = add("button", "Show another", "tool");
    box.textContent = ""; img.src = t.icon; img.alt = ""; link.href = t.url; next.type = "button";
    next.onclick = function () { at = (at + 1) % tools.length; draw(); };
    info.append(add("p", "Tool of the Day", "eyebrow dark"), add("h3", t.title + (t.key ? " (" + t.key + ")" : "")), add("p", t.text));
    var row = add("div", "", "row"); row.append(link, next); info.append(row); box.append(img, info); box.hidden = false;
  }
  draw();
})();
