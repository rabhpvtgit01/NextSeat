/* =========================================================
   LIGHT / DARK THEME ENGINE + FULL-SCREEN LIQUID WAVE
========================================================= */
function applyThemeState(theme) {
  const isLight = theme === "light";

  // Set on both <html> and <body> so every CSS selector in theme.css responds
  document.documentElement.setAttribute("data-theme", theme);
  document.body.setAttribute("data-theme", theme);
  document.documentElement.classList.toggle("light-theme", isLight);
  document.body.classList.toggle("light-theme", isLight);
  localStorage.setItem("nextseat_theme", theme);

  const label = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
  const mobileLabel = isLight ? "🌙 Theme" : "☀️ Theme";

  const desktopBtn = document.getElementById("themeToggle");
  if (desktopBtn) desktopBtn.textContent = label;

  const mobileBtn = document.getElementById("mobileThemeBtn");
  if (mobileBtn) mobileBtn.textContent = mobileLabel;
}

function triggerLiquidThemeWave(e) {
  const currentTheme =
    document.documentElement.getAttribute("data-theme") ||
    localStorage.getItem("nextseat_theme") ||
    "dark";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  // Find click origin coordinates
  let x = window.innerWidth - 220;
  let y = 44;
  if (e && typeof e.clientX === "number" && (e.clientX !== 0 || e.clientY !== 0)) {
    x = e.clientX;
    y = e.clientY;
  } else {
    const btn = document.getElementById("themeToggle") || document.getElementById("mobileThemeBtn");
    if (btn) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Create liquid wave overlay
  const wave = document.createElement("div");
  wave.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99999;
    pointer-events: none;
    background: ${
      nextTheme === "light"
        ? "radial-gradient(circle at center, rgba(248,250,252,0.98), rgba(226,232,240,0.95))"
        : "radial-gradient(circle at center, rgba(18,18,22,0.98), rgba(9,9,11,0.95))"
    };
    clip-path: circle(0px at ${x}px ${y}px);
  `;
  document.body.appendChild(wave);

  if (typeof wave.animate === "function") {
    const expand = wave.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.96 },
        { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)`, opacity: 1 }
      ],
      { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );

    expand.onfinish = () => {
      applyThemeState(nextTheme);
      const fadeOut = wave.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 220, easing: "ease-out", fill: "forwards" }
      );
      fadeOut.onfinish = () => wave.remove();
    };
  } else {
    applyThemeState(nextTheme);
    wave.remove();
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem("nextseat_theme") || "dark";
  applyThemeState(savedTheme);
}

// Delegated click listener so Theme button works even after dynamic navbar injection
document.addEventListener("click", (e) => {
  const themeBtn = e.target.closest("#themeToggle, #mobileThemeBtn");
  if (themeBtn) {
    e.preventDefault();
    e.stopImmediatePropagation();
    triggerLiquidThemeWave(e);
  }
}, true);