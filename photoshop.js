// Get to Know Adobe Photoshop: interactive activities
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Workspace explorer
  var names = all("[data-part]").map(function (b) { return b.textContent; });
  function showPart(i) {
    all("[data-part]").forEach(function (b) { var on = b.dataset.part === String(i); b.setAttribute("aria-selected", on); b.setAttribute("aria-pressed", on); });
    all("[data-pane]").forEach(function (p) { p.hidden = p.dataset.pane !== String(i); });
  }
  all("[data-part]").forEach(function (b) { b.onclick = function () { showPart(b.dataset.part); }; });
  showPart(0);

  // "Where is it?" game
  var queue = [], score = 0, want = null;
  function ask() {
    all("[data-spot]").forEach(function (b) { b.classList.remove("right", "wrong"); });
    if (!queue.length) { want = null; $("game-q").textContent = "Finished! You found " + score + " of 6 on the first try."; $("game-start").textContent = "Play again"; $("game-start").hidden = false; return; }
    want = queue.shift(); $("game-q").textContent = "Click the number where you find the " + names[want] + ".";
  }
  $("game-start").onclick = function () {
    queue = [0, 1, 2, 3, 4, 5].sort(function () { return Math.random() - 0.5; });
    score = 0; this.hidden = true; $("game-msg").textContent = ""; ask();
  };
  var missed = false;
  all("[data-spot]").forEach(function (b) {
    b.onclick = function () {
      if (want === null) return;
      if (Number(b.dataset.spot) === want) {
        if (!missed) score++;
        missed = false; want = null; b.classList.add("right"); $("game-msg").textContent = "Correct!"; setTimeout(ask, 700);
      } else { missed = true; b.classList.add("wrong"); $("game-msg").textContent = "That is the " + names[b.dataset.spot] + ". Try again."; }
    };
  });

  // Layer playground (top layer listed first, as in Photoshop)
  [["text", "Text layer"], ["hill", "Hills"], ["sun", "Sun"], ["bg", "Background"]].forEach(function (l) {
    var el = document.querySelector('[data-ly="' + l[0] + '"]'), row = document.createElement("div");
    row.className = "ly-row";
    row.innerHTML = '<label><input type="checkbox" checked> <b></b></label><input type="range" min="0" max="100" value="100"><select><option>normal</option><option>multiply</option><option>screen</option><option>overlay</option><option>difference</option></select>';
    row.querySelector("b").textContent = l[1];
    var c = row.querySelector("input[type=checkbox]"), r = row.querySelector("input[type=range]"), s = row.querySelector("select");
    c.onchange = function () { el.hidden = !c.checked; };
    r.oninput = function () { el.style.opacity = r.value / 100; };
    s.onchange = function () { el.style.mixBlendMode = s.value; };
    r.setAttribute("aria-label", l[1] + " opacity"); s.setAttribute("aria-label", l[1] + " blend mode");
    $("layer-list").append(row);
  });

  // Photo adjustment lab
  var after = $("after"), sliders = all("[data-f]");
  function apply() { after.style.filter = sliders.map(function (s) { return s.dataset.f + "(" + s.value + s.dataset.u + ")"; }).join(" "); }
  function split() { after.style.clipPath = "inset(0 0 0 " + $("split").value + "%)"; }
  sliders.forEach(function (s) { s.oninput = apply; });
  $("split").oninput = split; split();
  all("[data-look]").forEach(function (b) {
    b.onclick = function () {
      sliders.forEach(function (s) { s.value = s.defaultValue; });
      b.dataset.look.split(",").forEach(function (p) {
        var kv = p.split(":"), s = document.querySelector('[data-f="' + kv[0] + '"]'); if (s) s.value = kv[1];
      });
      apply();
    };
  });
  $("own").onchange = function () {
    var f = this.files[0]; if (!f) return;
    var url = URL.createObjectURL(f);
    all("#compare img").forEach(function (i) { i.src = url; });
  };

  // Color mixer
  var rgb = all("[data-rgb]");
  function mix() {
    var v = rgb.map(function (i) { return Number(i.value); });
    var hex = "#" + v.map(function (n) { return ("0" + n.toString(16)).slice(-2); }).join("").toUpperCase();
    var n = v.map(function (x) { return x / 255; }), max = Math.max.apply(null, n), min = Math.min.apply(null, n), d = max - min, l = (max + min) / 2, h = 0;
    if (d) h = max === n[0] ? ((n[1] - n[2]) / d + 6) % 6 : max === n[1] ? (n[2] - n[0]) / d + 2 : (n[0] - n[1]) / d + 4;
    var sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0, k = 1 - max;
    var cmy = n.map(function (x) { return max ? Math.round((1 - x - k) / (1 - k) * 100) : 0; });
    var pc = function (x) { return Math.round(x * 100) + "%"; };
    $("chip").style.background = hex; $("chip").textContent = hex; $("chip").style.color = l > 0.6 ? "#111" : "#fff";
    $("hex").textContent = hex; $("rgb").textContent = v.join(", ");
    $("hsl").textContent = Math.round(h * 60) + "°, " + pc(sat) + ", " + pc(l);
    $("cmyk").textContent = cmy.concat(Math.round(k * 100)).join(", ");
    $("copy").textContent = "Copy HEX";
  }
  rgb.forEach(function (i) { i.oninput = mix; }); mix();
  $("copy").onclick = function () {
    var b = this;
    if (!navigator.clipboard) { b.textContent = "Select the code above to copy"; return; }
    navigator.clipboard.writeText($("hex").textContent).then(function () { b.textContent = "Copied ✓"; }, function () { b.textContent = "Select the code above to copy"; });
  };

  // File format helper
  var FMT = {
    PSD: "Photoshop's own format. Keeps layers, masks and editable text.",
    JPEG: "Small files that open almost anywhere. No transparency, and heavy compression lowers quality.",
    PNG: "Keeps transparent backgrounds without losing quality. Good for logos.",
    GIF: "Supports short looping animations, limited to 256 colors.",
    PDF: "Keeps layout consistent across devices. Common for print shops.",
    TIFF: "Large, high-quality files used for printing and archiving."
  };
  all("[data-fmt]").forEach(function (b) {
    b.onclick = function () {
      all("[data-fmt]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      $("fmt").innerHTML = "";
      var h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = "Use " + b.dataset.fmt; p.textContent = FMT[b.dataset.fmt]; $("fmt").append(h, p);
    };
  });
  document.querySelector("[data-fmt]").click();

  // Glossary search
  $("term-search").oninput = function () {
    var q = this.value.trim().toLowerCase(), n = 0;
    all(".term").forEach(function (t) { t.hidden = t.textContent.toLowerCase().indexOf(q) < 0; if (!t.hidden) n++; });
    $("no-term").hidden = n > 0;
  };

  // Highlight the section you are reading
  var links = all(".subnav a");
  function spy() {
    var cur = "";
    all(".ps-sec").forEach(function (s) { if (s.getBoundingClientRect().top < 220) cur = "#" + s.id; });
    links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === cur); });
  }
  window.addEventListener("scroll", spy, { passive: true }); spy();

  // Open every answer when printing
  window.addEventListener("beforeprint", function () {
    all("details").forEach(function (d) { d.open = true; });
    all("[data-pane]").forEach(function (p) { p.hidden = false; });
  });
  window.addEventListener("afterprint", function () { showPart(0); });
})();
