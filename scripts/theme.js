function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("nextseat_theme", theme);
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  if (!themeIcon || !themeLabel) return;

  // Trigger Sun/Moon spring spin
  themeIcon.classList.remove("spin-morph");
  void themeIcon.offsetWidth;
  themeIcon.classList.add("spin-morph");

  if (theme === "dark") {
    themeIcon.textContent = "☀️";
    themeLabel.textContent = "Light Mode";
  } else {
    themeIcon.textContent = "🌙";
    themeLabel.textContent = "Dark Mode";
  }
}

function initTheme() {
  applyTheme(localStorage.getItem("nextseat_theme") || "dark");
  const toggleBtn = document.getElementById("themeToggle");
  if (!toggleBtn) return;

  let isAnimating = false;

  toggleBtn.addEventListener("click", () => {
    if (isAnimating) return;
    isAnimating = true;

    const current = document.documentElement.getAttribute("data-theme");
    const nextTheme = current === "dark" ? "light" : "dark";

    // Get exact center coordinates of the theme pill button
    const rect = toggleBtn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Create full-screen liquid glass wave overlay
    const wave = document.createElement("div");
    wave.className = `theme-boomerang-wave ${nextTheme === "light" ? "to-light" : "to-dark"}`;
    wave.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    document.body.appendChild(wave);

    // Phase 1: Expand wave across the entire screen
    const expandAnim = wave.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` }
      ],
      {
        duration: 380,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );

    expandAnim.onfinish = () => {
      // Phase 2: Flip theme while screen is covered
      applyTheme(nextTheme);

      // Recalculate button center in case label width shifted slightly
      const newRect = toggleBtn.getBoundingClientRect();
      const returnX = newRect.left + newRect.width / 2;
      const returnY = newRect.top + newRect.height / 2;

      // Phase 3: Pull wave all the way back into the theme icon
      const retractAnim = wave.animate(
        [
          { clipPath: `circle(${endRadius}px at ${returnX}px ${returnY}px)` },
          { clipPath: `circle(0px at ${returnX}px ${returnY}px)` }
        ],
        {
          duration: 380,
          easing: "cubic-bezier(0.64, 0, 0.78, 0)",
          fill: "forwards"
        }
      );

      retractAnim.onfinish = () => {
        wave.remove();
        isAnimating = false;
      };
    };
  });
}