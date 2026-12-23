// GraphiLearn extra features: menu, dark mode, site search, notes, read aloud
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var make = function (tag, cls, text) { var el = doc.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  var get = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var button = function (cls, text, fn) { var b = make("button", cls, text); b.type = "button"; b.onclick = fn; return b; };

  var wrap = doc.querySelector(".nav-wrap"), nav = wrap && wrap.querySelector("nav");
  if (nav) {
    root.classList.add("js");
    var actions = make("div", "head-actions");
    var finder = make("dialog", "finder"), input = make("input", "field"), results = make("div");
    input.type = "search"; input.placeholder = "Search tools, lessons and shortcuts…";
    input.setAttribute("aria-label", "Search the website");
    finder.append(input, results); doc.body.append(finder);
    var show = function () {
      var q = input.value.trim().toLowerCase(); results.textContent = "";
      var hits = (window.GL_DATA || []).filter(function (d) { return (d.title + " " + d.text).toLowerCase().indexOf(q) > -1; }).slice(0, 12);
      hits.forEach(function (d) {
        var a = make("a"); a.href = d.url; a.append(make("strong", "", d.title), make("small", "", d.kind + " • " + d.text));
        a.onclick = function () { finder.close(); }; results.append(a);
      });
      if (!hits.length) results.append(make("p", "muted", "No match found."));
    };
    input.oninput = show;
    finder.onclick = function (e) { if (e.target === finder) finder.close(); };
    var openSearch = function () { if (finder.open) return; finder.showModal(); input.value = ""; show(); input.focus(); };
    doc.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); openSearch(); }
    });
    var theme = button("icon-btn", "", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next; set("gl-theme", next); label();
    });
    var label = function () {
      var dark = root.dataset.theme === "dark";
      theme.textContent = dark ? "☀" : "☾";
      theme.setAttribute("aria-label", dark ? "Use light mode" : "Use dark mode");
    };
    label();
    var menu = button("icon-btn menu-btn", "☰", function () { menu.setAttribute("aria-expanded", nav.classList.toggle("open")); });
    menu.setAttribute("aria-label", "Menu"); menu.setAttribute("aria-expanded", "false");
    actions.append(button("icon-btn", "⌕ Search", openSearch), theme, menu);
    nav.before(actions);
  }

  // Lesson pages: read aloud and personal notes
  var main = doc.querySelector(".tut-main");
  if (main) {
    var page = location.pathname.split("/").pop().replace(/\.html$/, "") + ".html";
    if ("speechSynthesis" in window) {
      var reading = false;
      var read = button("btn", "🔊 Read this lesson", function () {
        speechSynthesis.cancel();
        if (reading) return stop();
        var parts = Array.prototype.map.call(main.querySelectorAll(".panel h2, .panel p, .panel li"), function (e) { return e.textContent.trim(); });
        var u = new SpeechSynthesisUtterance(parts.join(". "));
        u.lang = "en-US"; u.onend = u.onerror = stop; reading = true; read.textContent = "■ Stop reading";
        speechSynthesis.speak(u);
      });
      var stop = function () { reading = false; read.textContent = "🔊 Read this lesson"; };
      var row = make("div", "row"); row.style.marginBottom = "14px"; row.append(read); main.prepend(row);
      window.addEventListener("pagehide", function () { speechSynthesis.cancel(); });
    }
    var panel = make("section", "panel"), area = make("textarea", "field");
    area.rows = 5; area.placeholder = "Write what you learned here…"; area.value = get("gl-note-" + page);
    area.setAttribute("aria-label", "My notes");
    area.oninput = function () { set("gl-note-" + page, area.value); };
    panel.append(make("h2", "", "My Notes"), make("p", "muted", "Saved automatically on this device."), area);
    main.querySelector(".pn-row").before(panel);
  }
})();
