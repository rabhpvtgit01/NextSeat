function initAirplaneScroll() {
  if (document.getElementById("flightScrollHud")) return;

  const hud = document.createElement("div");
  hud.id = "flightScrollHud";
  hud.className = "flight-scroll-hud";
  hud.innerHTML = `
    <span class="hud-airport">BLR</span>
    <div class="hud-track">
      <div id="hudFill" class="hud-track-fill"></div>
      <div id="hudPlane" class="hud-plane" title="Scroll Progress">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
        </svg>
      </div>
    </div>
    <span id="hudPercent" class="hud-percent">0%</span>
  `;
  document.body.appendChild(hud);

  const hudFill = document.getElementById("hudFill");
  const hudPlane = document.getElementById("hudPlane");
  const hudPercent = document.getElementById("hudPercent");

  let lastScrollY = window.scrollY;
  let tiltTimer = null;
  let ticking = false;

  function updateFlightProgress() {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    const pct = Math.round(progress * 100);

    hudFill.style.height = `${pct}%`;
    hudPlane.style.top = `${pct}%`;
    hudPercent.textContent = `${pct}%`;

    const delta = scrollTop - lastScrollY;
    if (Math.abs(delta) > 2) {
      const bankAngle = delta > 0 ? 180 : 0;
      const tilt = Math.max(Math.min(delta * 0.45, 18), -18);
      hudPlane.style.transform = `translate3d(-50%, -50%, 0) rotate(${bankAngle + tilt}deg)`;
    }
    lastScrollY = scrollTop;

    clearTimeout(tiltTimer);
    tiltTimer = setTimeout(() => {
      const restingAngle = progress > 0.96 ? 0 : 180;
      hudPlane.style.transform = `translate3d(-50%, -50%, 0) rotate(${restingAngle}deg)`;
    }, 180);
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateFlightProgress);
    }
  }, { passive: true });

  window.addEventListener("resize", updateFlightProgress, { passive: true });
  updateFlightProgress();
}