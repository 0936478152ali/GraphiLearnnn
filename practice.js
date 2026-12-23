// Flashcards and the shortcut key game, built from the site's own content
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var tools = (window.GL_DATA || []).filter(function (d) { return d.kind === "Tool"; });
  var known = [];
  try { known = JSON.parse(localStorage.getItem("gl-known")) || []; } catch (e) {}
  var queue, card, flipped;
  function deck() { return tools.filter(function (t) { return known.indexOf(t.title) < 0; }); }
  function face() {
    var box = $("card"); box.textContent = "";
    var add = function (tag, text) { var el = document.createElement(tag); el.textContent = text; box.append(el); return el; };
    $("count").textContent = "Learned " + known.length + " of " + tools.length;
    if (!card) { add("strong", "You learned all the tools!"); add("span", "Press Start over to review again."); return; }
    if (!flipped) { var img = add("img", ""); img.src = card.icon; img.alt = ""; add("strong", card.title); add("span", "Click to see what it does"); }
    else { add("strong", card.title); add("span", card.text); add("span", card.key ? "Shortcut: " + card.key : ""); }
  }
  function next() {
    if (!queue.length) queue = deck().sort(function () { return Math.random() - 0.5; });
    card = queue.shift(); flipped = false; face();
  }
  function store() { try { localStorage.setItem("gl-known", JSON.stringify(known)); } catch (e) {} }
  $("card").onclick = function () { if (card) { flipped = !flipped; face(); } };
  $("again").onclick = next;
  $("got").onclick = function () { if (card) { known.push(card.title); store(); queue = queue.filter(function (t) { return t !== card; }); next(); } };
  $("restart").onclick = function () { known = []; store(); queue = []; next(); };
  queue = []; next();

  // Shortcut key game
  var keys = (window.GL_DATA || []).filter(function (d) { return d.kind === "Shortcut" && /^[A-Z]$/.test(d.key); });
  var round = [], n = 0, score = 0, playing = false, ROUNDS = 10;
  function ask(msg) {
    if (n >= ROUNDS) {
      playing = false;
      var best = 0; try { best = Math.max(Number(localStorage.getItem("gl-key-best")) || 0, score); localStorage.setItem("gl-key-best", best); } catch (e) {}
      $("prompt").textContent = "You scored " + score + " / " + ROUNDS;
      $("feedback").textContent = msg + " Best: " + best + " / " + ROUNDS; return;
    }
    $("prompt").textContent = (n + 1) + ". Press the key for: " + round[n].title;
    $("feedback").textContent = msg;
  }
  function press(k) {
    if (!playing) return;
    var right = round[n].key, ok = k === right;
    if (ok) score++;
    var msg = ok ? "Correct!" : "Not quite, it is " + right + "."; n++; ask(msg);
  }
  $("play").onclick = function () {
    round = keys.slice().sort(function () { return Math.random() - 0.5; }).slice(0, ROUNDS);
    n = 0; score = 0; playing = true; ask(""); this.textContent = "Restart game"; this.blur();
  };
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (l) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = l; b.onclick = function () { press(l); }; $("keys").append(b);
  });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
  });
})();
