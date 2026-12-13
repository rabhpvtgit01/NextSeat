const FLYERS_DB = [
  { id: 1, flight: "6E-5312", anonTitle: "Founder @ Seed AI Startup", realName: "Rohan Mehta", industry: "AI & Tech", vibe: "Brainstorm", gender: "M", matchScore: "96% Match", bio: "Building voice agents in Bengaluru. Happy to jam on LLM infra or GTM.", matched: false },
  { id: 2, flight: "6E-5312", anonTitle: "Senior Product Designer @ Fintech", realName: "Ananya Iyer", industry: "Design", vibe: "Takeoff Only", gender: "F", matchScore: "91% Match", bio: "Down for a 15-min design systems chat at takeoff, then putting headphones on.", matched: false },
  { id: 3, flight: "6E-5312", anonTitle: "Early-Stage VC Analyst", realName: "Kabir Malhotra", industry: "Finance", vibe: "Casual", gender: "M", matchScore: "89% Match", bio: "Flying BLR→BOM for founder meetings. Always curious about developer tools.", matched: false },
  { id: 4, flight: "AI-805", anonTitle: "SaaS Operator & Growth Lead", realName: "Meera Nair", industry: "Startups", vibe: "Brainstorm", gender: "F", matchScore: "94% Match", bio: "Scaled B2B SaaS to $3M ARR. Love talking distribution & outbound playbooks.", matched: false }
];

let selectedSeats = ["14A", "14B"];

function initFilterAndSeats() {
  const dateInput = document.getElementById("flightDate");
  if (dateInput) dateInput.valueAsDate = new Date();

  const searchForm = document.getElementById("flightSearchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const flightText = document.getElementById("flightSelect").selectedOptions[0].text;
      document.getElementById("activeFlightTitle").textContent = flightText;
      renderFlyers();
      document.getElementById("filter").scrollIntoView({ behavior: "smooth" });
      showToast(`Loaded verified flyers for ${flightText}`);
    });
  }

  const chatForm = document.getElementById("chatForm");
  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("chatInput");
      const msg = input.value.trim();
      if (!msg) return;
      const chatMessages = document.getElementById("chatMessages");
      chatMessages.innerHTML += `<div class="chat-bubble"><strong>You:</strong> ${msg}</div>`;
      chatMessages.scrollTop = chatMessages.scrollHeight;
      input.value = "";
    });
  }

  renderFlyers();
  renderSeatMap();
}

function renderFlyers() {
  const flightCode = document.getElementById("flightSelect").value;
  const industry = document.getElementById("industryFilter").value;
  const vibe = document.getElementById("vibeFilter").value;
  const sameGender = document.getElementById("sameGenderFilter").checked;
  const grid = document.getElementById("flyerGrid");

  const filtered = FLYERS_DB.filter((f) => {
    const flightMatch = f.flight === flightCode || flightCode === "6E-5312";
    const indMatch = industry === "ALL" || f.industry === industry;
    const vibeMatch = vibe === "ALL" || f.vibe === vibe;
    const genderMatch = !sameGender || f.gender === "M";
    return flightMatch && indMatch && vibeMatch && genderMatch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="glass-panel flyer-card"><p class="muted">No co-flyers match these exact filters. Try resetting filters!</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((flyer) => `
    <div class="glass-panel flyer-card">
      <div>
        <div class="flyer-top">
          <span class="badge-pill">${flyer.matchScore}</span>
          <span class="mini-tag">✓ LinkedIn Verified</span>
        </div>
        <h3 style="margin: 14px 0 6px;">${flyer.matched ? `${flyer.realName} (${flyer.anonTitle})` : flyer.anonTitle}</h3>
        <p class="muted">${flyer.bio}</p>
      </div>
      <div>
        <div class="tag-row" style="margin-bottom: 14px;">
          <span class="mini-tag">${flyer.industry}</span>
          <span class="mini-tag">Vibe: ${flyer.vibe}</span>
        </div>
        <button class="glass-pill-btn ${flyer.matched ? "ghost-btn" : "primary-btn"} full-width" onclick="requestMatch(${flyer.id})">
          ${flyer.matched ? "✓ Matched — Unlocked in Right Panel" : "Request to Connect (₹299 Hold)"}
        </button>
      </div>
    </div>
  `).join("");
}

function requestMatch(id) {
  const flyer = FLYERS_DB.find((f) => f.id === id);
  if (!flyer) return;
  flyer.matched = true;
  renderFlyers();

  document.getElementById("seatStatusBadge").textContent = `✓ Matched with ${flyer.realName}`;
  document.getElementById("seatPanelTitle").textContent = `Coordinate Seats with ${flyer.realName}`;
  document.getElementById("seatPanelSub").textContent = "Click any two seats below to propose your adjacent pair.";
  document.getElementById("ephemeralChatBox").classList.remove("hidden");
  document.getElementById("chatMessages").innerHTML = `
    <div class="chat-bubble"><strong>${flyer.realName}:</strong> Hey! Glad we matched. Let's pick ${selectedSeats.join(" & ")} when web check-in opens?</div>
  `;
  showToast(`Mutual Match! Identity unlocked: ${flyer.realName}`);
}

function renderSeatMap() {
  const seatMap = document.getElementById("seatMap");
  const rows = [12, 13, 14, 15];
  const cols = ["A", "B", "C", "AISLE", "D", "E", "F"];

  seatMap.innerHTML = rows.map((row) =>
    cols.map((col) => {
      if (col === "AISLE") return `<div></div>`;
      const seatId = `${row}${col}`;
      const isSelected = selectedSeats.includes(seatId);
      return `<button class="seat-btn ${isSelected ? "selected" : ""}" onclick="toggleSeat('${seatId}')">${seatId}</button>`;
    }).join("")
  ).join("");

  document.getElementById("selectedSeatPairText").textContent = selectedSeats.join(" & ") || "None";
}

function toggleSeat(seatId) {
  if (selectedSeats.includes(seatId)) {
    selectedSeats = selectedSeats.filter((s) => s !== seatId);
  } else {
    if (selectedSeats.length >= 2) selectedSeats.shift();
    selectedSeats.push(seatId);
  }
  renderSeatMap();
}

function copySeatPlan() {
  const text = `NextSeat Flight Match: Let's pick adjacent seats ${selectedSeats.join(" & ")} during airline web check-in!`;
  navigator.clipboard?.writeText(text);
  showToast(`Copied: "${text}"`);
}









/* =========================================================
   CUSTOM LIQUID GLASS PILL DROPDOWNS & GENDER PILL CONTROLLER
========================================================= */
function closeAllLiquidDropdowns(exceptDropdown) {
  document.querySelectorAll(".liquid-dropdown").forEach((dd) => {
    if (dd !== exceptDropdown) {
      dd.classList.remove("open");
      const menu = dd.querySelector(".liquid-dropdown-menu");
      const trigger = dd.querySelector(".liquid-dropdown-trigger");
      if (menu) menu.classList.add("hidden");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }
  });
}

function toggleGenderPillFilter() {
  const checkbox = document.getElementById("sameGenderFilter");
  const pillBtn = document.getElementById("sameGenderPillBtn");
  if (!checkbox || !pillBtn) return;

  checkbox.checked = !checkbox.checked;
  pillBtn.classList.toggle("active", checkbox.checked);
  pillBtn.setAttribute("aria-pressed", String(checkbox.checked));

  // Trigger existing change listener in filter-seats.js
  checkbox.dispatchEvent(new Event("change", { bubbles: true }));
}

document.addEventListener("click", (e) => {
  // 1. Toggle clicked Liquid Glass Dropdown
  const trigger = e.target.closest(".liquid-dropdown-trigger");
  if (trigger) {
    e.preventDefault();
    e.stopPropagation();
    const dropdown = trigger.closest(".liquid-dropdown");
    const menu = dropdown.querySelector(".liquid-dropdown-menu");
    const willOpen = menu.classList.contains("hidden");

    closeAllLiquidDropdowns(dropdown);

    if (willOpen) {
      dropdown.classList.add("open");
      menu.classList.remove("hidden");
      trigger.setAttribute("aria-expanded", "true");
    } else {
      dropdown.classList.remove("open");
      menu.classList.add("hidden");
      trigger.setAttribute("aria-expanded", "false");
    }
    return;
  }

  // 2. Select a Pill Option inside Field or Vibes menu
  const optionBtn = e.target.closest(".liquid-option-pill");
  if (optionBtn) {
    e.preventDefault();
    e.stopPropagation();
    const dropdown = optionBtn.closest(".liquid-dropdown");
    const targetSelectId = dropdown.getAttribute("data-target-select");
    const labelSpan = dropdown.querySelector(".dropdown-label");
    const selectedValue = optionBtn.getAttribute("data-value");

    // Highlight selected pill
    dropdown.querySelectorAll(".liquid-option-pill").forEach((btn) => {
      btn.classList.remove("active");
    });
    optionBtn.classList.add("active");

    if (labelSpan) {
      labelSpan.textContent = optionBtn.textContent.trim();
    }

    // Sync hidden <select> and trigger existing flyer pool filtering
    const hiddenSelect = document.getElementById(targetSelectId);
    if (hiddenSelect) {
      hiddenSelect.value = selectedValue;
      hiddenSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }

    closeAllLiquidDropdowns(null);
    return;
  }

  // 3. Close dropdowns when clicking anywhere outside
  if (!e.target.closest(".liquid-dropdown")) {
    closeAllLiquidDropdowns(null);
  }
});