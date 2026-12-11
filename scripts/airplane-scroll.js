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

  if (existingHud) return;

  // Inject dedicated HUD styles so the flight track & airplane always render on laptop/desktop
  if (!document.getElementById("flightScrollHudStyles")) {
    const style = document.createElement("style");
    style.id = "flightScrollHudStyles";
    style.textContent = `
      .flight-scroll-hud {
        position: fixed;
        right: 22px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 120;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        pointer-events: none;
        user-select: none;
      }

      .flight-scroll-hud .hud-airport,
      .flight-scroll-hud .hud-percent {
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: var(--text-primary, #ffffff);
        background: var(--glass-bg, rgba(24, 24, 27, 0.75));
        border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.14));
        padding: 4px 8px;
        border-radius: 999px;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      .flight-scroll-hud .hud-track {
        position: relative;
        width: 4px;
        height: 220px;
        border-radius: 999px;
        background: rgba(150, 150, 160, 0.25);
        overflow: visible;
      }

      .flight-scroll-hud .hud-track-fill {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 0%;
        border-radius: 999px;
        background: var(--accent, #ffffff);
        box-shadow: 0 0 10px var(--accent, rgba(255, 255, 255, 0.6));
      }

      .flight-scroll-hud .hud-plane {
        position: absolute;
        left: 50%;
        top: 0%;
        width: 28px;
        height: 28px;
        border-radius: 999px;
        background: var(--accent, #ffffff);
        color: var(--accent-contrast, #09090b);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
        transform: translate3d(-50%, -50%, 0) rotate(180deg);
        transition: transform 0.18s ease-out;
        will-change: top, transform;
      }

      .flight-scroll-hud .hud-plane svg {
        width: 16px;
        height: 16px;
      }

      @media (max-width: 900px) {
        .flight-scroll-hud {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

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