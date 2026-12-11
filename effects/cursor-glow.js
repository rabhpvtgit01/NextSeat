function initCursorGlow() {
  const existing = document.getElementById("cursorGlowLayer");
  if (existing) existing.remove();

  // Create background glow container with dual-layer depth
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

  // Dual-speed inertia follow loop (60fps)
  function animateGlow() {
    // Outer halo trails smoothly behind
    orbX += (targetX - orbX) * 0.11;
    orbY += (targetY - orbY) * 0.11;
    orb.style.transform = `translate3d(${orbX - 340}px, ${orbY - 340}px, 0)`;

    // Inner core tracks tightly with the cursor
    coreX += (targetX - coreX) * 0.22;
    coreY += (targetY - coreY) * 0.22;
    core.style.transform = `translate3d(${coreX - 130}px, ${coreY - 130}px, 0)`;

    requestAnimationFrame(animateGlow);
  }
  requestAnimationFrame(animateGlow);

  // Track mouse movement across the entire screen
  window.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;

    if (!isVisible) {
      isVisible = true;
      orb.style.opacity = "1";
      core.style.opacity = "1";
    }

    // Linger softly after cursor pauses
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      orb.style.opacity = "0.65";
      core.style.opacity = "0.5";
    }, 1500);
  }, { passive: true });

  // Deep pulse boost when clicking anywhere
  window.addEventListener("mousedown", () => {
    core.style.width = "340px";
    core.style.height = "340px";
    setTimeout(() => {
      core.style.width = "260px";
      core.style.height = "260px";
    }, 220);
  }, { passive: true });

  // Fade out cleanly when leaving browser window
  document.addEventListener("mouseleave", () => {
    isVisible = false;
    orb.style.opacity = "0";
    core.style.opacity = "0";
  });
}