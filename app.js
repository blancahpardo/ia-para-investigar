(function () {
  "use strict";

  // ---------- Contraseña (mismo mecanismo que blancahpardo.github.io/pln: solo se guarda el hash) ----------
  var HASH = "a8fa60a3db5e414eb4420f7214053eee0ddc102e6da73868ad676590e51a436a";
  var SESSION_KEY = "iainv_unlocked";

  function sha256Hex(text) {
    var enc = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", enc).then(function (buf) {
      return Array.prototype.map
        .call(new Uint8Array(buf), function (b) {
          return b.toString(16).padStart(2, "0");
        })
        .join("");
    });
  }

  function tryUnlock() {
    var val = document.getElementById("pw").value;
    sha256Hex(val).then(function (hex) {
      if (hex === HASH) {
        reveal();
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch (e) {}
      } else {
        document.getElementById("err").textContent = "Contraseña incorrecta.";
      }
    });
  }

  function reveal() {
    document.getElementById("gate").style.display = "none";
    document.getElementById("app").style.display = "flex";
    initApp();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("enter").addEventListener("click", tryUnlock);
    document.getElementById("pw").addEventListener("keydown", function (e) {
      if (e.key === "Enter") tryUnlock();
    });
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") reveal();
    } catch (e) {}
  });

  // ---------- Helpers DOM ----------
  function el(tag, opts) {
    opts = opts || {};
    var node = document.createElement(tag);
    if (opts.cls) node.className = opts.cls;
    if (opts.text !== undefined) node.textContent = opts.text;
    if (opts.html !== undefined) node.innerHTML = opts.html;
    if (opts.attrs) {
      Object.keys(opts.attrs).forEach(function (k) {
        node.setAttribute(k, opts.attrs[k]);
      });
    }
    return node;
  }

  // Markup mínimo: *texto* -> cursiva (para referencias APA). Nada más se interpreta.
  function italicMarkup(text) {
    var parts = text.split(/\*([^*]+)\*/g);
    var frag = document.createDocumentFragment();
    parts.forEach(function (part, i) {
      if (i % 2 === 1) {
        frag.appendChild(el("em", { text: part }));
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    });
    return frag;
  }

  // ---------- Modal genérico (lightbox) ----------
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

  function openModal(bodyEl, captionText) {
    var root = ensureModalRoot();
    root.innerHTML = "";
    var box = el("div", { cls: "modal-box" });
    var closeBtn = el("button", { cls: "modal-close", text: "✕ Cerrar" });
    closeBtn.addEventListener("click", closeModal);
    box.appendChild(closeBtn);
    box.appendChild(bodyEl);
    if (captionText) box.appendChild(el("div", { cls: "modal-caption", text: captionText }));
    root.appendChild(box);
    root.hidden = false;
  }

  function openImageModal(src, captionText) {
    var img = el("img", { cls: "modal-img" });
    img.src = src;
    img.oncontextmenu = function () {
      return false;
    };
    img.addEventListener("error", function () {
      var ph = el("div", { cls: "modal-missing" });
      ph.appendChild(el("div", { cls: "shot-ph-icon", text: "📸" }));
      ph.appendChild(el("div", { cls: "shot-ph-label", text: "Imagen pendiente de subir" }));
      ph.appendChild(el("div", { cls: "shot-ph-spec", text: src }));
      img.replaceWith(ph);
    });
    openModal(img, captionText);
  }

  function openCitationsModal(items, captionText) {
    var wrap = el("div", { cls: "modal-citations" });
    items.forEach(function (item) {
      var p = el("p", { cls: "citation-item" });
      p.appendChild(italicMarkup(item));
      wrap.appendChild(p);
    });
    openModal(wrap, captionText);
  }

  function openAudioModal(src, captionText) {
    var audio = el("audio", { cls: "modal-audio" });
    audio.controls = true;
    audio.controlsList = "nodownload noremoteplayback";
    audio.oncontextmenu = function () {
      return false;
    };
    audio.src = src;
    openModal(audio, captionText);
  }

  function openVideoModal(src, captionText) {
    var video = el("video", { cls: "modal-video" });
    video.controls = true;
    video.controlsList = "nodownload noremoteplayback";
    video.oncontextmenu = function () {
      return false;
    };
    video.src = src;
    openModal(video, captionText);
  }

  function openPdfModal(src, captionText) {
    var frame = el("iframe", { cls: "modal-pdf" });
    frame.src = src + "#toolbar=0&navpanes=0";
    openModal(frame, captionText);
  }

  function openTextModal(text) {
    var p = el("p", { cls: "modal-text", text: text });
    openModal(p, null);
  }

  // Imagen grande con la cita AL LADO (no debajo): para "Ejemplo" y "¡Ojo!", donde antes
  // la nota al pie quedaba perdida al final de una ventana emergente muy larga.
  function openSideCaptionModal(src, captionText) {
    var root = ensureModalRoot();
    root.innerHTML = "";
    var box = el("div", { cls: "modal-box modal-box-row" });
    var closeBtn = el("button", { cls: "modal-close", text: "✕ Cerrar" });
    closeBtn.addEventListener("click", closeModal);
    box.appendChild(closeBtn);

    var img = el("img", { cls: "modal-img modal-img-big" });
    img.src = src;
    img.oncontextmenu = function () {
      return false;
    };
    img.addEventListener("error", function () {
      var ph = el("div", { cls: "modal-missing" });
      ph.appendChild(el("div", { cls: "shot-ph-icon", text: "📸" }));
      ph.appendChild(el("div", { cls: "shot-ph-label", text: "Imagen pendiente de subir" }));
      ph.appendChild(el("div", { cls: "shot-ph-spec", text: src }));
      img.replaceWith(ph);
    });
    box.appendChild(img);

    if (captionText) {
      var cap = el("div", { cls: "modal-caption modal-caption-side" });
      cap.appendChild(italicMarkup(captionText));
      box.appendChild(cap);
    }
    root.appendChild(box);
    root.hidden = false;
  }

  // ---------- Imagen con fallback "captura pendiente" ----------
  function buildImageThumb(src, opts) {
    opts = opts || {};
    var wrap = el("div", { cls: "img-thumb" });
    if (opts.topLabel) wrap.appendChild(el("div", { cls: "img-top-label", text: opts.topLabel }));
    var frame = el("div", { cls: "img-frame" });
    var img = el("img", { cls: "img-clickable" });
    img.src = src;
    img.alt = opts.alt || "";
    var placeholder = el("div", { cls: "shot-placeholder" });
    placeholder.appendChild(el("div", { cls: "shot-ph-icon", text: "📸" }));
    placeholder.appendChild(el("div", { cls: "shot-ph-label", text: "Captura pendiente" }));
    if (opts.captureSpec) placeholder.appendChild(el("div", { cls: "shot-ph-spec", text: opts.captureSpec }));
    placeholder.style.display = "none";
    img.addEventListener("error", function () {
      img.style.display = "none";
      placeholder.style.display = "flex";
    });
    img.addEventListener("click", function () {
      openImageModal(src, opts.caption);
    });
    frame.appendChild(img);
    frame.appendChild(placeholder);
    wrap.appendChild(frame);
    if (opts.caption) wrap.appendChild(el("div", { cls: "img-caption", text: opts.caption }));
    return wrap;
  }

  // ---------- App de navegación (árbol genérico definido en content.js) ----------
  var path = []; // array de nodos desde la raíz hasta el nodo actual (sin incluir la raíz)
  var coverDismissed = false; // la portada solo se ve una vez, al entrar

  function currentNode() {
    return path.length ? path[path.length - 1] : CONTENT;
  }

  function findIndexInParent() {
    if (path.length < 1) return -1;
    var parent = path.length >= 2 ? path[path.length - 2] : CONTENT;
    return parent.children.indexOf(path[path.length - 1]);
  }

  function goHome() {
    path = [];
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
    var parent = path.length >= 2 ? path[path.length - 2] : CONTENT;
    var idx = findIndexInParent();
    if (idx < 0) return;
    var siblings = parent.children;
    var next = idx + delta;
    if (next < 0 || next >= siblings.length) return;
    path[path.length - 1] = siblings[next];
    render();
  }

  function renderCrumbs(root) {
    var bar = el("div", { cls: "crumbs" });
    var homeBtn = el("button", { cls: "crumb-home", text: "🏠 Inicio" });
    homeBtn.addEventListener("click", goHome);
    bar.appendChild(homeBtn);
    var trail = [CONTENT].concat(path);
    trail.forEach(function (n, i) {
      if (i === 0) return;
      bar.appendChild(el("span", { cls: "crumb-sep", text: "›" }));
      var label = (n.icon ? n.icon + " " : "") + n.title;
      if (i === trail.length - 1) {
        bar.appendChild(el("span", { cls: "crumb-current", text: label }));
      } else {
        var b = el("button", { cls: "crumb-link", text: label });
        // Navega EXACTAMENTE al nodo pinchado (nivel i, 1 = primer bloque), no a Inicio.
        (function (level) {
          b.addEventListener("click", function () {
            path = path.slice(0, level);
            render();
          });
        })(i);
        bar.appendChild(b);
      }
    });
    root.appendChild(bar);
  }

  // Nº de columnas por fila según el nº de tarjetas, para que queden siempre centradas:
  // 2 → 1 fila de 2 · 3 → 1 fila de 3 · 4 → 2+2 · 5 → 3+2 · 6 → 3+3 · más → 3 por fila.
  var CARD_WIDTH = 240;
  var CARD_GAP = 18;
  function idealCols(n) {
    if (n <= 1) return 1;
    if (n === 2) return 2;
    if (n === 4) return 2;
    return 3;
  }

  function renderCover(root, node) {
    var center = el("div", { cls: "menu-center" });
    var wrap = el("div", { cls: "menu menu-root menu-cover" });
    wrap.appendChild(el("h1", { cls: "menu-title", text: node.title }));
    if (node.tagline) wrap.appendChild(el("p", { cls: "menu-tagline", text: node.tagline }));
    if (node.description) wrap.appendChild(el("p", { cls: "menu-subtitle", text: node.description }));
    if (node.presenter) wrap.appendChild(el("p", { cls: "menu-presenter", text: node.presenter }));
    if (node.institution) wrap.appendChild(el("p", { cls: "menu-institution", text: node.institution }));

    var startBtn = el("button", { cls: "cta-btn", text: "Comencemos" });
    startBtn.addEventListener("click", function () {
      coverDismissed = true;
      render();
    });
    wrap.appendChild(startBtn);

    center.appendChild(wrap);
    root.appendChild(center);
  }

  function renderClosing(root, node) {
    var wrap = el("div", { cls: "content" });
    var center = el("div", { cls: "closing-body" });
    center.appendChild(el("h1", { cls: "menu-title", text: node.title }));
    if (node.tagline) center.appendChild(el("p", { cls: "menu-tagline", text: node.tagline }));
    if (node.description) center.appendChild(el("p", { cls: "menu-subtitle", text: node.description }));
    if (node.presenter) center.appendChild(el("p", { cls: "menu-presenter", text: node.presenter }));
    if (node.institution) center.appendChild(el("p", { cls: "menu-institution", text: node.institution }));

    var endBtn = el("button", { cls: "cta-btn cta-btn-disabled", text: "Muchas gracias" });
    endBtn.disabled = true;
    center.appendChild(endBtn);

    wrap.appendChild(center);
    wrap.appendChild(buildPointNav(node));
    root.appendChild(wrap);
  }

  function renderMenu(root, node) {
    var center = el("div", { cls: "menu-center" });
    var wrap = el("div", { cls: "menu" + (node.id === "root" ? " menu-root" : "") });
    wrap.appendChild(el("h1", { cls: "menu-title", text: (node.icon ? node.icon + " " : "") + node.title }));
    if (node.tagline) wrap.appendChild(el("p", { cls: "menu-tagline", text: node.tagline }));
    if (node.description) wrap.appendChild(el("p", { cls: "menu-subtitle", text: node.description }));
    if (node.subtitle) wrap.appendChild(el("p", { cls: "menu-subtitle", text: node.subtitle }));

    var grid = el("div", { cls: "grid" });
    var cols = idealCols(node.children.length);
    grid.style.maxWidth = cols * CARD_WIDTH + (cols - 1) * CARD_GAP + "px";
    node.children.forEach(function (child) {
      var card = el("button", { cls: "card" });
      if (child.icon) card.appendChild(el("div", { cls: "card-icon", text: child.icon }));
      card.appendChild(el("div", { cls: "card-title", text: child.title }));
      if (!child.icon) card.classList.add("card-plain");
      card.addEventListener("click", function () {
        goInto(child);
      });
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    center.appendChild(wrap);
    root.appendChild(center);
  }

  function renderImageOnly(root, node) {
    var wrap = el("div", { cls: "content content-imageonly" });
    wrap.appendChild(el("h1", { cls: "content-title", text: node.title }));
    var frame = el("div", { cls: "imageonly-frame" });
    var img = el("img", { cls: "imageonly-img img-clickable" });
    img.src = node.imageOnly.src;
    img.alt = node.title;
    img.addEventListener("click", function () {
      openImageModal(node.imageOnly.src, node.imageOnly.caption);
    });
    frame.appendChild(img);
    wrap.appendChild(frame);
    if (node.imageOnly.caption) wrap.appendChild(el("div", { cls: "img-caption img-caption-center", text: node.imageOnly.caption }));
    wrap.appendChild(buildPointNav(node));
    root.appendChild(wrap);
  }

  function renderLegacyScreenshotSlot(wrap, node) {
    var slot = el("div", { cls: "shot-slot" });
    var img = el("img", { cls: "shot-img" });
    img.alt = node.title;
    img.src = "assets/img/" + node.id + ".png";
    var placeholder = el("div", { cls: "shot-placeholder" });
    placeholder.appendChild(el("div", { cls: "shot-ph-icon", text: "📸" }));
    placeholder.appendChild(el("div", { cls: "shot-ph-label", text: "Captura pendiente" }));
    if (node.captureSpec) placeholder.appendChild(el("div", { cls: "shot-ph-spec", text: node.captureSpec }));
    placeholder.style.display = "none";
    img.addEventListener("error", function () {
      img.style.display = "none";
      placeholder.style.display = "flex";
    });
    img.addEventListener("click", function () {
      if (img.style.display !== "none") openImageModal(img.src, null);
    });
    slot.appendChild(img);
    slot.appendChild(placeholder);
    wrap.appendChild(slot);
  }

  function buildExtraButton(btn) {
    var b = el("button", { cls: "extra-btn" });
    b.appendChild(el("span", { cls: "extra-btn-icon", text: btn.icon || "🔗" }));
    b.appendChild(el("span", { cls: "extra-btn-label", text: btn.label }));
    b.addEventListener("click", function () {
      switch (btn.type) {
        case "image":
          openImageModal(btn.src, btn.caption);
          break;
        case "citations":
          openCitationsModal(btn.items || [], btn.caption);
          break;
        case "audio":
          openAudioModal(btn.src, btn.caption);
          break;
        case "video":
          openVideoModal(btn.src, btn.caption);
          break;
        case "pdf":
          openPdfModal(btn.src, btn.caption);
          break;
        default:
          break;
      }
    });
    return b;
  }

  function buildPointNav(node) {
    var parent = path.length >= 2 ? path[path.length - 2] : CONTENT;
    var idx = findIndexInParent();
    var nav = el("div", { cls: "point-nav" });
    var prevBtn = el("button", { cls: "nav-btn", text: "← Anterior" });
    prevBtn.disabled = idx <= 0;
    prevBtn.addEventListener("click", function () {
      goSibling(-1);
    });
    var upBtn = el("button", { cls: "nav-btn nav-up", text: "↑ Volver al menú" });
    upBtn.addEventListener("click", goUp);
    var nextBtn = el("button", { cls: "nav-btn", text: "Siguiente →" });
    nextBtn.disabled = idx >= parent.children.length - 1;
    nextBtn.addEventListener("click", function () {
      goSibling(1);
    });
    nav.appendChild(prevBtn);
    nav.appendChild(upBtn);
    nav.appendChild(nextBtn);
    return nav;
  }

  function renderContent(root, node) {
    if (node.imageOnly) {
      renderImageOnly(root, node);
      return;
    }

    var wrap = el("div", { cls: "content" + (node.big ? " content-big" : "") });
    var parent = path.length >= 2 ? path[path.length - 2] : CONTENT;
    var idx = findIndexInParent();
    wrap.appendChild(el("div", { cls: "point-index", text: idx + 1 + " / " + parent.children.length }));

    var titleRow = el("div", { cls: "content-title-row" });
    titleRow.appendChild(el("h1", { cls: "content-title", text: node.title }));
    if (node.caseNote) {
      var caseBtn = el("button", { cls: "case-btn", text: "🔍", attrs: { title: "Ver el caso de investigación", "aria-label": "Ver el caso de investigación" } });
      caseBtn.addEventListener("click", function () {
        openTextModal(node.caseNote);
      });
      titleRow.appendChild(caseBtn);
    }
    wrap.appendChild(titleRow);
    if (node.subtitle) wrap.appendChild(el("div", { cls: "content-subtitle", text: node.subtitle }));

    var body = el("div", { cls: "content-body" });

    if (node.keywords && node.keywords.length) {
      var leftCol = el("div", { cls: "left-col" });
      var kw = el("ul", { cls: "keywords" });
      node.keywords.forEach(function (k) {
        kw.appendChild(el("li", { text: k }));
      });
      leftCol.appendChild(kw);
      if (node.sideButton) {
        var sb = node.sideButton;
        var sbBtn = el("button", { cls: "side-btn" });
        sbBtn.appendChild(el("span", { cls: "extra-btn-icon", text: sb.icon || "🖼️" }));
        sbBtn.appendChild(el("span", { cls: "extra-btn-label", text: sb.label }));
        sbBtn.addEventListener("click", function () {
          openSideCaptionModal(sb.src, sb.caption);
        });
        leftCol.appendChild(sbBtn);
      }
      body.appendChild(leftCol);
    }

    if (node.images && node.images.length) {
      var gallery = el("div", { cls: "img-gallery" });
      node.images.forEach(function (im) {
        gallery.appendChild(buildImageThumb(im.src, im));
      });
      body.appendChild(gallery);
    } else if (node.screenshot) {
      renderLegacyScreenshotSlot(body, node);
    }

    wrap.appendChild(body);

    if (node.operatorsButton) {
      var row1 = el("div", { cls: "extra-buttons-row" });
      var ob = node.operatorsButton;
      var obBtn = el("button", { cls: "extra-btn" });
      obBtn.appendChild(el("span", { cls: "extra-btn-icon", text: "🧮" }));
      obBtn.appendChild(el("span", { cls: "extra-btn-label", text: ob.label || "Operadores" }));
      obBtn.addEventListener("click", function () {
        openImageModal(ob.src, ob.caption);
      });
      row1.appendChild(obBtn);
      wrap.appendChild(row1);
    }

    if (node.extraButtons && node.extraButtons.length) {
      var row2 = el("div", { cls: "extra-buttons-row" });
      node.extraButtons.forEach(function (btn) {
        row2.appendChild(buildExtraButton(btn));
      });
      wrap.appendChild(row2);
    }

    wrap.appendChild(buildPointNav(node));
    root.appendChild(wrap);
  }

  function render() {
    var root = document.getElementById("app-root");
    root.innerHTML = "";
    renderCrumbs(root);
    var node = currentNode();
    if (node.id === "root" && !coverDismissed) {
      renderCover(root, node);
    } else if (node.closing) {
      renderClosing(root, node);
    } else if (node.children) {
      renderMenu(root, node);
    } else {
      renderContent(root, node);
    }
    window.scrollTo(0, 0);
  }

  function onKeydown(e) {
    if (document.getElementById("app").style.display === "none") return;
    if (modalRoot && !modalRoot.hidden) return; // el modal gestiona su propio Escape
    var node = currentNode();
    if (e.key === "Escape" || e.key === "Backspace") {
      if (path.length) {
        e.preventDefault();
        goUp();
      }
    } else if (!node.children) {
      if (e.key === "ArrowRight") goSibling(1);
      else if (e.key === "ArrowLeft") goSibling(-1);
    }
  }

  function initApp() {
    if (initApp._done) {
      render();
      return;
    }
    initApp._done = true;
    document.addEventListener("keydown", onKeydown);

    var fsBtn = document.getElementById("fullscreen-btn");
    fsBtn.addEventListener("click", function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen();
      }
    });

    render();
  }
})();
