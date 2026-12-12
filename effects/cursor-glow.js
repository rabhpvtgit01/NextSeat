function initCursorGlow() {
  if (window.innerWidth <= 768) return;

  // Remove any duplicate instance first
  const existing = document.getElementById("cursorGlowLayer");
  if (existing) existing.remove();

  let glowStyle = document.getElementById("cursorGlowDynamicStyles");
  if (!glowStyle) {
    glowStyle = document.createElement("style");
    glowStyle.id = "cursorGlowDynamicStyles";
    document.head.appendChild(glowStyle);
  }

  glowStyle.textContent = `
    #cursorGlowLayer {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      z-index: 9998 !important;
      overflow: hidden !important;
      display: block !important;
      mix-blend-mode: screen;
    }

    :root[data-theme="light"] #cursorGlowLayer {
      mix-blend-mode: multiply;
    }

    #cursorGlowLayer .cursor-glow-orb {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      width: 640px !important;
      height: 640px !important;
      border-radius: 50% !important;
      pointer-events: none !important;
      opacity: 0;
      transition: opacity 0.3s ease !important;
      will-change: transform, opacity !important;
      background: radial-gradient(
        circle,
        rgba(255, 255, 255, 0.16) 0%,
        rgba(160, 200, 255, 0.08) 38%,
        rgba(255, 255, 255, 0) 70%
      ) !important;
    }

    #cursorGlowLayer .cursor-glow-core {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      width: 240px !important;
      height: 240px !important;
      border-radius: 50% !important;
      pointer-events: none !important;
      opacity: 0;
      transition: opacity 0.2s ease, width 0.2s ease, height 0.2s ease !important;
      will-change: transform, opacity !important;
      background: radial-gradient(
        circle,
        rgba(255, 255, 255, 0.24) 0%,
        rgba(255, 255, 255, 0) 70%
      ) !important;
    }

    :root[data-theme="light"] #cursorGlowLayer .cursor-glow-orb {
      background: radial-gradient(
        circle,
        rgba(15, 23, 42, 0.09) 0%,
        rgba(59, 130, 246, 0.06) 38%,
        rgba(15, 23, 42, 0) 70%
      ) !important;
    }

    :root[data-theme="light"] #cursorGlowLayer .cursor-glow-core {
      background: radial-gradient(
        circle,
        rgba(15, 23, 42, 0.14) 0%,
        rgba(15, 23, 42, 0) 70%
      ) !important;
    }

    @media (max-width: 768px) {
      #cursorGlowLayer {
        display: none !important;
      }
    }
  `;

  const layer = document.createElement("div");
  layer.id = "cursorGlowLayer";
  layer.className = "cursor-glow-layer";

  const orb = document.createElement("div");
  orb.className = "cursor-glow-orb";

  const core = document.createElement("div");
  core.className = "cursor-glow-core";

  layer.appendChild(orb);
  layer.appendChild(core);
  document.body.appendChild(layer);

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let orbX = targetX;
  let orbY = targetY;
  let coreX = targetX;
  let coreY = targetY;
  let isVisible = false;
  let fadeTimer = null;

  function animateGlow() {
    if (isVisible && window.innerWidth > 768) {
      orbX += (targetX - orbX) * 0.12;
      orbY += (targetY - orbY) * 0.12;
      orb.style.transform = `translate3d(${orbX - 320}px, ${orbY - 320}px, 0)`;

      coreX += (targetX - coreX) * 0.24;
      coreY += (targetY - coreY) * 0.24;
      core.style.transform = `translate3d(${coreX - 120}px, ${coreY - 120}px, 0)`;
    }
    requestAnimationFrame(animateGlow);
  }
  requestAnimationFrame(animateGlow);

  window.addEventListener("mousemove", (e) => {
    if (window.innerWidth <= 768) return;
    targetX = e.clientX;
    targetY = e.clientY;

    if (!isVisible) {
      isVisible = true;
      orb.style.opacity = "1";
      core.style.opacity = "1";
    }

    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      orb.style.opacity = "0.7";
      core.style.opacity = "0.55";
    }, 1500);
  }, { passive: true });

  window.addEventListener("mousedown", () => {
    if (window.innerWidth <= 768) return;
    core.style.width = "320px";
    core.style.height = "320px";
    setTimeout(() => {
      core.style.width = "240px";
      core.style.height = "240px";
    }, 220);
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    isVisible = false;
    orb.style.opacity = "0";
    core.style.opacity = "0";
  });
}

// Auto-start as soon as the DOM is ready so script load order never skips it
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCursorGlow);
} else {
  initCursorGlow();
}