(() => {
  const IMAGE_FOLDER = "./imagenes";
  const EXTENSIONS = ["png", "jpg", "jpeg", "webp"];
  const ASSET_VER = String(window.CONQUISTA_ASSET_VER || "").trim();

  // IDs válidos en minúsculas y con guion: g-1..g-8 y s1-1..s5-4
  const VALID_IDS = new Set([
    ...Array.from({ length: 8 }, (_, i) => `g-${i + 1}`),
    ...Array.from({ length: 5 }, (_, s) =>
      Array.from({ length: 4 }, (_, f) => `s${s + 1}-${f + 1}`)
    ).flat(),
  ]);

  function withAssetVersion(url) {
    if (!ASSET_VER) return url;
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}v=${encodeURIComponent(ASSET_VER)}`;
  }

  const style = document.createElement("style");
  style.textContent = `
    .feat-img-box {
      margin-top: 10px;
      display: none;
    }
    .feat-img-box.has-image {
      display: block;
    }
    .feat-img-box img {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      display: block;
      cursor: zoom-in;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    .feat-img-box img:hover {
      opacity: 0.94;
      transform: scale(1.01);
    }

    .feat-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(4px);
    }
    .feat-lightbox.open {
      display: flex;
    }
    .feat-lightbox-inner {
      position: relative;
      max-width: min(96vw, 1280px);
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .feat-lightbox-inner img {
      max-width: 100%;
      max-height: 84vh;
      width: auto;
      height: auto;
      border-radius: 10px;
      box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6);
      cursor: zoom-out;
    }
    .feat-lightbox-bar {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #e6edf3;
      font-size: 0.9rem;
    }
    .feat-lightbox-close {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 8px;
      padding: 4px 12px;
      font-size: 1rem;
      line-height: 1.2;
      cursor: pointer;
    }
    .feat-lightbox-close:hover {
      background: rgba(255, 255, 255, 0.26);
    }
  `;
  document.head.appendChild(style);

  let lightboxEl = null;
  let lightboxImg = null;
  let lightboxCaption = null;

  function ensureLightbox() {
    if (lightboxEl) return;

    lightboxEl = document.createElement("div");
    lightboxEl.className = "feat-lightbox";
    lightboxEl.setAttribute("role", "dialog");
    lightboxEl.setAttribute("aria-modal", "true");

    const inner = document.createElement("div");
    inner.className = "feat-lightbox-inner";

    const bar = document.createElement("div");
    bar.className = "feat-lightbox-bar";

    lightboxCaption = document.createElement("span");

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "feat-lightbox-close";
    closeBtn.setAttribute("aria-label", "Cerrar imagen");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", closeLightbox);

    bar.appendChild(lightboxCaption);
    bar.appendChild(closeBtn);

    lightboxImg = document.createElement("img");
    lightboxImg.alt = "Imagen ampliada";
    lightboxImg.addEventListener("click", closeLightbox);

    inner.appendChild(bar);
    inner.appendChild(lightboxImg);
    lightboxEl.appendChild(inner);

    lightboxEl.addEventListener("click", (e) => {
      if (e.target === lightboxEl) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightboxEl.classList.contains("open")) {
        closeLightbox();
      }
    });

    document.body.appendChild(lightboxEl);
  }

  function openLightbox(src, id) {
    ensureLightbox();
    lightboxImg.src = src;
    lightboxImg.alt = `Guía ${id}`;
    lightboxCaption.textContent = `Guía ${id}`;
    lightboxEl.classList.add("open");
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove("open");
    lightboxImg.removeAttribute("src");
  }

  function normalizeId(rawId) {
    return rawId.trim().toLowerCase();
  }

  function tryLoadImage(boxEl, imgEl, id, extIndex = 0) {
    if (extIndex >= EXTENSIONS.length) {
      boxEl.remove();
      return;
    }

    const baseUrl = `${IMAGE_FOLDER}/${id}.${EXTENSIONS[extIndex]}`;
    const url = withAssetVersion(baseUrl);
    const probe = new Image();

    probe.onload = () => {
      imgEl.src = url;
      imgEl.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightbox(url, id);
      });
      boxEl.classList.add("has-image");
    };

    probe.onerror = () => {
      tryLoadImage(boxEl, imgEl, id, extIndex + 1);
    };

    probe.src = url;
  }

  function mountDirectImages() {
    document.querySelectorAll(".feat-card[data-id]").forEach((card) => {
      const id = normalizeId(card.dataset.id);
      if (!VALID_IDS.has(id) || card.querySelector(".feat-img-box")) return;

      const box = document.createElement("div");
      box.className = "feat-img-box";

      const img = document.createElement("img");
      img.alt = `Guía ${id}`;
      img.loading = "lazy";

      box.appendChild(img);
      card.appendChild(box);

      tryLoadImage(box, img, id, 0);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDirectImages);
  } else {
    mountDirectImages();
  }
})();