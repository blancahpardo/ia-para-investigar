(function () {
  "use strict";

  // ---------- Acceso: la contraseña se pide en index.html, que decide qué versión se abre ----------
  function reveal() {
    document.getElementById("app").style.display = "flex";
    initApp();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var ok = false;
    try {
      ok = sessionStorage.getItem("iainv_version") === "nueva";
    } catch (e) {}
    if (ok) reveal();
    else location.replace("index.html");
  });

  // ---------- Helpers DOM ----------
  function el(tag, opts) {
    opts = opts || {};
    var node = document.createElement(tag);
    if (opts.cls) node.className = opts.cls;
    if (opts.text !== undefined) node.textContent = opts.text;
    if (opts.attrs) {
      Object.keys(opts.attrs).forEach(function (k) {
        node.setAttribute(k, opts.attrs[k]);
      });
    }
    return node;
  }

  // Markup mínimo: **texto** -> resaltado (<mark>), *texto* -> cursiva (referencias APA). Nada más se interpreta.
  function markup(text) {
    var parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    var frag = document.createDocumentFragment();
    parts.forEach(function (part) {
      if (!part) return;
      if (part.slice(0, 2) === "**" && part.slice(-2) === "**") {
        frag.appendChild(el("mark", { text: part.slice(2, -2) }));
      } else if (part.charAt(0) === "*" && part.slice(-1) === "*" && part.length > 2) {
        frag.appendChild(el("em", { text: part.slice(1, -1) }));
      } else {
        frag.appendChild(document.createTextNode(part));
      }
    });
    return frag;
  }

  function mmss(str) {
    if (!str) return null;
    var p = str.split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  function fmt(sec) {
    var s = Math.abs(Math.round(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  // ---------- Modal genérico ----------
  var modalRoot = null;
  function ensureModalRoot() {
    if (!modalRoot) {
      modalRoot = el("div", { cls: "modal-overlay" });
      modalRoot.hidden = true;
      modalRoot.addEventListener("click", function (e) {
        if (e.target === modalRoot) closeModal();
      });
      document.body.appendChild(modalRoot);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !modalRoot.hidden) closeModal();
      });
    }
    return modalRoot;
  }

  function closeModal() {
    if (modalRoot) {
      modalRoot.hidden = true;
      modalRoot.innerHTML = "";
    }
  }

  function openModal(bodyEl, captionNode, extraCls) {
    var root = ensureModalRoot();
    root.innerHTML = "";
    var box = el("div", { cls: "modal-box" + (extraCls ? " " + extraCls : "") });
    var closeBtn = el("button", { cls: "modal-close", text: "✕ Cerrar" });
    closeBtn.addEventListener("click", closeModal);
    box.appendChild(closeBtn);
    box.appendChild(bodyEl);
    if (captionNode) box.appendChild(captionNode);
    root.appendChild(box);
    root.hidden = false;
  }

  function captionEl(text, extraCls) {
    if (!text) return null;
    var c = el("div", { cls: "modal-caption" + (extraCls ? " " + extraCls : "") });
    c.appendChild(markup(text));
    return c;
  }

  function missingBox(src) {
    var ph = el("div", { cls: "modal-missing" });
    ph.appendChild(el("div", { cls: "shot-ph-icon", text: "📸" }));
    ph.appendChild(el("div", { cls: "shot-ph-label", text: "Imagen pendiente de subir" }));
    ph.appendChild(el("div", { cls: "shot-ph-spec", text: src }));
    return ph;
  }

  function openImageModal(src, captionText) {
    var img = el("img", { cls: "modal-img" });
    img.src = src;
    img.oncontextmenu = function () {
      return false;
    };
    img.addEventListener("error", function () {
      img.replaceWith(missingBox(src));
    });
    openModal(img, captionEl(captionText));
  }

  // Imagen grande con la cita AL LADO (no debajo): para "¡Ojo!" y similares.
  function openSideCaptionModal(src, captionText) {
    var img = el("img", { cls: "modal-img modal-img-big" });
    img.src = src;
    img.oncontextmenu = function () {
      return false;
    };
    img.addEventListener("error", function () {
      img.replaceWith(missingBox(src));
    });
    var wrap = el("div", { cls: "modal-row" });
    wrap.appendChild(img);
    if (captionText) wrap.appendChild(captionEl(captionText, "modal-caption-side"));
    openModal(wrap, null, "modal-box-row");
  }

  function openCitationsModal(items) {
    var wrap = el("div", { cls: "modal-citations" });
    items.forEach(function (item) {
      var p = el("p", { cls: "citation-item" });
      p.appendChild(markup(item));
      wrap.appendChild(p);
    });
    openModal(wrap, null);
  }

  function openMediaModal(tag, src, cls) {
    var m = el(tag, { cls: cls });
    m.controls = true;
    m.controlsList = "nodownload noremoteplayback";
    m.oncontextmenu = function () {
      return false;
    };
    m.src = src;
    openModal(m, null);
  }

  function openPdfModal(src) {
    var frame = el("iframe", { cls: "modal-pdf" });
    frame.src = src + "#toolbar=0&navpanes=0";
    openModal(frame, null);
  }

  function openTextModal(text) {
    openModal(el("p", { cls: "modal-text", text: text }), null);
  }

  // ---------- Imagen con fallback "captura pendiente" ----------
  function buildImageThumb(src, opts) {
    opts = opts || {};
    var wrap = el("div", { cls: "img-thumb" });
    if (opts.topLabel) wrap.appendChild(el("div", { cls: "img-top-label", text: opts.topLabel }));
    var frame = el("div", { cls: "img-frame" });
    var img = el("img", { cls: "img-clickable" });
    img.src = src;
    img.alt = opts.alt || opts.topLabel || "";
    var ph = el("div", { cls: "shot-placeholder" });
    ph.appendChild(el("div", { cls: "shot-ph-icon", text: "📸" }));
    ph.appendChild(el("div", { cls: "shot-ph-label", text: "Captura pendiente" }));
    if (opts.captureSpec) ph.appendChild(el("div", { cls: "shot-ph-spec", text: opts.captureSpec }));
    ph.style.display = "none";
    img.addEventListener("error", function () {
      img.style.display = "none";
      ph.style.display = "flex";
    });
    img.addEventListener("click", function () {
      openImageModal(src, opts.caption);
    });
    frame.appendChild(img);
    frame.appendChild(ph);
    wrap.appendChild(frame);
    return wrap;
  }

  // ---------- Estado de navegación ----------
  var path = []; // nodos desde la raíz hasta el actual (sin incluir la raíz)
  var coverDismissed = false;

  function currentNode() {
    return path.length ? path[path.length - 1] : CONTENT;
  }
  function parentOf(depth) {
    return depth >= 2 ? path[depth - 2] : CONTENT;
  }
  function goHome() {
    path = [];
    coverDismissed = true;
    render();
  }
  function goInto(node) {
    path.push(node);
    render();
  }
  function goUp() {
    path.pop();
    render();
  }
  function goSibling(delta) {
    if (!path.length) return;
    var parent = parentOf(path.length);
    var idx = parent.children.indexOf(path[path.length - 1]);
    var next = idx + delta;
    if (next < 0 || next >= parent.children.length) return;
    path[path.length - 1] = parent.children[next];
    render();
  }

  // ---------- Piezas visuales comunes ----------
  function buildStrip(node, extras) {
    var strip = el("div", { cls: "strip" });
    if (!path.length) return strip;
    var crumbs = el("div", { cls: "strip-crumbs" });
    // Una píldora por cada nivel de menú por encima de la pantalla actual (bloque y, en el kit, fase).
    path.slice(0, Math.max(1, path.length - 1)).forEach(function (n, i) {
      var pill = el("button", { cls: "strip-pill", text: (n.icon || "") + " " + n.title });
      pill.addEventListener("click", function () {
        path = path.slice(0, i + 1);
        render();
      });
      crumbs.appendChild(pill);
    });
    strip.appendChild(crumbs);
    var right = el("div", { cls: "strip-right" });
    [].concat(extras || []).forEach(function (x) {
      if (x) right.appendChild(x);
    });
    if (path.length > 1) {
      var parent = parentOf(path.length);
      var idx = parent.children.indexOf(node);
      var dots = el("div", { cls: "dots" });
      parent.children.forEach(function (_, i) {
        dots.appendChild(el("span", { cls: "dot" + (i === idx ? " on" : i < idx ? " done" : "") }));
      });
      right.appendChild(dots);
    }
    strip.appendChild(right);
    return strip;
  }

  function buildNav(node) {
    var parent = parentOf(path.length);
    var idx = parent.children.indexOf(node);
    var nav = el("div", { cls: "point-nav" });
    var prev = el("button", { cls: "nav-btn", text: "← Anterior" });
    prev.disabled = idx <= 0;
    prev.addEventListener("click", function () {
      goSibling(-1);
    });
    var mid = el("div", { cls: "nav-mid" });
    var home = el("button", { cls: "nav-btn nav-home", text: "🏠", attrs: { title: "Ir al inicio", "aria-label": "Ir al inicio" } });
    home.addEventListener("click", goHome);
    var up = el("button", { cls: "nav-btn nav-up", text: "☰ Menú" });
    up.addEventListener("click", goUp);
    mid.appendChild(home);
    mid.appendChild(up);
    var next = el("button", { cls: "nav-btn nav-next", text: "Siguiente →" });
    next.disabled = idx >= parent.children.length - 1;
    next.addEventListener("click", function () {
      goSibling(1);
    });
    nav.appendChild(prev);
    nav.appendChild(mid);
    nav.appendChild(next);
    return nav;
  }

  function buildBubbles(keywords) {
    var ul = el("ul", { cls: "bubbles" + (keywords.length > 5 ? " many" : "") });
    keywords.forEach(function (k, i) {
      var li = el("li", { cls: "bubble c" + (i % 4) });
      li.style.animationDelay = i * 0.13 + "s";
      li.appendChild(markup(k));
      ul.appendChild(li);
    });
    return ul;
  }

  function buildTag(tag) {
    var t = el("div", { cls: "tag" });
    var risk = el("div", { cls: "tag-box tag-risk" });
    risk.appendChild(el("div", { cls: "tag-label", text: "⚠️ Aquí la IA puede fallar" }));
    risk.appendChild(el("div", { cls: "tag-text", text: tag.risk.icon + " " + tag.risk.text }));
    var arrow = el("div", { cls: "tag-arrow", text: "➜" });
    var need = el("div", { cls: "tag-box tag-need" });
    need.appendChild(el("div", { cls: "tag-label", text: "🛡️ Y por eso hace falta" }));
    need.appendChild(el("div", { cls: "tag-text", text: tag.need.icon + " " + tag.need.text }));
    t.appendChild(risk);
    t.appendChild(arrow);
    t.appendChild(need);
    return t;
  }

  function buildCards(cards) {
    var n = cards.length;
    var cols = n <= 3 ? n : n === 4 ? 2 : 3;
    var grid = el("div", { cls: "cards" + (n >= 4 ? " cards-h" : "") });
    grid.style.setProperty("--cols", cols);
    cards.forEach(function (c, i) {
      var card = el("div", { cls: "card-item c" + (i % 4) });
      card.style.animationDelay = i * 0.12 + "s";
      card.appendChild(el("div", { cls: "card-item-icon", text: c.icon }));
      var txt = el("div", { cls: "card-item-txt" });
      txt.appendChild(el("div", { cls: "card-item-title", text: c.title }));
      if (c.sub) txt.appendChild(el("div", { cls: "card-item-sub", text: c.sub }));
      card.appendChild(txt);
      grid.appendChild(card);
    });
    return grid;
  }

  function buildButton(cls, icon, label, onClick) {
    var b = el("button", { cls: cls });
    b.appendChild(el("span", { cls: "btn-icon", text: icon }));
    b.appendChild(el("span", { cls: "btn-label", text: label }));
    b.addEventListener("click", onClick);
    return b;
  }

  function buildExtraButton(btn) {
    return buildButton("extra-btn", btn.icon || "🔗", btn.label, function () {
      switch (btn.type) {
        case "image":
          openImageModal(btn.src, btn.caption);
          break;
        case "citations":
          openCitationsModal(btn.items || []);
          break;
        case "audio":
          openMediaModal("audio", btn.src, "modal-audio");
          break;
        case "video":
          openMediaModal("video", btn.src, "modal-video");
          break;
        case "pdf":
          openPdfModal(btn.src);
          break;
      }
    });
  }

  // Cita(s) de fuente: se agrupan en un botón 📖 si alguna imagen trae una referencia externa.
  function collectSources(node) {
    var items = [];
    if (node.source) items.push(node.source);
    (node.images || []).forEach(function (im) {
      if (im.caption && im.caption.indexOf("Elaboración propia (autora: Blanca Hernández Pardo; tomada") !== 0 && items.indexOf(im.caption) < 0) items.push(im.caption);
    });
    return items;
  }

  // ---------- Pantallas ----------
  function renderCover(root, node) {
    var wrap = el("section", { cls: "screen screen-cover" });
    wrap.appendChild(el("div", { cls: "cover-kicker", text: "💬 Conferencia" }));
    wrap.appendChild(el("h1", { cls: "cover-title", text: node.title }));
    wrap.appendChild(el("p", { cls: "cover-tagline", text: node.tagline }));
    wrap.appendChild(el("p", { cls: "cover-desc", text: node.description }));
    var who = el("div", { cls: "cover-who" });
    who.appendChild(el("strong", { text: node.presenter }));
    who.appendChild(el("span", { text: node.institution }));
    wrap.appendChild(who);
    var go = el("button", { cls: "cta-btn", text: "Comencemos ▶" });
    go.addEventListener("click", function () {
      coverDismissed = true;
      render();
    });
    wrap.appendChild(go);
    root.appendChild(wrap);
  }

  function renderClosing(root, node) {
    var wrap = el("section", { cls: "screen screen-cover" });
    wrap.appendChild(el("div", { cls: "cover-kicker", text: "🙌 Muchas gracias" }));
    wrap.appendChild(el("h1", { cls: "cover-title cover-title-sm", text: node.title }));
    wrap.appendChild(el("p", { cls: "cover-tagline", text: node.tagline }));
    wrap.appendChild(el("p", { cls: "cover-desc", text: node.description }));
    var who = el("div", { cls: "cover-who" });
    who.appendChild(el("strong", { text: node.presenter }));
    who.appendChild(el("span", { text: node.institution }));
    wrap.appendChild(who);
    wrap.appendChild(buildNav(node));
    root.appendChild(wrap);
  }

  function renderMenu(root, node) {
    var isRoot = node.id === "root";
    var wrap = el("section", { cls: "screen screen-menu" });
    if (!isRoot) {
      var h = el("h1", { cls: "menu-heading" });
      h.appendChild(el("span", { cls: "menu-heading-icon", text: node.icon || "" }));
      h.appendChild(document.createTextNode(node.title));
      wrap.appendChild(h);
    } else {
      wrap.appendChild(el("h1", { cls: "menu-heading", text: "¿Por dónde empezamos?" }));
    }
    var n = node.children.length;
    var cols = n <= 3 ? n : n === 4 ? 2 : 3;
    var grid = el("div", { cls: "menu-grid" });
    grid.style.setProperty("--cols", cols);
    node.children.forEach(function (child, i) {
      var card = el("button", { cls: "menu-card c" + (i % 4) });
      card.appendChild(el("div", { cls: "menu-num", text: String(isRoot ? i : i + 1) }));
      var body = el("div", { cls: "menu-card-body" });
      body.appendChild(el("div", { cls: "menu-card-title", text: (child.icon ? child.icon + " " : "") + child.title }));
      card.appendChild(body);
      card.addEventListener("click", function () {
        goInto(child);
      });
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    if (!isRoot) {
      var navM = el("div", { cls: "point-nav point-nav-center" });
      var homeM = el("button", { cls: "nav-btn nav-home", text: "🏠 Inicio" });
      homeM.addEventListener("click", goHome);
      navM.appendChild(homeM);
      if (path.length > 1) {
        var upM = el("button", { cls: "nav-btn nav-up", text: "☰ Menú" });
        upM.addEventListener("click", goUp);
        navM.appendChild(upM);
      }
      wrap.appendChild(navM);
    }
    root.appendChild(wrap);
  }

  function renderBig(root, node) {
    var wrap = el("section", { cls: "screen screen-big" });
    wrap.appendChild(buildStrip(node));
    var phrase = el("div", { cls: "big-phrase" });
    node.keywords.forEach(function (line, i) {
      var d = el("div", { cls: "big-line l" + (i % 2) });
      d.appendChild(markup(line));
      phrase.appendChild(d);
    });
    wrap.appendChild(phrase);
    wrap.appendChild(buildNav(node));
    root.appendChild(wrap);
  }

  function renderImageOnly(root, node) {
    var wrap = el("section", { cls: "screen screen-imageonly" });
    wrap.appendChild(
      buildStrip(
        node,
        buildButton("src-btn", "📖", "Fuente", function () {
          openCitationsModal([node.imageOnly.caption]);
        })
      )
    );
    wrap.appendChild(el("h1", { cls: "s-title", text: node.title }));
    var frame = el("div", { cls: "imageonly-frame" });
    var img = el("img", { cls: "imageonly-img img-clickable" });
    img.src = node.imageOnly.src;
    img.alt = node.title;
    img.addEventListener("click", function () {
      openImageModal(node.imageOnly.src, node.imageOnly.caption);
    });
    frame.appendChild(img);
    wrap.appendChild(frame);
    wrap.appendChild(buildNav(node));
    root.appendChild(wrap);
  }

  // Mini-juego: autocompletar como un modelo de lenguaje (probabilidades ilustrativas).
  function renderPredict(root, node) {
    var P = node.predict;
    var wrap = el("section", { cls: "screen screen-predict" });
    wrap.appendChild(buildStrip(node));

    var tabs = el("div", { cls: "tabs" });
    var sentence = el("div", { cls: "pred-sentence" });
    var options = el("div", { cls: "pred-options" });
    var verdict = el("div", { cls: "pred-verdict" });
    var picked = {}; // índice de pestaña -> índice de opción elegida
    var active = 0;

    function draw() {
      var pr = P.prompts[active];
      var sel = picked[active];
      Array.prototype.forEach.call(tabs.querySelectorAll(".tab"), function (b, i) {
        b.className = "tab" + (i === active ? " on" : "");
      });
      sentence.innerHTML = "";
      sentence.appendChild(document.createTextNode(pr.before + " "));
      sentence.appendChild(el("span", { cls: "blank" + (sel !== undefined ? " filled" : ""), text: sel !== undefined ? pr.options[sel].w : "▁▁▁▁▁" }));
      options.innerHTML = "";
      var max = Math.max.apply(
        null,
        pr.options.map(function (o) {
          return o.p;
        })
      );
      pr.options.forEach(function (o, i) {
        var row = el("button", { cls: "opt" + (sel === i ? " chosen" : "") });
        row.appendChild(el("span", { cls: "opt-word", text: o.w }));
        var bar = el("span", { cls: "opt-bar" });
        var fill = el("span", { cls: "opt-fill c" + (i % 4) });
        fill.style.width = Math.max(2, (o.p / max) * 100) + "%";
        bar.appendChild(fill);
        row.appendChild(bar);
        row.appendChild(el("span", { cls: "opt-pct", text: String(o.p).replace(".", ",") + " %" }));
        row.addEventListener("click", function () {
          picked[active] = i;
          draw();
        });
        options.appendChild(row);
      });
      verdict.innerHTML = "";
      if (sel !== undefined) verdict.appendChild(markup(pr.verdict));
    }

    P.prompts.forEach(function (pr, i) {
      var b = el("button", { cls: "tab", text: pr.tab });
      b.addEventListener("click", function () {
        active = i;
        draw();
      });
      tabs.appendChild(b);
    });

    tabs.appendChild(
      buildButton("extra-btn tab-pick", "🤖", "Que elija ChatGPT", function () {
        picked[active] = 0;
        draw();
      })
    );
    wrap.appendChild(tabs);
    wrap.appendChild(sentence);
    wrap.appendChild(options);
    wrap.appendChild(verdict);
    wrap.appendChild(el("div", { cls: "pred-foot", text: P.footnote }));
    wrap.appendChild(buildNav(node));
    root.appendChild(wrap);
    draw();
  }

  function renderContent(root, node) {
    if (node.imageOnly) return renderImageOnly(root, node);
    if (node.big) return renderBig(root, node);
    if (node.predict) return renderPredict(root, node);

    var wrap = el("section", { cls: "screen screen-content" + (node.tag ? " has-tag" : "") + (node.tlia ? " is-tlia" : "") });
    var sources = collectSources(node);
    var srcBtn = sources.length
      ? buildButton("src-btn", "📖", "Fuente", function () {
          openCitationsModal(sources);
        })
      : null;
    var caseBtn = node.caseNote
      ? buildButton("src-btn", "🔍", "El caso", function () {
          openTextModal(node.caseNote);
        })
      : null;
    wrap.appendChild(buildStrip(node, [caseBtn, srcBtn]));
    if (node.tag) wrap.appendChild(buildTag(node.tag));

    if (node.tlia) {
      wrap.appendChild(el("div", { cls: "tlia-logo", text: "TLIA" }));
    } else {
      wrap.appendChild(el("h1", { cls: "s-title" + (node.title.length > 30 ? " s-title-long" : ""), text: node.title }));
    }

    if (node.subtitle) wrap.appendChild(el("p", { cls: "s-subtitle", text: node.subtitle }));

    // Botones extra (¡Ojo!, podcast, referencias, fuente…)
    var buttons = [];
    if (node.sideButton) {
      var sb = node.sideButton;
      buttons.push(
        buildButton("extra-btn extra-btn-hot", sb.icon || "🖼️", sb.label, function () {
          openSideCaptionModal(sb.src, sb.caption);
        })
      );
    }
    if (node.operatorsButton) {
      var ob = node.operatorsButton;
      buttons.push(buildExtraButton({ label: ob.label || "Operadores", icon: "🧮", type: "image", src: ob.src, caption: ob.caption }));
    }
    (node.extraButtons || []).forEach(function (btn) {
      buttons.push(buildExtraButton(btn));
    });
    var row = null;
    if (buttons.length) {
      row = el("div", { cls: "buttons-row" });
      buttons.forEach(function (b) {
        row.appendChild(b);
      });
    }

    var body = el("div", { cls: "s-body" });
    if (node.cards) {
      body.classList.add("s-body-cards");
      body.appendChild(buildCards(node.cards));
    } else {
      var left = el("div", { cls: "left-col" });
      if (node.keywords && node.keywords.length) left.appendChild(buildBubbles(node.keywords));
      if (row && buttons.length <= 3) left.appendChild(row);
      body.appendChild(left);
      if (node.images && node.images.length) {
        var gallery = el("div", { cls: "img-gallery" + (node.images.length > 1 ? " multi" : "") + (node.images.length > 2 ? " trio" : "") });
        node.images.forEach(function (im) {
          gallery.appendChild(buildImageThumb(im.src, im));
        });
        body.appendChild(gallery);
      } else {
        body.classList.add("no-images");
      }
    }
    wrap.appendChild(body);
    if (row && (node.cards || buttons.length > 3)) {
      if (buttons.length > 3) row.classList.add("buttons-row-wide");
      wrap.appendChild(row);
    }

    wrap.appendChild(buildNav(node));
    root.appendChild(wrap);
  }

  function render() {
    var root = document.getElementById("app-root");
    root.innerHTML = "";
    var node = currentNode();
    if (node.id === "root" && !coverDismissed) renderCover(root, node);
    else if (node.closing) renderClosing(root, node);
    else if (node.children) renderMenu(root, node);
    else renderContent(root, node);
    window.scrollTo(0, 0);
    updateTimer();
  }

  // ---------- Cronómetro discreto (tecla T): solo para la ponente ----------
  var timerStart = null;
  var timerShown = false;
  var timerTick = null;

  function updateTimer() {
    var box = document.getElementById("timer");
    if (!box) return;
    box.hidden = !timerShown;
    if (!timerShown || timerStart === null) return;
    var elapsed = (Date.now() - timerStart) / 1000;
    var node = currentNode();
    var txt = "⏱ " + fmt(elapsed);
    var cls = "timer";
    var at = node && node.at ? mmss(node.at) : null;
    if (at !== null) {
      var diff = elapsed - at;
      if (diff > 20) {
        txt += "  ·  +" + fmt(diff) + " de retraso";
        cls += " late";
      } else if (diff < -20) {
        txt += "  ·  " + fmt(diff) + " de margen";
        cls += " early";
      } else {
        txt += "  ·  en hora";
        cls += " ok";
      }
    }
    box.className = cls;
    box.textContent = txt;
  }

  function toggleTimer() {
    timerShown = !timerShown;
    if (timerShown && timerStart === null) timerStart = Date.now();
    if (!timerTick) timerTick = setInterval(updateTimer, 500);
    updateTimer();
  }

  function resetTimer() {
    timerStart = Date.now();
    updateTimer();
  }

  // ---------- Teclado ----------
  function onKeydown(e) {
    if (document.getElementById("app").style.display === "none") return;
    if (e.key === "t" || e.key === "T") {
      toggleTimer();
      return;
    }
    if ((e.key === "r" || e.key === "R") && timerShown) {
      resetTimer();
      return;
    }
    if (modalRoot && !modalRoot.hidden) return; // el modal gestiona su propio Escape
    var node = currentNode();
    if (e.key === "Escape" || e.key === "Backspace") {
      if (path.length) {
        e.preventDefault();
        goUp();
      }
    } else if (!node.children) {
      if (e.key === "ArrowRight" || e.key === "PageDown") goSibling(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") goSibling(-1);
    }
  }

  function initApp() {
    if (initApp._done) {
      render();
      return;
    }
    initApp._done = true;
    document.addEventListener("keydown", onKeydown);
    document.getElementById("fullscreen-btn").addEventListener("click", function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen();
      }
    });
    render();
  }
})();
