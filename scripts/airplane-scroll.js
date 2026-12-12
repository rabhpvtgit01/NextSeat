function initAirplaneScroll() {
  // Keep airplane scroll animation completely OFF on mobile phones/tablets
  const isMobileViewport =
    window.innerWidth <= 900 ||
    (window.matchMedia && window.matchMedia("(max-width: 900px)").matches);

  const existingHud = document.getElementById("flightScrollHud");
  if (isMobileViewport) {
    if (existingHud) existingHud.remove();
    return;
  }

  if (existingHud) existingHud.remove();

  // High-specificity styles with !important so no older CSS rule can hide the track or plane
  let style = document.getElementById("flightScrollHudStyles");
  if (!style) {
    style = document.createElement("style");
    style.id = "flightScrollHudStyles";
    document.head.appendChild(style);
  }

  style.textContent = `
    #flightScrollHud.flight-scroll-hud {
      position: fixed !important;
      right: 22px !important;
      top: 54% !important;
      transform: translateY(-50%) !important;
      z-index: 140 !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      gap: 10px !important;
      pointer-events: none !important;
      user-select: none !important;
    }

    #flightScrollHud .hud-airport,
    #flightScrollHud .hud-percent {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 0.72rem !important;
      font-weight: 800 !important;
      letter-spacing: 0.08em !important;
      color: var(--text-primary, #ffffff) !important;
      background: var(--glass-bg, rgba(24, 24, 27, 0.85)) !important;
      border: 1px solid var(--glass-border, rgba(140, 140, 150, 0.35)) !important;
      padding: 4px 9px !important;
      border-radius: 999px !important;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18) !important;
      backdrop-filter: blur(12px) !important;
      -webkit-backdrop-filter: blur(12px) !important;
    }

    #flightScrollHud .hud-track {
      position: relative !important;
      display: block !important;
      width: 4px !important;
      height: 220px !important;
      min-height: 220px !important;
      border-radius: 999px !important;
      background: rgba(130, 130, 145, 0.32) !important;
      overflow: visible !important;
    }

    #flightScrollHud .hud-track-fill {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      display: block !important;
      width: 100% !important;
      height: 0%;
      border-radius: 999px !important;
      background: var(--text-primary, #111111) !important;
    }

    #flightScrollHud .hud-plane {
      position: absolute !important;
      left: 50% !important;
      top: 0%;
      width: 30px !important;
      height: 30px !important;
      border-radius: 999px !important;
      background: var(--text-primary, #111111) !important;
      color: var(--bg-base, #ffffff) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35) !important;
      transform: translate3d(-50%, -50%, 0) rotate(180deg);
      transition: transform 0.18s ease-out !important;
      will-change: top, transform !important;
      z-index: 2 !important;
    }

    #flightScrollHud .hud-plane svg {
      display: block !important;
      width: 16px !important;
      height: 16px !important;
      fill: currentColor !important;
    }

    @media (max-width: 900px) {
      #flightScrollHud.flight-scroll-hud {
        display: none !important;
      }
    }
  `;

  const hud = document.createElement("div");
  hud.id = "flightScrollHud";
  hud.className = "flight-scroll-hud";
  hud.innerHTML = `
    <span class="hud-airport">BLR</span>
    <div class="hud-track">
      <div id="hudFill" class="hud-track-fill"></div>
      <div id="hudPlane" class="hud-plane" title="Flight Scroll Altitude">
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
    if (window.innerWidth <= 900) return;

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

  window.addEventListener("resize", () => {
    if (window.innerWidth <= 900) {
      const el = document.getElementById("flightScrollHud");
      if (el) el.remove();
    } else if (!document.getElementById("flightScrollHud")) {
      initAirplaneScroll();
    } else {
      updateFlightProgress();
    }
  }, { passive: true });

  updateFlightProgress();
}