/* =========================================================
   35,000 FT CRUISING AIRCRAFT & FLIGHT CORRIDOR ENGINE
========================================================= */
function initAviationSky() {
  if (document.getElementById("aviationSkyLayer")) return;

  const layer = document.createElement("div");
  layer.id = "aviationSkyLayer";
  layer.setAttribute("aria-hidden", "true");

  layer.innerHTML = `
    <div class="aviation-grid"></div>
    <div class="aviation-radar-rings"></div>

    <!-- Curved Great-Circle Flight Corridors & Airport Beacons -->
    <svg class="aviation-flight-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <path class="flight-corridor-path" d="M -80 720 Q 460 220 1520 180" />
      <path class="flight-corridor-path" d="M -60 240 Q 720 620 1520 520" />
      <path class="flight-corridor-path" d="M 220 960 Q 680 420 1240 -60" />

      <!-- Waypoint Beacons -->
      <circle class="waypoint-beacon" cx="340" cy="435" r="3.5" opacity="0.65" />
      <circle class="waypoint-beacon" cx="760" cy="455" r="4" opacity="0.75" />
      <circle class="waypoint-beacon" cx="1090" cy="245" r="3.5" opacity="0.65" />
    </svg>
  `;

  document.body.prepend(layer);

  // Fleet of GPU-accelerated cruising planes flying across the background sky
  const fleet = [
    { startX: -0.15, startY: 0.78, endX: 1.15, endY: 0.18, speed: 0.000042, offset: 0.12, scale: 1.05, desktopOnly: false },
    { startX: -0.15, startY: 0.25, endX: 1.15, endY: 0.62, speed: 0.000034, offset: 0.58, scale: 0.88, desktopOnly: true },
    { startX: 1.15,  startY: 0.82, endX: -0.15, endY: 0.28, speed: 0.000038, offset: 0.35, scale: 0.92, desktopOnly: true }
  ];

  const planeSVG = `
    <span class="sky-aircraft-contrail"></span>
    <svg class="sky-aircraft-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
    </svg>
  `;

  const planeNodes = fleet.map((cfg) => {
    const el = document.createElement("div");
    el.className = "sky-aircraft";
    if (cfg.desktopOnly) el.setAttribute("data-desktop-only", "true");
    el.innerHTML = planeSVG;
    layer.appendChild(el);

    const dx = cfg.endX - cfg.startX;
    const dy = cfg.endY - cfg.startY;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    return { el, cfg, angleDeg };
  });

  let startTime = performance.now();

  function animateSkyPlanes(now) {
    const elapsed = now - startTime;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w <= 768;

    for (let i = 0; i < planeNodes.length; i++) {
      const p = planeNodes[i];
      if (isMobile && p.cfg.desktopOnly) continue;

      const t = (p.cfg.offset + elapsed * p.cfg.speed) % 1;
      const x = (p.cfg.startX + (p.cfg.endX - p.cfg.startX) * t) * w;
      const y = (p.cfg.startY + (p.cfg.endY - p.cfg.startY) * t) * h;

      p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${p.angleDeg.toFixed(1)}deg) scale(${p.cfg.scale})`;
    }

    requestAnimationFrame(animateSkyPlanes);
  }

  requestAnimationFrame(animateSkyPlanes);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAviationSky);
} else {
  initAviationSky();
}