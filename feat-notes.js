(() => {
  const OVERRIDES = {};

  function ensureStyles() {
    if (document.getElementById("feat-notes-styles")) return;
    const style = document.createElement("style");
    style.id = "feat-notes-styles";
    style.textContent = `
      .feat-highlight {
        color: var(--feat-highlight, var(--accent, #58a6ff));
        font-weight: 600;
      }
      .feat-note {
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: 8px;
        border-left: 3px solid var(--note-accent, var(--accent, #58a6ff));
        background: rgba(88, 166, 255, 0.08);
      }
      .feat-note--tip {
        --note-accent: #3fb950;
        background: rgba(63, 185, 80, 0.08);
      }
      .feat-note--warn {
        --note-accent: #d29922;
        background: rgba(210, 153, 34, 0.1);
      }
    `;
    document.head.appendChild(style);
  }

  function applyOverrides() {
    ensureStyles();

    document.querySelectorAll(".feat-card[data-id]").forEach((card) => {
      const id = card.dataset.id.trim().toLowerCase();
      const cfg = OVERRIDES[id];
      if (!cfg) return;

      if (cfg.color) {
        card.style.setProperty("--feat-highlight", cfg.color);
      }

      if (cfg.title) {
        const t = card.querySelector(".feat-title");
        if (t) t.textContent = cfg.title;
      }

      if (typeof cfg.bodyHtml === "string" && cfg.bodyHtml.trim() !== "") {
        const b = card.querySelector(".feat-body");
        if (b) {
          const v = b.querySelector(".feat-video-link");
          b.innerHTML = cfg.bodyHtml;
          if (v && !b.contains(v)) b.appendChild(v);
        }
      }

      if (cfg.noteHtml && cfg.noteHtml.trim() !== "") {
        let note = card.querySelector(".feat-note");
        if (!note) {
          note = document.createElement("div");
          card.appendChild(note);
        }
        note.className = `feat-note feat-note--${cfg.variant || "info"}`;
        note.style.textAlign = cfg.align || "left";
        const noteColor = cfg.noteColor || cfg.color;
        if (noteColor) note.style.setProperty("--note-accent", noteColor);
        note.innerHTML = cfg.noteHtml;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyOverrides);
  } else {
    applyOverrides();
  }
})();
