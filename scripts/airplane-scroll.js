function initAirplaneScroll() {
  // Prevent duplicate injection
  if (document.getElementById("flightScrollHud")) return;

  // Build the Liquid Glass Flight-Path Scroll Tracker
  const hud = document.createElement("div");
  hud.id = "flightScrollHud";
  hud.className = "flight-scroll-hud";
  hud.title = "Click anywhere on the flight path to fly to that section";

  hud.innerHTML = `
    <div class="flight-alt-pill glass-subpanel" id="flightAltPill">0%</div>
    <div class="flight-track" id="flightTrack">
      <div class="flight-contrail" id="flightContrail"></div>
      <div class="flight-plane-pill" id="flightPlanePill">
        <svg class="plane-svg" id="planeSvg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
        </svg>
      </div>
    </div>
  `;

  document.body.appendChild(hud);

  const track = document.getElementById("flightTrack");
  const contrail = document.getElementById("flightContrail");
  const planePill = document.getElementById("flightPlanePill");
  const planeSvg = document.getElementById("planeSvg");
  const altPill = document.getElementById("flightAltPill");

  let lastScrollY = window.scrollY;
  let scrollTimeout;
  let isGoingDown = true;

  function updatePlanePosition() {
    const currentScrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, currentScrollY / maxScroll));
    const percent = Math.round(progress * 100);

    // Detect scroll direction (down = nose 180deg down, up = nose 0deg up)
    if (currentScrollY > lastScrollY + 1) {
      isGoingDown = true;
    } else if (currentScrollY < lastScrollY - 1) {
      isGoingDown = false;
    }
    lastScrollY = currentScrollY;

    // Move airplane pill & contrail smoothly along the track
    const trackHeight = track.offsetHeight - 40;
    const topPos = progress * trackHeight;

    planePill.style.transform = `translate(-50%, ${topPos}px)`;
    contrail.style.height = `${topPos + 20}px`;
    altPill.textContent = `${percent}%`;

    // Rotate nose smoothly + add aerodynamic banking tilt while actively scrolling
    const baseRotation = isGoingDown ? 180 : 0;
    const bankAngle = isGoingDown ? -10 : 10;
    planeSvg.style.transform = `rotate(${baseRotation + bankAngle}deg) scale(1.08)`;
    planePill.classList.add("flying-active");

    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      // Level out wings once scrolling stops
      planeSvg.style.transform = `rotate(${baseRotation}deg) scale(1)`;
      planePill.classList.remove("flying-active");
    }, 160);
  }

  // Click anywhere along the flight path to smoothly fly to that page position
  track.addEventListener("click", (e) => {
    const rect = track.getBoundingClientRect();
    const clickRatio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const targetY = clickRatio * (document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  });

  window.addEventListener("scroll", updatePlanePosition, { passive: true });
  window.addEventListener("resize", updatePlanePosition, { passive: true });
  updatePlanePosition();
}