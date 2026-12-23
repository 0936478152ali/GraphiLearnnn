// Practice Studio: a small drawing and photo editing pad
(function () {
  "use strict";
  var pad = document.getElementById("pad"), ctx = pad.getContext("2d", { willReadFrequently: true });
  var color = document.getElementById("color"), size = document.getElementById("size");
  var tool = "brush", history = [], redo = [], start = null, base = null;
  function white() { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, pad.width, pad.height); }
  function snap() { return ctx.getImageData(0, 0, pad.width, pad.height); }
  function remember() { history.push(snap()); if (history.length > 30) history.shift(); redo = []; }
  function step(from, to) { if (!from.length) return; to.push(snap()); ctx.putImageData(from.pop(), 0, 0); }
  function pick(name) {
    tool = name;
    document.querySelectorAll("[data-tool]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tool === name); });
  }
  function at(e) {
    var r = pad.getBoundingClientRect();
    return { x: (e.clientX - r.left) * pad.width / r.width, y: (e.clientY - r.top) * pad.height / r.height };
  }
  function hex(n) { return ("0" + n.toString(16)).slice(-2); }
  function draw(p) {
    ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = Number(size.value);
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color.value;
    if (tool === "brush" || tool === "eraser") {
      ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(p.x, p.y); ctx.stroke(); start = p; return;
    }
    ctx.putImageData(base, 0, 0); ctx.beginPath();
    if (tool === "line") { ctx.moveTo(start.x, start.y); ctx.lineTo(p.x, p.y); }
    if (tool === "rect") ctx.rect(start.x, start.y, p.x - start.x, p.y - start.y);
    if (tool === "ellipse") ctx.ellipse((start.x + p.x) / 2, (start.y + p.y) / 2, Math.abs(p.x - start.x) / 2, Math.abs(p.y - start.y) / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  pad.onpointerdown = function (e) {
    var p = at(e);
    if (tool === "dropper") {
      var d = ctx.getImageData(p.x, p.y, 1, 1).data; color.value = "#" + hex(d[0]) + hex(d[1]) + hex(d[2]); pick("brush"); return;
    }
    if (tool === "text") {
      var text = prompt("Type your text:"); if (!text) return;
      remember(); ctx.fillStyle = color.value; ctx.font = "bold " + (Number(size.value) * 3 + 20) + "px sans-serif"; ctx.fillText(text, p.x, p.y); return;
    }
    remember(); start = p; base = snap(); pad.setPointerCapture(e.pointerId);
    if (tool === "brush" || tool === "eraser") draw({ x: p.x + 0.01, y: p.y });
  };
  pad.onpointermove = function (e) { if (start) draw(at(e)); };
  pad.onpointerup = pad.onpointercancel = function () { start = null; };
  function filter(fn) {
    remember(); var img = snap(), d = img.data;
    for (var i = 0; i < d.length; i += 4) { var c = fn(d[i], d[i + 1], d[i + 2]); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
    ctx.putImageData(img, 0, 0);
  }
  var actions = {
    undo: function () { step(history, redo); },
    redo: function () { step(redo, history); },
    clear: function () { remember(); white(); },
    gray: function () { filter(function (r, g, b) { var v = 0.299 * r + 0.587 * g + 0.114 * b; return [v, v, v]; }); },
    bright: function () { filter(function (r, g, b) { return [r + 20, g + 20, b + 20]; }); },
    invert: function () { filter(function (r, g, b) { return [255 - r, 255 - g, 255 - b]; }); },
    save: function () { var a = document.createElement("a"); a.download = "my-design.png"; a.href = pad.toDataURL("image/png"); a.click(); }
  };
  document.querySelectorAll("[data-tool]").forEach(function (b) { b.onclick = function () { pick(b.dataset.tool); }; });
  document.querySelectorAll("[data-action]").forEach(function (b) { b.onclick = actions[b.dataset.action]; });
  document.querySelectorAll("[data-color]").forEach(function (b) { b.style.background = b.dataset.color; b.onclick = function () { color.value = b.dataset.color; }; });
  document.getElementById("photo").onchange = function (e) {
    var file = e.target.files[0]; if (!file) return;
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      remember(); white();
      var s = Math.min(pad.width / img.width, pad.height / img.height), w = img.width * s, h = img.height * s;
      ctx.drawImage(img, (pad.width - w) / 2, (pad.height - h) / 2, w, h); URL.revokeObjectURL(url);
    };
    img.src = url; e.target.value = "";
  };
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type === "search") return;
    var k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); actions[e.shiftKey ? "redo" : "undo"](); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var map = { b: "brush", e: "eraser", u: "rect", t: "text", i: "dropper" };
    if (map[k]) pick(map[k]);
  });
  white(); pick("brush");
})();
