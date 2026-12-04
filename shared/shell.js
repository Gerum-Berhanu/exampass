/* Shared shell: theme, sidebar, questions. Math is pre-rendered HTML + inlined katex.css. */
(function () {
  "use strict";

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function initTheme() {
    var themeBtn = document.getElementById("theme-toggle");
    if (!themeBtn) return;
    function paintTheme() {
      var dark = document.documentElement.classList.contains("dark");
      themeBtn.textContent = dark ? "Light" : "Dark";
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    }
    paintTheme();
    themeBtn.addEventListener("click", function () {
      document.documentElement.classList.toggle("dark");
      var dark = document.documentElement.classList.contains("dark");
      try { localStorage.setItem("notes-theme", dark ? "dark" : "light"); } catch (e) {}
      paintTheme();
    });
  }

  function initSidebar() {
    var btn = document.getElementById("nav-toggle");
    var nav = document.getElementById("sidebar");
    if (!btn || !nav) return;

    function mark() {
      var links = Array.prototype.filter.call(nav.querySelectorAll("a[href^='#']"), function (a) {
        return document.getElementById(a.getAttribute("href").slice(1));
      });
      var line = 110;
      var current = links[0];
      for (var i = 0; i < links.length; i++) {
        var el = document.getElementById(links[i].getAttribute("href").slice(1));
        if (el.getBoundingClientRect().top <= line) current = links[i];
      }
      for (var j = 0; j < links.length; j++) {
        if (links[j] === current) links[j].classList.add("here");
        else links[j].classList.remove("here");
      }
      if (current && !nav.hasAttribute("hidden")) {
        var top = current.offsetTop;
        var bottom = top + current.offsetHeight;
        if (top < nav.scrollTop + 8) nav.scrollTop = Math.max(0, top - 12);
        else if (bottom > nav.scrollTop + nav.clientHeight - 8) nav.scrollTop = bottom - nav.clientHeight + 12;
      }
    }

    btn.addEventListener("click", function () {
      var open = nav.hasAttribute("hidden");
      if (open) {
        nav.removeAttribute("hidden");
        document.body.classList.add("nav-open");
      } else {
        nav.setAttribute("hidden", "");
        document.body.classList.remove("nav-open");
      }
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Sections";
      if (open) mark();
    });

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        mark();
        ticking = false;
      });
    }, { passive: true });
    mark();
  }

  function initQuestions() {
    var articles = document.querySelectorAll("article.q");
    if (!articles.length) return;

    var pickKey = document.body.getAttribute("data-picks-key") || "mock-exam-picks";
    var picks = {};
    try { picks = JSON.parse(localStorage.getItem(pickKey) || "{}") || {}; } catch (e) { picks = {}; }

    function savePicks() {
      try { localStorage.setItem(pickKey, JSON.stringify(picks)); } catch (e) {}
    }

    function letterFromAnswer(panel) {
      var strong = panel.querySelector("strong");
      if (!strong) return -1;
      var match = strong.textContent.trim().match(/^([A-Da-d])/);
      return match ? match[1].toUpperCase().charCodeAt(0) - 65 : -1;
    }

    function clearGrade(list) {
      list.querySelectorAll("li").forEach(function (li) {
        li.classList.remove("right", "wrong");
      });
    }

    function grade(article) {
      var list = article.querySelector("ol.choices");
      var panel = article.querySelector(".answer");
      if (!list || !panel || panel.hasAttribute("hidden")) return;
      clearGrade(list);
      var correct = letterFromAnswer(panel);
      var items = list.querySelectorAll("li");
      if (correct >= 0 && items[correct]) items[correct].classList.add("right");
      var picked = list.querySelector("li.picked");
      if (picked && !picked.classList.contains("right")) picked.classList.add("wrong");
    }

    function ensureActions(article, wantsClear) {
      var reveal = article.querySelector(".reveal");
      var panel = article.querySelector(".answer");
      if (!reveal || !panel) return null;
      var actions = article.querySelector(".actions");
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "actions";
        reveal.parentNode.insertBefore(actions, reveal);
        actions.appendChild(reveal);
      }
      var clearEl = actions.querySelector(".clear-pick");
      if (wantsClear && !clearEl) {
        clearEl = document.createElement("button");
        clearEl.type = "button";
        clearEl.className = "clear-pick";
        clearEl.textContent = "Clear";
        actions.appendChild(clearEl);
      }
      return actions;
    }

    function promptHasBlankMarks(article) {
      if (article.classList.contains("blank")) return true;
      if (article.querySelector(".blank-input, .blank-slot")) return true;
      var chunks = [];
      for (var i = 0; i < article.children.length; i++) {
        var child = article.children[i];
        if (child.classList.contains("answer") || child.classList.contains("actions") || child.classList.contains("choices")) break;
        chunks.push(child.textContent || "");
      }
      return /_{3,}/.test(chunks.join(" "));
    }

    function materializeBlankInputs(article) {
      var existing = article.querySelectorAll(".blank-input");
      if (existing.length) return Array.prototype.slice.call(existing);

      article.querySelectorAll(".blank-slot").forEach(function (slot) {
        if (slot.querySelector(".blank-input")) return;
        var input = document.createElement("input");
        input.type = "text";
        input.className = "blank-input";
        input.setAttribute("aria-label", "Your answer");
        input.autocomplete = "off";
        input.spellcheck = false;
        slot.appendChild(input);
      });

      var skip = function (node) {
        return !!(node.parentElement && node.parentElement.closest(".answer, .actions, .blank-input, script, style"));
      };
      var walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, null);
      var textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach(function (node) {
        if (skip(node) || !node.nodeValue || !/_{3,}/.test(node.nodeValue)) return;
        var parts = node.nodeValue.split(/(_{3,})/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (/^_{3,}$/.test(part)) {
            var input = document.createElement("input");
            input.type = "text";
            input.className = "blank-input";
            input.setAttribute("aria-label", "Your answer");
            input.autocomplete = "off";
            input.spellcheck = false;
            frag.appendChild(input);
          } else if (part) {
            frag.appendChild(document.createTextNode(part));
          }
        });
        node.parentNode.replaceChild(frag, node);
      });

      return Array.prototype.slice.call(article.querySelectorAll(".blank-input"));
    }

    function readBlanks(inputs) {
      return inputs.map(function (input) { return input.value; });
    }

    function writeBlanks(inputs, values) {
      inputs.forEach(function (input, i) {
        input.value = values && values[i] != null ? values[i] : "";
      });
    }

    function clearBlankState(article, index, inputs) {
      writeBlanks(inputs, []);
      delete picks[String(index)];
      savePicks();
    }

    articles.forEach(function (article, index) {
      var list = article.querySelector("ol.choices");
      var panel = article.querySelector(".answer");
      var isBlank = !list && promptHasBlankMarks(article);

      if (list) {
        ensureActions(article, true);
        var items = Array.prototype.slice.call(list.querySelectorAll("li"));
        function clearPick() {
          items.forEach(function (li) { li.classList.remove("picked", "right", "wrong"); });
          delete picks[String(index)];
          savePicks();
          if (panel && !panel.hasAttribute("hidden")) grade(article);
        }
        items.forEach(function (li) {
          li.setAttribute("tabindex", "0");
          li.setAttribute("role", "button");
          function pick() {
            items.forEach(function (other) { other.classList.remove("picked"); });
            li.classList.add("picked");
            picks[String(index)] = items.indexOf(li);
            savePicks();
            grade(article);
          }
          li.addEventListener("click", pick);
          li.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              pick();
            }
          });
        });
        var savedPick = picks[String(index)];
        if (typeof savedPick === "number" && items[savedPick]) items[savedPick].classList.add("picked");
        var clearMc = article.querySelector(".clear-pick");
        if (clearMc) clearMc.addEventListener("click", clearPick);
        return;
      }

      if (isBlank) {
        article.classList.add("blank");
        var inputs = materializeBlankInputs(article);
        if (!inputs.length) return;
        ensureActions(article, true);
        var savedBlank = picks[String(index)];
        if (savedBlank && Array.isArray(savedBlank.blanks)) writeBlanks(inputs, savedBlank.blanks);
        inputs.forEach(function (input) {
          input.addEventListener("input", function () {
            var values = readBlanks(inputs);
            if (values.every(function (v) { return !String(v).trim(); })) delete picks[String(index)];
            else picks[String(index)] = { blanks: values };
            savePicks();
          });
        });
        var clearBlank = article.querySelector(".clear-pick");
        if (clearBlank) {
          clearBlank.addEventListener("click", function () {
            clearBlankState(article, index, inputs);
          });
        }
        return;
      }

      // Workout / other non-choice items: freeform work area + Clear
      article.classList.add("workout");
      var work = article.querySelector("textarea.work-input");
      if (!work) {
        var wrap = document.createElement("div");
        wrap.className = "work-area";
        work = document.createElement("textarea");
        work.className = "work-input";
        work.rows = 4;
        work.setAttribute("aria-label", "Your work");
        work.placeholder = "Your work…";
        work.spellcheck = false;
        wrap.appendChild(work);
        var insertBefore = article.querySelector(".actions, .reveal, .answer");
        if (insertBefore) article.insertBefore(wrap, insertBefore);
        else article.appendChild(wrap);
      }
      ensureActions(article, true);
      var savedWork = picks[String(index)];
      if (savedWork && typeof savedWork.work === "string") work.value = savedWork.work;
      work.addEventListener("input", function () {
        if (!String(work.value).trim()) delete picks[String(index)];
        else picks[String(index)] = { work: work.value };
        savePicks();
      });
      var clearWork = article.querySelector(".clear-pick");
      if (clearWork) {
        clearWork.addEventListener("click", function () {
          work.value = "";
          delete picks[String(index)];
          savePicks();
        });
      }
    });

    document.querySelectorAll(".reveal").forEach(function (button) {
      button.addEventListener("click", function () {
        var article = button.closest("article.q");
        var panel = article ? article.querySelector(".answer") : null;
        if (!panel) return;
        var open = panel.hasAttribute("hidden");
        if (open) {
          panel.removeAttribute("hidden");
          grade(article);
        } else {
          panel.setAttribute("hidden", "");
          var list = article.querySelector("ol.choices");
          if (list) clearGrade(list);
        }
        button.textContent = open ? "Hide answer" : "Show answer";
      });
    });

    function ensureToolbarControls() {
      var toolbar = document.querySelector(".q-toolbar");
      if (!toolbar) {
        var first = document.querySelector("article.q");
        if (!first) return;
        toolbar = document.createElement("div");
        toolbar.className = "q-toolbar";
        first.parentNode.insertBefore(toolbar, first);
      }
      var showAll = document.getElementById("show-all");
      if (!showAll) {
        showAll = document.createElement("button");
        showAll.id = "show-all";
        showAll.className = "show-all";
        showAll.type = "button";
        showAll.textContent = "Show all answers";
        var clearBtn = document.getElementById("clear-all");
        if (clearBtn && clearBtn.parentNode === toolbar) toolbar.insertBefore(showAll, clearBtn);
        else toolbar.insertBefore(showAll, toolbar.firstChild);
      }
      if (!document.getElementById("clear-all")) {
        var clearAllBtn = document.createElement("button");
        clearAllBtn.id = "clear-all";
        clearAllBtn.className = "clear-all";
        clearAllBtn.type = "button";
        clearAllBtn.textContent = "Clear all answers";
        toolbar.appendChild(clearAllBtn);
      }
    }

    ensureToolbarControls();

    var showAll = document.getElementById("show-all");
    if (showAll) {
      showAll.addEventListener("click", function () {
        document.querySelectorAll("article.q").forEach(function (article) {
          var panel = article.querySelector(".answer");
          var reveal = article.querySelector(".reveal");
          if (panel) {
            panel.removeAttribute("hidden");
            grade(article);
          }
          if (reveal) reveal.textContent = "Hide answer";
        });
      });
    }

    var clearAll = document.getElementById("clear-all");
    if (clearAll) {
      clearAll.addEventListener("click", function () {
        picks = {};
        savePicks();
        document.querySelectorAll("article.q").forEach(function (article) {
          var list = article.querySelector("ol.choices");
          if (list) {
            list.querySelectorAll("li").forEach(function (li) {
              li.classList.remove("picked", "right", "wrong");
            });
          }
          article.querySelectorAll(".blank-input").forEach(function (input) {
            input.value = "";
          });
          article.querySelectorAll("textarea.work-input").forEach(function (area) {
            area.value = "";
          });
          var panel = article.querySelector(".answer");
          var reveal = article.querySelector(".reveal");
          if (panel) panel.setAttribute("hidden", "");
          if (reveal) reveal.textContent = "Show answer";
        });
      });
    }
  }

  ready(function () {
    initTheme();
    initSidebar();
    initQuestions();
  });
})();
