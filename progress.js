// My Progress page and practice certificate
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var done = read("gl-done", []).length, quiz = read("gl-best", 0), game = read("gl-key-best", 0), cards = read("gl-known", []).length;
  $("s-lessons").textContent = done + " / 10";
  $("s-quiz").textContent = quiz + " / 10";
  $("s-game").textContent = game + " / 10";
  $("meter").style.width = done * 10 + "%";
  $("s-cards").textContent = "Tool flashcards learned: " + cards + " / 24";
  var ready = done >= 10 && quiz >= 8;
  $("locked").hidden = ready; $("unlocked").hidden = !ready;
  $("name").oninput = function () {
    var v = this.value.trim(); $("cert").hidden = !v; $("print").hidden = !v; $("who").textContent = v;
    $("date").textContent = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  };
  $("print").onclick = function () { document.body.classList.add("print-cert"); window.print(); };
  window.onafterprint = function () { document.body.classList.remove("print-cert"); };
  $("reset").onclick = function () {
    if (!confirm("Erase your lessons, scores, flashcards, notes, checklists and studio drawing on this device?")) return;
    try {
      Object.keys(localStorage).forEach(function (k) { if (/^gl-(done|best|key-best|known|note-|steps-|check-|studio)/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
    location.reload();
  };
})();
