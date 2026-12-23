// GraphiLearn shared interactions
(function () {
  "use strict";
  var load = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v && (!Array.isArray(d) || Array.isArray(v)) ? v : d; } catch (e) { return d; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var make = function (tag, cls) { var el = document.createElement(tag); if (cls) el.className = cls; return el; };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Scroll progress bar and back-to-top button
  var bar = make("div", "progress"), top = make("button", "to-top");
  top.type = "button"; top.textContent = "↑"; top.hidden = true;
  top.setAttribute("aria-label", "Back to top");
  top.onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
  document.body.append(bar, top);
  window.addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    top.hidden = window.scrollY < 400;
  }, { passive: true });

  // Fade sections in while scrolling
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); }
      });
    });
    all(".panel, .tut-card, .b, .card, .research-card, .sc, .section-head").forEach(function (el) {
      el.classList.add("reveal"); io.observe(el);
    });
  }

  // Click a lesson picture to enlarge it
  var pics = all(".panel figure img, .feat-img figure img");
  if (pics.length && window.HTMLDialogElement) {
    var box = make("dialog", "lightbox"), big = make("img");
    box.append(big); document.body.append(box);
    box.onclick = function () { box.close(); };
    pics.forEach(function (img) {
      img.classList.add("zoomable"); img.tabIndex = 0;
      var open = function () { big.src = img.src; big.alt = img.alt; box.showModal(); };
      img.onclick = open;
      img.onkeydown = function (e) { if (e.key === "Enter") open(); };
    });
  }

  // Search boxes on the Tools and Shortcut Keys pages
  function search(host, hint, itemSel, groupSel) {
    var input = make("input", "search"), none = make("p", "note");
    input.type = "search"; input.placeholder = hint; input.setAttribute("aria-label", hint);
    none.textContent = "No match found. Try another word."; none.hidden = true;
    host.before(input, none);
    input.oninput = function () {
      var q = input.value.trim().toLowerCase(), found = 0;
      all(itemSel).forEach(function (el) {
        el.hidden = el.textContent.toLowerCase().indexOf(q) < 0;
        if (!el.hidden) { found++; el.classList.add("shown"); }
      });
      all(groupSel).forEach(function (g) {
        g.hidden = !g.querySelector(itemSel.split(" ").pop() + ":not([hidden])");
      });
      none.hidden = found > 0;
    };
  }
  var firstCat = document.querySelector(".tools-page .cat");
  if (firstCat) search(firstCat, "Search a tool, for example: crop", ".tools-page .tool-card", ".tools-page .cat");
  var tables = document.querySelector(".two-col .sc");
  if (tables) search(tables.parentNode, "Search a shortcut, for example: undo", ".sc tr:not(:first-child)", ".sc");

  // Lesson completion (saved in this browser)
  var main = document.querySelector(".tut-main");
  var done = load("gl-done", []);
  var mark = function () {
    all(".tut-side a[href^='tutorial-']").forEach(function (a) {
      a.classList.toggle("done", done.indexOf(a.getAttribute("href")) > -1);
    });
  };
  if (main) {
    var page = location.pathname.split("/").pop().replace(/\.html$/, "") + ".html";
    var btn = make("button", "btn done-btn"); btn.type = "button";
    var draw = function () {
      var on = done.indexOf(page) > -1;
      btn.setAttribute("aria-pressed", on);
      btn.textContent = on ? "✓ Lesson completed" : "Mark lesson as completed";
      mark();
    };
    btn.onclick = function () {
      var i = done.indexOf(page);
      if (i > -1) done.splice(i, 1); else done.push(page);
      save("gl-done", done); draw();
    };
    main.querySelector(".pn-row").before(btn); draw();
  }
})();
