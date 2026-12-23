// Quiz questions: [question, [choices], index of correct choice]
// To add a question, copy one line and edit it.
var QUESTIONS = [
  ["What is Adobe Photoshop mainly used for?", ["Photo editing and graphic design", "Writing letters", "Making spreadsheets", "Sending email"], 0],
  ["Which key selects the Move Tool?", ["M", "V", "T", "B"], 1],
  ["Which key selects the Marquee Tool?", ["M", "L", "W", "Q"], 0],
  ["Which tool draws a freehand selection?", ["Crop", "Lasso", "Zoom", "Hand"], 1],
  ["Which key selects the Crop Tool?", ["R", "K", "C", "P"], 2],
  ["Which tool copies pixels from one area of an image to another?", ["Clone Stamp", "Eyedropper", "Type", "Hand"], 0],
  ["Which tool removes blemishes by blending them with the surrounding area?", ["Pen", "Healing Brush", "Rectangle", "Marquee"], 1],
  ["A clipping mask makes an image appear only inside what?", ["The canvas border", "The layer or shape below it", "The toolbar", "The menu bar"], 1],
  ["Which key selects the Brush Tool?", ["B", "H", "E", "U"], 0],
  ["Which key selects the Eraser Tool?", ["R", "D", "E", "X"], 2],
  ["Which key selects the Type Tool?", ["Y", "T", "A", "P"], 1],
  ["Which key selects the Zoom Tool?", ["Z", "O", "H", "F"], 0],
  ["What is the Windows shortcut for Undo?", ["Ctrl + U", "Ctrl + Z", "Ctrl + Y", "Alt + U"], 1],
  ["What does Ctrl + J do?", ["Duplicate layer", "Merge layers", "New document", "Deselect"], 0],
  ["What does Ctrl + T do?", ["Type text", "Free Transform", "New tab", "Trim"], 1],
  ["What does Ctrl + D do?", ["Delete layer", "Duplicate file", "Deselect", "Default colors"], 2],
  ["Which shortcut creates a new layer?", ["Ctrl + Shift + N", "Ctrl + L", "Shift + L", "Alt + N"], 0],
  ["Which key switches the foreground and background colors?", ["S", "X", "F", "C"], 1]
];

(function () {
  "use strict";
  var box = document.getElementById("quiz"), set, at, score, missed;
  var LENGTH = 10;
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function add(tag, text, cls) {
    var el = document.createElement(tag);
    el.textContent = text || ""; if (cls) el.className = cls;
    box.append(el); return el;
  }
  function button(text, cls, fn) {
    var b = add("button", text, cls); b.type = "button"; b.onclick = fn; return b;
  }
  function best() { try { return Number(localStorage.getItem("gl-best")) || 0; } catch (e) { return 0; } }
  function start() { set = shuffle(QUESTIONS).slice(0, LENGTH); at = 0; score = 0; missed = []; ask(); }
  function ask() {
    box.textContent = "";
    var q = set[at], right = q[1][q[2]];
    add("p", "Question " + (at + 1) + " of " + set.length + " • Score " + score, "num");
    var bar = add("div", "", "bar"), fill = document.createElement("i");
    fill.style.width = (at / set.length) * 100 + "%"; bar.append(fill);
    add("h2", q[0]);
    var choices = shuffle(q[1]).map(function (c) {
      return button(c, "choice", function () {
        choices.forEach(function (b) {
          b.disabled = true;
          if (b.textContent === right) b.classList.add("right");
        });
        if (c === right) score++;
        else { this.classList.add("wrong"); missed.push(q[0] + " Answer: " + right); }
        var msg = add("p", c === right ? "Correct!" : "Not quite. The answer is " + right + ".");
        msg.setAttribute("role", "status");
        button(at + 1 < set.length ? "Next question →" : "See my score", "btn", function () {
          at++; if (at < set.length) ask(); else finish();
        }).focus();
      });
    });
  }
  function finish() {
    box.textContent = "";
    var top = Math.max(best(), score);
    try { localStorage.setItem("gl-best", top); } catch (e) {}
    add("p", "Your result", "num");
    add("p", score + " / " + set.length, "score");
    add("p", score >= 8 ? "Excellent work!" : score >= 5 ? "Good job. Review the items below." : "Keep practicing, then try again.");
    add("p", "Best score on this device: " + top + " / " + LENGTH, "muted");
    if (missed.length) {
      add("h3", "Review");
      var ul = add("ul", "", "clean");
      missed.forEach(function (m) { var li = document.createElement("li"); li.textContent = m; ul.append(li); });
    }
    button("Try again", "btn", start);
  }
  button("Start the quiz", "btn btn-lg", start);
})();
