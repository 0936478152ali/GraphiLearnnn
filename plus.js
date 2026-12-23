// Extra features: offline use, text size, step checklist, lesson check, studio autosave, backup
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var make = function (tag, cls, text) { var el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var page = location.pathname.split("/").pop().replace(/\.html$/, "");

  // Works offline after the first visit (only when the site is hosted online)
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  // Bigger text button
  var actions = document.querySelector(".head-actions");
  if (get("gl-big") === "1") document.documentElement.classList.add("big-text");
  if (actions) {
    var size = make("button", "icon-btn", "A+"); size.type = "button";
    size.setAttribute("aria-label", "Bigger text");
    size.setAttribute("aria-pressed", get("gl-big") === "1");
    size.onclick = function () {
      var on = document.documentElement.classList.toggle("big-text");
      size.setAttribute("aria-pressed", on); set("gl-big", on ? "1" : "0");
    };
    actions.prepend(size);
    var finder = size.nextElementSibling; if (finder) { finder.classList.add("search-btn"); finder.setAttribute("aria-label", "Search"); }
  }

  var CHECKS = {"1":[["Which key selects the healing tools?",["J","H","B"]],["How do you sample clean skin with the Healing Brush?",["Alt + click","Shift + click","Double-click"]],["Why duplicate the layer first?",["To keep the original safe","To make the file smaller","To add color"]]],"2":[["What does the Clone Stamp do?",["Copies pixels from one area to another","Blurs the whole image","Crops the photo"]],["How do you choose the sample area?",["Alt + click","Ctrl + click","Press Enter"]],["Why clone on a new layer?",["The original photo stays unchanged","It prints faster","It adds a border"]]],"3":[["Which command adds a picture to your canvas?",["File > Place Embedded","File > Close","Image > Mode"]],["Which shortcut starts Free Transform?",["Ctrl + T","Ctrl + D","Ctrl + J"]],["What helps you line up a collage?",["Guides and a grid layout","The Dodge tool","The History Brush"]]],"4":[["Where is the High Pass filter?",["Filter > Other","File > Export","Layer > New"]],["Which blend mode is often used with High Pass?",["Overlay","Dissolve","Darken"]],["What can too much sharpening cause?",["Halos around edges","A smaller canvas","Missing layers"]]],"5":[["What does a layer mask do?",["Hides parts without deleting them","Deletes pixels forever","Changes the file format"]],["Which command finds the subject for you?",["Select > Subject","Image > Trim","View > Rulers"]],["Which format keeps a transparent background?",["PNG","JPG","BMP"]]],"6":[["Which text should be the biggest?",["The headline","The small details","The file name"]],["Which key selects the Type tool?",["T","V","Z"]],["What is a call to action?",["Words that tell people what to do next","A type of brush","A color mode"]]],"7":[["What makes the layer underneath show through?",["Lowering the opacity","Locking the layer","Renaming the layer"]],["Which shortcut duplicates a layer?",["Ctrl + J","Ctrl + K","Ctrl + Q"]],["Which key selects the Move tool?",["V","M","L"]]],"8":[["Where does a clipped image show?",["Only inside the layer below","On the whole canvas","Only in the menu"]],["Where should the image layer be?",["Directly above the shape","Below the background","In a separate file"]],["Which shortcut creates a clipping mask on Windows?",["Alt + Ctrl + G","Ctrl + G","Ctrl + Shift + N"]]],"9":[["How do you draw a perfect circle?",["Hold Shift while dragging","Hold Tab","Press Caps Lock"]],["Which colors suit a simple logo?",["Two or three","As many as possible","Fifteen or more"]],["Which file should you keep for later editing?",["PSD","JPG","GIF"]]],"10":[["Which panel do you use for animation?",["Timeline","Swatches","History"]],["What controls how long a frame shows?",["Frame delay","Opacity","Feather"]],["Which setting repeats the animation without stopping?",["Looping: Forever","Looping: Once","Resample"]]]};
  var main = document.querySelector(".tut-main");
  if (main) {
    // Tick off each step
    var key = "gl-steps-" + page, ticked = [];
    try { ticked = JSON.parse(get(key)) || []; } catch (e) {}
    if (!Array.isArray(ticked)) ticked = [];
    Array.prototype.forEach.call(main.querySelectorAll(".steps > li"), function (li, i) {
      var label = make("label", "step-check"), box = make("input");
      box.type = "checkbox"; box.checked = ticked[i] === true;
      var draw = function () { li.classList.toggle("step-done", box.checked); };
      box.onchange = function () { ticked[i] = box.checked; set(key, JSON.stringify(ticked)); draw(); };
      label.append(box, document.createTextNode("Done")); li.append(label); draw();
    });

    // Short check after the lesson
    var questions = CHECKS[Number(page.slice(-2))];
    if (questions) {
      var panel = make("section", "panel check-panel"), form = make("form"), result = make("p");
      result.setAttribute("role", "status");
      var best = Number(get("gl-check-" + page)) || 0;
      panel.append(make("h2", "", "Check Yourself"), make("p", "muted", best ? "Your best so far: " + best + " / 3" : "Three quick questions about this lesson."));
      var sets = questions.map(function (q, n) {
        var field = make("fieldset", "check-q"); field.append(make("legend", "", (n + 1) + ". " + q[0]));
        q[1].map(function (text, i) { return { text: text, ok: i === 0, order: Math.random() }; })
          .sort(function (a, b) { return a.order - b.order; })
          .forEach(function (c) {
            var label = make("label"), radio = make("input");
            radio.type = "radio"; radio.name = "q" + n; radio.required = true; radio.dataset.ok = c.ok ? "1" : "";
            label.append(radio, document.createTextNode(" " + c.text)); field.append(label);
          });
        form.append(field); return field;
      });
      var go = make("button", "btn", "Check my answers"); go.type = "submit";
      form.append(go, result);
      form.onchange = function () {
        result.textContent = "";
        Array.prototype.forEach.call(form.querySelectorAll("label"), function (l) { l.classList.remove("right", "wrong"); });
      };
      form.onsubmit = function (e) {
        e.preventDefault(); var score = 0;
        sets.forEach(function (field) {
          Array.prototype.forEach.call(field.querySelectorAll("input"), function (r) {
            if (r.dataset.ok) r.parentNode.classList.add("right");
            if (r.checked && r.dataset.ok) score++;
            else if (r.checked) r.parentNode.classList.add("wrong");
          });
        });
        best = Math.max(best, score); set("gl-check-" + page, best);
        result.textContent = "You got " + score + " out of 3." + (score === 3 ? " Great work!" : " Green shows the correct answers.");
      };
      panel.append(form); main.querySelector(".pn-row").before(panel);
    }
    var print = make("button", "btn", "Print this lesson"); print.type = "button"; print.onclick = function () { window.print(); };
    var row = main.querySelector(":scope > .row");
    if (!row) { row = make("div", "row"); main.prepend(row); }
    row.append(print);
  }

  // Practice Studio keeps your drawing after a refresh
  var pad = $("pad");
  if (pad) {
    var saved = get("gl-studio"), touched = false, ready = !saved;
    var keep = function () { if (ready && touched) set("gl-studio", pad.toDataURL("image/png")); };
    if (saved) {
      var img = new Image();
      img.onload = function () { if (!touched) pad.getContext("2d").drawImage(img, 0, 0); ready = true; };
      img.onerror = function () { ready = true; };
      img.src = saved;
    }
    var later = function () { touched = true; setTimeout(keep, 300); };
    pad.addEventListener("pointerdown", later);
    pad.addEventListener("pointerup", later);
    document.querySelector("main").addEventListener("click", function (e) { if (e.target.closest("[data-action]")) later(); });
    document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") later(); });
    $("photo").addEventListener("change", function () { touched = true; setTimeout(keep, 1500); });
    window.addEventListener("pagehide", keep);
  }

  // Back up and restore progress
  var backup = $("backup"), OK = /^gl-(done|best|key-best|known|links|note-|steps-|check-)/;
  if (backup) {
    backup.onclick = function () {
      var data = {};
      try { Object.keys(localStorage).forEach(function (k) { if (OK.test(k)) data[k] = localStorage.getItem(k); }); } catch (e) {}
      var url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" })), a = make("a");
      a.href = url; a.download = "graphilearn-progress.json"; a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      $("backup-msg").textContent = "Backup downloaded.";
    };
    $("restore").onchange = function () {
      var file = this.files[0]; this.value = ""; if (!file) return;
      var fail = function () { $("backup-msg").textContent = "That file is not a GraphiLearn backup."; };
      file.text().then(function (text) {
        var data = JSON.parse(text);
        var keys = Object.keys(data).filter(function (k) { return OK.test(k) && typeof data[k] === "string"; });
        if (!keys.length) return fail();
        if (!confirm("Replace the progress on this device with the backup?")) return;
        keys.forEach(function (k) { set(k, data[k]); });
        location.reload();
      }).catch(fail);
    };
  }
})();
