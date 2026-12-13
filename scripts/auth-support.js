function initAuthAndSupport() {
  const authForm = document.getElementById("authForm");
  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const enteredName = document.getElementById("authNameInput").value.trim();
      const email = document.getElementById("authEmailInput").value.trim();
      const displayName = enteredName || email.split("@")[0];

      document.getElementById("navUserName").textContent = displayName;
      document.getElementById("profName").value = displayName;
      document.getElementById("authButtons").classList.add("hidden");
      document.getElementById("profileTrigger").classList.remove("hidden");

      closeAuthOverlay();
      showToast(`Welcome aboard NextSeat, ${displayName}!`);
    });
  }

  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const updatedName = document.getElementById("profName").value.trim();
      document.getElementById("navUserName").textContent = updatedName;
      toggleProfileDrawer();
      showToast("Flyer profile saved!");
    });
  }

  const supportForm = document.getElementById("supportForm");
  if (supportForm) {
    supportForm.addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      closeSupportOverlay();
      showToast("Support ticket created! Our 24/7 Flight Desk will reply shortly.");
    });
  }

  const improveForm = document.getElementById("improveForm");
  if (improveForm) {
    improveForm.addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      toggleImproveBox();
      closeServicesOverlay();
      showToast("Thank you! Your suggestion has been sent to Saurabh & Ansh.");
    });
  }

  updateSubscriptionPrices();
}

/* =========================================================
   REUSABLE LIQUID CIRCLE EXPAND & RETRACT ENGINE
========================================================= */
let isOverlayAnimating = false;

function liquidOpen(overlayId, btnId) {
  const overlay = document.getElementById(overlayId);
  const btn = document.getElementById(btnId);
  if (!overlay || !btn || isOverlayAnimating) return;

  isOverlayAnimating = true;
  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  overlay.classList.remove("hidden");
  overlay.style.clipPath = `circle(0px at ${x}px ${y}px)`;

  const anim = overlay.animate(
    [
      { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.6 },
      { clipPath: `circle(${endRadius}px at ${x}px ${y}px)`, opacity: 1 }
    ],
    {
      duration: 460,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards"
    }
  );

  anim.onfinish = () => {
    overlay.style.clipPath = "none";
    isOverlayAnimating = false;
  };
}

function liquidClose(overlayId, btnId, callback) {
  const overlay = document.getElementById(overlayId);
  const btn = document.getElementById(btnId);
  if (!overlay || isOverlayAnimating) return;

  if (!btn) {
    overlay.classList.add("hidden");
    if (callback) callback();
    return;
  }

  isOverlayAnimating = true;
  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const anim = overlay.animate(
    [
      { clipPath: `circle(${endRadius}px at ${x}px ${y}px)`, opacity: 1 },
      { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.4 }
    ],
    {
      duration: 420,
      easing: "cubic-bezier(0.64, 0, 0.78, 0)",
      fill: "forwards"
    }
  );

  anim.onfinish = () => {
    overlay.classList.add("hidden");
    overlay.style.clipPath = "none";
    isOverlayAnimating = false;
    if (callback) callback();
  };
}

/* =========================================================
   WALLET OVERLAY, TOP-UP METHODS & RIZZ DEAL
========================================================= */
let walletBalance = 500;

function openWalletOverlay() {
  liquidOpen("walletOverlay", "walletNavBtn");
}

function closeWalletOverlay() {
  liquidClose("walletOverlay", "walletNavBtn");
}

function setWalletAmount(amount, chipBtn) {
  const input = document.getElementById("walletCustomAmount");
  if (input) input.value = amount;
  document.querySelectorAll(".amount-chip").forEach((b) => b.classList.remove("active-chip"));
  if (chipBtn) chipBtn.classList.add("active-chip");
}

function addMoneyToWallet(method) {
  const input = document.getElementById("walletCustomAmount");
  const amount = parseInt(input ? input.value : 500, 10);
  if (!amount || amount < 100) {
    showToast("Please enter at least ₹100 to add to your Wallet.");
    return;
  }

  let detail = method;
  if (method === "UPI ID") {
    const upi = document.getElementById("walletUpiInput").value.trim();
    if (!upi) {
      showToast("Please enter your UPI ID (e.g., name@okicici) first.");
      return;
    }
    detail = `UPI (${upi})`;
  } else if (method === "Bank Transfer") {
    detail = document.getElementById("walletBankSelect").value;
  } else if (method === "UPI App") {
    detail = document.getElementById("walletAppSelect").value;
  }

  walletBalance += amount;
  const balEl = document.getElementById("walletBalanceDisplay");
  if (balEl) balEl.textContent = `₹${walletBalance.toLocaleString("en-IN")}`;
  showToast(`✓ Added ₹${amount.toLocaleString("en-IN")} via ${detail}! New Balance: ₹${walletBalance.toLocaleString("en-IN")}`);
}

function toggleRizzDealOffer() {
  const box = document.getElementById("rizzDealOfferBox");
  const arrow = document.getElementById("rizzArrow");
  if (!box) return;
  const isHidden = box.classList.toggle("hidden");
  if (arrow) arrow.textContent = isHidden ? "▾" : "▴";
}

function activateRizzDeal() {
  closeWalletOverlay();
  showToast("🔥 Rizz Deal Activated! Pay with Wallet after 15 days of adding money to get 5% Off.");
}

/* =========================================================
   SERVICES HUB OVERLAY & ACTIONS
========================================================= */
function openServicesOverlay() {
  liquidOpen("servicesOverlay", "servicesNavBtn");
}
function closeServicesOverlay(callback) {
  liquidClose("servicesOverlay", "servicesNavBtn", callback);
}

function triggerServiceAction(action) {
  if (action === "webapp") {
    closeServicesOverlay(() => {
      showToast("NextSeat WebApp (PWA) ready! Click 'Install' in your browser address bar.");
    });
  } else if (action === "mobileapp") {
    closeServicesOverlay(() => {
      showToast("NextSeat Mobile App (iOS & Android) download link copied!");
    });
  } else if (action === "faq") {
    closeServicesOverlay(() => {
      const faqEl = document.getElementById("faq");
      if (faqEl) faqEl.scrollIntoView({ behavior: "smooth" });
    });
  } else if (action === "support") {
    closeServicesOverlay(() => {
      openSupportOverlay();
    });
  } else if (action === "updates") {
    closeServicesOverlay(() => {
      showToast("🚀 v2.0 Coming Soon: Live PNR Sync, Lounge Radar & AI Peer Matching!");
    });
  }
}

function toggleImproveBox() {
  const box = document.getElementById("improveForm");
  if (box) box.classList.toggle("hidden");
}

/* Help & Support Overlay */
function openSupportOverlay() {
  liquidOpen("supportOverlay", "servicesNavBtn");
}
function closeSupportOverlay() {
  liquidClose("supportOverlay", "servicesNavBtn");
}

/* Continue (Log In / Sign Up) Overlay */
function openAuthOverlay() {
  switchAuthTab("login");
  liquidOpen("authModal", "continueNavBtn");
}
function closeAuthOverlay() {
  liquidClose("authModal", "continueNavBtn");
}

function switchAuthTab(tab) {
  const isSignup = tab === "signup";
  document.getElementById("tabLogin").classList.toggle("active", !isSignup);
  document.getElementById("tabSignup").classList.toggle("active", isSignup);
  document.getElementById("signupNameField").classList.toggle("hidden", !isSignup);
  document.getElementById("authSubtitle").textContent = isSignup
    ? "Create your verified NextSeat flyer account in seconds."
    : "Welcome back to NextSeat. Enter your verified flyer credentials to continue.";
  document.getElementById("authSubmitBtn").textContent = isSignup
    ? "Create Verified Account"
    : "Log In to NextSeat";
}

/* Subscription Plans, Voucher Redeem & EMI Calculator */
let activeVoucherDiscount = 0;
let activeVoucherLabel = "";

function openSubscriptionOverlay() {
  updateSubscriptionPrices();
  liquidOpen("subscriptionOverlay", "subscriptionNavBtn");
}
function closeSubscriptionOverlay() {
  liquidClose("subscriptionOverlay", "subscriptionNavBtn");
}

function applyVoucherCode(e) {
  e.preventDefault();
  const input = document.getElementById("voucherCodeInput");
  const code = input.value.trim().toUpperCase();
  if (!code) return;

  const VOUCHERS = {
    NEXT500: { discount: 500, label: "NEXT500 (₹500 Off Applied)" },
    PARUL1000: { discount: 1000, label: "PARUL1000 (₹1,000 Campus/Founder Discount)" },
    FIRSTFLY: { discount: 750, label: "FIRSTFLY (₹750 First-Year Flyer Voucher)" }
  };

  if (VOUCHERS[code]) {
    activeVoucherDiscount = VOUCHERS[code].discount;
    activeVoucherLabel = VOUCHERS[code].label;
  } else {
    activeVoucherDiscount = 300;
    activeVoucherLabel = `VOUCHER "${code}" (₹300 Instant Credit Applied)`;
  }

  document.getElementById("activeVoucherText").textContent = `✓ ${activeVoucherLabel}`;
  document.getElementById("activeVoucherBanner").classList.remove("hidden");
  input.value = "";
  updateSubscriptionPrices();
  showToast(`Redeemed: ${activeVoucherLabel}`);
}

function removeVoucherCode() {
  activeVoucherDiscount = 0;
  activeVoucherLabel = "";
  document.getElementById("activeVoucherBanner").classList.add("hidden");
  updateSubscriptionPrices();
  showToast("Voucher removed.");
}

function updateSubscriptionPrices() {
  const stdFinal = Math.max(0, 5000 - activeVoucherDiscount);
  const cardFinal = Math.max(0, 4000 - activeVoucherDiscount);

  const stdPriceEl = document.getElementById("stdYearlyPrice");
  const stdBtnEl = document.getElementById("stdYearlyBtn");
  const cardPriceEl = document.getElementById("cardYearlyPrice");
  const cardBtnEl = document.getElementById("cardYearlyBtn");

  if (stdPriceEl) stdPriceEl.innerHTML = `₹${stdFinal.toLocaleString("en-IN")} <span>/ year</span>`;
  if (stdBtnEl) stdBtnEl.textContent = `Select ₹${stdFinal.toLocaleString("en-IN")} Plan`;
  if (cardPriceEl) cardPriceEl.innerHTML = `₹${cardFinal.toLocaleString("en-IN")} <span>/ year</span>`;
  if (cardBtnEl) cardBtnEl.textContent = `Pay ₹${cardFinal.toLocaleString("en-IN")} with Credit Card`;

  calculateEMI();
}

function calculateEMI() {
  const tenureEl = document.getElementById("emiTenureSelect");
  const monthlyEl = document.getElementById("emiMonthlyDisplay");
  const breakdownEl = document.getElementById("emiBreakdownText");
  if (!tenureEl || !monthlyEl || !breakdownEl) return;

  const months = parseInt(tenureEl.value, 10);
  const interestRate = months / 3;
  const baseAmount = Math.max(0, 5000 - activeVoucherDiscount);
  const interestAmount = Math.round((baseAmount * interestRate) / 100);
  const totalAmount = baseAmount + interestAmount;
  const monthlyInstallment = Math.round(totalAmount / months);

  monthlyEl.innerHTML = `₹${monthlyInstallment.toLocaleString("en-IN")} <span>/ mo</span>`;
  breakdownEl.textContent = `Base ₹${baseAmount.toLocaleString("en-IN")} + ${interestRate}% interest (₹${interestAmount}) = ₹${totalAmount.toLocaleString("en-IN")} total`;
}

function selectSubscription(planName) {
  const finalAmt = Math.max(0, 5000 - activeVoucherDiscount);
  closeSubscriptionOverlay();
  showToast(`Activated ${planName} at ₹${finalAmt.toLocaleString("en-IN")}/yr!`);
}

function selectCardSubscription() {
  const bank = document.getElementById("partnerBankSelect").value;
  const finalAmt = Math.max(0, 4000 - activeVoucherDiscount);
  closeSubscriptionOverlay();
  showToast(`₹${finalAmt.toLocaleString("en-IN")} Yearly Plan selected with ${bank}!`);
}

function selectEMISubscription() {
  const bank = document.getElementById("otherBankSelect").value;
  const months = parseInt(document.getElementById("emiTenureSelect").value, 10);
  const interestRate = months / 3;
  closeSubscriptionOverlay();
  showToast(`${months}-Month EMI (${interestRate}% interest) started via ${bank}!`);
}

/* Profile Drawer & Helpers */
function toggleProfileDrawer() {
  document.getElementById("profileDrawer").classList.toggle("hidden");
}

function changeAvatar(src) {
  document.getElementById("navAvatarImg").src = src;
  document.getElementById("drawerAvatarImg").src = src;
  showToast("Profile avatar updated!");
}

function logoutUser() {
  document.getElementById("profileDrawer").classList.add("hidden");
  document.getElementById("profileTrigger").classList.add("hidden");
  document.getElementById("authButtons").classList.remove("hidden");
  showToast("Logged out safely.");
}

function claimOffer(offerName) {
  showToast(`${offerName} activated for your next booking!`);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add("hidden"), 3500);
}



/* =========================================================
   CONNECT WITH THE DEVELOPERS PILL TOGGLE
========================================================= */
function toggleConnectDevsOptions() {
  const optionsBox = document.getElementById("connectDevsOptions");
  const triggerBtn = document.getElementById("connectDevsTrigger");
  const chevron = document.getElementById("connectDevsChevron");
  if (!optionsBox) return;

  const isHidden = optionsBox.classList.toggle("hidden");
  if (triggerBtn) triggerBtn.setAttribute("aria-expanded", String(!isHidden));
  if (chevron) chevron.textContent = isHidden ? "▾" : "▴";

  if (!isHidden) {
    optionsBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}







/* =========================================================
   MOBILE BOTTOM DOCK: AUTO-HIDE ON SCROLL DOWN & MORE MENU
========================================================= */
function toggleMobileMoreMenu() {
  const sheet = document.getElementById("mobileMoreSheet");
  const btn = document.getElementById("mobileMoreBtn");
  if (!sheet) return;
  const isHidden = sheet.classList.toggle("hidden");
  if (btn) btn.textContent = isHidden ? "More ▴" : "More ▾";
}

function closeMobileMoreMenu() {
  const sheet = document.getElementById("mobileMoreSheet");
  const btn = document.getElementById("mobileMoreBtn");
  if (sheet && !sheet.classList.contains("hidden")) {
    sheet.classList.add("hidden");
  }
  if (btn) btn.textContent = "More ▴";
}

function triggerMobileThemeToggle() {
  const desktopThemeBtn = document.getElementById("themeToggle");
  if (desktopThemeBtn) {
    desktopThemeBtn.click();
  }
  syncMobileDockLabels();
}

function syncMobileDockLabels() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const mobileThemeBtn = document.getElementById("mobileThemeBtn");
  if (mobileThemeBtn) {
    mobileThemeBtn.textContent = isLight ? "🌙 Theme" : "☀️ Theme";
  }

  const desktopAuthBtn = document.getElementById("authNavBtn");
  const mobileAuthBtn = document.getElementById("mobileAuthBtn");
  if (desktopAuthBtn && mobileAuthBtn) {
    mobileAuthBtn.textContent = desktopAuthBtn.textContent.trim();
  }
}

(function setupMobileBottomDockScroll() {
  let lastMobileScrollY = window.scrollY;
  let dockTicking = false;

  function handleMobileDockScroll() {
    dockTicking = false;
    const dock = document.getElementById("mobileBottomDock");
    if (!dock || window.innerWidth > 768) return;

    const currentY = window.scrollY || document.documentElement.scrollTop;
    const delta = currentY - lastMobileScrollY;

    // Always show near very top or when scrolling up (pulling page down)
    if (currentY <= 40 || delta < -6) {
      dock.classList.remove("dock-hidden");
    } else if (delta > 8 && currentY > 90) {
      // Hide smoothly when scrolling down the page and close More drawer if open
      dock.classList.add("dock-hidden");
      closeMobileMoreMenu();
    }

    lastMobileScrollY = currentY;
  }

  window.addEventListener("scroll", () => {
    if (!dockTicking) {
      dockTicking = true;
      requestAnimationFrame(handleMobileDockScroll);
    }
  }, { passive: true });

  // Keep mobile Continue/Profile & Theme labels synced with user state
  setInterval(syncMobileDockLabels, 600);
})();




/* =========================================================
   UNIVERSAL CONTINUE / AUTH / PROFILE CLICK HANDLER
========================================================= */
function openAuthOrProfile(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();

  // 1. Call existing auth handler if defined
  if (typeof handleAuthButton === "function") {
    try {
      handleAuthButton(e);
      return;
    } catch (err) {
      console.warn("handleAuthButton fallback triggered:", err);
    }
  }

  // 2. Otherwise locate and unhide whichever auth modal or profile drawer exists in DOM
  const authOverlay =
    document.getElementById("authOverlay") ||
    document.getElementById("authModal") ||
    document.getElementById("loginOverlay") ||
    document.querySelector("#slot-auth-profile .support-liquid-overlay");

  const profileDrawer = document.getElementById("profileDrawer");

  if (profileDrawer && localStorage.getItem("nextseat_user")) {
    profileDrawer.classList.toggle("hidden");
    return;
  }

  if (authOverlay) {
    authOverlay.classList.remove("hidden");
    authOverlay.style.display = "flex";
  }
}






/* =========================================================
   UNIVERSAL NAVBAR & LIQUID-WAVE MODAL CONTROLLER
   Fixes Home, Wallet, Services, Subscription & Continue Animation
========================================================= */
function animateOverlayLikeSubscription(overlayEl, e) {
  if (!overlayEl) return;

  // Hide any other open overlays first
  document.querySelectorAll(".support-liquid-overlay").forEach((el) => {
    if (el !== overlayEl) {
      el.classList.add("hidden");
      el.style.display = "none";
    }
  });

  // Get exact click coordinates from the clicked button
  let x = window.innerWidth / 2;
  let y = 44;
  if (e && typeof e.clientX === "number" && (e.clientX !== 0 || e.clientY !== 0)) {
    x = e.clientX;
    y = e.clientY;
  } else if (e && e.target) {
    const btn = e.target.closest("button, a") || e.target;
    const rect = btn.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Reveal backdrop overlay
  overlayEl.classList.remove("hidden");
  overlayEl.style.display = "flex";
  overlayEl.style.pointerEvents = "auto";

  // 1. Radial liquid clip-path expansion on the overlay backdrop
  if (typeof overlayEl.animate === "function") {
    overlayEl.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.25 },
        { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)`, opacity: 1 }
      ],
      {
        duration: 440,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
  }

  // 2. Spring pop-in animation on the inner glass card (matches Subscription card feel)
  const innerCard = overlayEl.firstElementChild;
  if (innerCard && typeof innerCard.animate === "function") {
    innerCard.animate(
      [
        { transform: "translateY(18px) scale(0.92)", opacity: 0 },
        { transform: "translateY(0px) scale(1)", opacity: 1 }
      ],
      {
        duration: 400,
        delay: 60,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
  }
}

function getSlotOverlay(slotId, fallbackSelectors) {
  const slot = document.getElementById(slotId);
  if (slot) {
    const overlay =
      slot.querySelector(".support-liquid-overlay") ||
      slot.querySelector("[id*='Overlay']") ||
      slot.querySelector("[id*='Modal']") ||
      slot.firstElementChild;
    if (overlay) return overlay;
  }
  for (const sel of fallbackSelectors) {
    const found = document.querySelector(sel);
    if (found) return found;
  }
  return null;
}

function openWalletOverlay(e) {
  if (e && e.preventDefault) e.preventDefault();
  const walletEl = getSlotOverlay("slot-wallet", [
    "#walletOverlay",
    "#walletModal",
    ".wallet-liquid-overlay"
  ]);
  animateOverlayLikeSubscription(walletEl, e);
}

function openServicesOverlay(e) {
  if (e && e.preventDefault) e.preventDefault();
  const servicesEl = getSlotOverlay("slot-services", [
    "#servicesOverlay",
    "#servicesModal",
    ".services-liquid-overlay"
  ]);
  animateOverlayLikeSubscription(servicesEl, e);
}

function openAuthOrProfile(e) {
  if (e && e.preventDefault) e.preventDefault();

  const profileDrawer = document.getElementById("profileDrawer");
  if (profileDrawer && localStorage.getItem("nextseat_user")) {
    const isHidden = profileDrawer.classList.toggle("hidden");
    if (!isHidden && typeof profileDrawer.animate === "function") {
      profileDrawer.animate(
        [
          { transform: "translateY(-10px) scale(0.95)", opacity: 0 },
          { transform: "translateY(0) scale(1)", opacity: 1 }
        ],
        { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      );
    }
    return;
  }

  const authEl = getSlotOverlay("slot-auth-profile", [
    "#authOverlay",
    "#authModal",
    "#loginOverlay"
  ]);
  animateOverlayLikeSubscription(authEl, e);
}

// Capture-phase delegation for Home, Wallet, Services, and Continue so nothing can block them
document.addEventListener("click", (e) => {
  // 1. Home button or NextSeat Brand Pill -> Smooth scroll back to top
  const homeLink = e.target.closest('a[href="#home"], .brand-pill-container');
  if (homeLink) {
    e.preventDefault();
    closeMobileMoreMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  // 2. Wallet button
  const walletBtn = e.target.closest('button[onclick*="openWalletOverlay"], .more-option-pill[onclick*="openWalletOverlay"]');
  if (walletBtn) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openWalletOverlay(e);
    return;
  }

  // 3. Services button
  const servicesBtn = e.target.closest('button[onclick*="openServicesOverlay"], .more-option-pill[onclick*="openServicesOverlay"]');
  if (servicesBtn) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openServicesOverlay(e);
    return;
  }

  // 4. Continue / Auth button -> Always trigger Subscription-style liquid animation
  const authBtn = e.target.closest("#authNavBtn, #mobileAuthBtn");
  if (authBtn) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openAuthOrProfile(e);
    return;
  }
}, true);






/* =========================================================
   SUBSCRIPTION BUTTON + UNIVERSAL OVERLAY RESOLVER FIX
========================================================= */
function findSubscriptionModal() {
  // 1. Check common explicit IDs first
  const explicitIds = [
    "subscriptionOverlay",
    "subOverlay",
    "subscriptionModal",
    "subModal",
    "proSubscriptionOverlay",
    "membershipOverlay"
  ];
  for (const id of explicitIds) {
    const el = document.getElementById(id);
    if (el) return el;
  }

  // 2. Search any overlay element whose ID or class mentions subscription/sub/plan
  const byAttr = document.querySelector(
    '.support-liquid-overlay[id*="sub" i], [id*="subscription" i], [class*="subscription-overlay" i]'
  );
  if (byAttr) return byAttr;

  // 3. Scan all overlays for Subscription/Pro/Membership heading text
  const allOverlays = document.querySelectorAll(".support-liquid-overlay");
  for (const ov of allOverlays) {
    const text = (ov.textContent || "").toLowerCase();
    if (
      text.includes("subscription") ||
      text.includes("nextseat pro") ||
      text.includes("membership") ||
      text.includes("upgrade")
    ) {
      return ov;
    }
  }

  return null;
}

function openSubscriptionOverlay(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();

  const subOverlay = findSubscriptionModal();
  if (subOverlay) {
    animateOverlayLikeSubscription(subOverlay, e);
    return;
  }

  // Fallback: if Subscription section lives in #offers on the page, smooth-scroll to it
  const offersSection = document.getElementById("offers");
  if (offersSection) {
    offersSection.scrollIntoView({ behavior: "smooth" });
  }
}

// Capture-phase listener so both Desktop (#subscriptionNavBtn) & Mobile (#mobileSubMoreBtn) always work
document.addEventListener("click", (e) => {
  const subBtn = e.target.closest(
    '#subscriptionNavBtn, #mobileSubMoreBtn, button[onclick*="openSubscriptionOverlay"]'
  );
  if (subBtn) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openSubscriptionOverlay(e);
  }
}, true);






/* =========================================================
   "BOOK YOUR SEAT NOW" BANNER -> LOG IN / SIGN UP OVERLAY
========================================================= */
function openAuthFromBookBanner(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();

  const authEl = getSlotOverlay("slot-auth-profile", [
    "#authOverlay",
    "#authModal",
    "#loginOverlay"
  ]);

  if (authEl) {
    animateOverlayLikeSubscription(authEl, e);
    return;
  }

  // Fallback to universal Continue/Auth handler
  if (typeof openAuthOrProfile === "function") {
    openAuthOrProfile(e);
  }
}











/* =========================================================
   BOARDING FLOW CAROUSEL LEFT / RIGHT SLIDE HANDLER
========================================================= */
function slideBoardingTrack(direction) {
  const track = document.getElementById("boardingSliderTrack");
  if (!track) return;

  const firstCard = track.querySelector(".boarding-step-card");
  const cardWidth = firstCard ? firstCard.offsetWidth + 18 : 320;

  track.scrollBy({
    left: direction * cardWidth,
    behavior: "smooth"
  });
}













/* =========================================================
   EXTENDED SIGN-UP VALIDATION & TAB SWITCHER
========================================================= */
function switchAuthTab(tab) {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const tabLoginBtn = document.getElementById("tabLoginBtn");
  const tabSignupBtn = document.getElementById("tabSignupBtn");

  if (!loginForm || !signupForm) return;

  if (tab === "login") {
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
    if (tabLoginBtn) tabLoginBtn.classList.add("active");
    if (tabSignupBtn) tabSignupBtn.classList.remove("active");
  } else {
    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
    if (tabSignupBtn) tabSignupBtn.classList.add("active");
    if (tabLoginBtn) tabLoginBtn.classList.remove("active");
  }
}

function closeAuthOverlay() {
  const authOverlay = document.getElementById("authOverlay");
  if (authOverlay) {
    authOverlay.classList.add("hidden");
    authOverlay.style.display = "none";
  }
}

function updateNavUserState(userObj) {
  const desktopBtn = document.getElementById("authNavBtn");
  const mobileBtn = document.getElementById("mobileAuthBtn");
  const nameEl = document.getElementById("profileUserName");
  const metaEl = document.getElementById("profileUserMeta");

  if (userObj && userObj.name) {
    const firstName = userObj.name.trim().split(" ")[0];
    if (desktopBtn) desktopBtn.textContent = `✈️ ${firstName}`;
    if (mobileBtn) mobileBtn.textContent = `✈️ ${firstName}`;
    if (nameEl) nameEl.textContent = userObj.name;
    if (metaEl) {
      metaEl.textContent = `${userObj.field || "Verified Flyer"} • ${userObj.vibe || "Ready to Connect"} • ${userObj.gender || ""}`;
    }
  } else {
    if (desktopBtn) desktopBtn.textContent = "Continue";
    if (mobileBtn) mobileBtn.textContent = "Continue";
  }
}

function submitNextSeatSignup(e) {
  e.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const gender = document.getElementById("signupGender").value;
  const phone = document.getElementById("signupPhone").value.trim();
  const field = document.getElementById("signupField").value;
  const vibe = document.getElementById("signupVibe").value;
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById("signupConfirmPassword").value;
  const termsChecked = document.getElementById("signupTermsCheckbox").checked;

  if (password !== confirmPassword) {
    if (typeof showToast === "function") {
      showToast("⚠️ Password and Confirm Password do not match.");
    } else {
      alert("Password and Confirm Password do not match.");
    }
    return;
  }

  if (!termsChecked) {
    if (typeof showToast === "function") {
      showToast("⚠️ Please accept the Terms & Flyer Safety Policy.");
    }
    return;
  }

  const userProfile = { name, email, gender, phone, field, vibe };
  localStorage.setItem("nextseat_user", JSON.stringify(userProfile));
  updateNavUserState(userProfile);
  closeAuthOverlay();

  if (typeof showToast === "function") {
    showToast(`Welcome aboard, ${name}! Verified Flyer Pass created.`);
  }
}

function submitNextSeatLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const saved = JSON.parse(localStorage.getItem("nextseat_user") || "null");
  const userProfile = saved && saved.email === email
    ? saved
    : { name: email.split("@")[0], email, field: "Verified Flyer", vibe: "Casual Chat" };

  localStorage.setItem("nextseat_user", JSON.stringify(userProfile));
  updateNavUserState(userProfile);
  closeAuthOverlay();

  if (typeof showToast === "function") {
    showToast(`Signed in as ${userProfile.name}`);
  }
}

function logoutNextSeatUser() {
  localStorage.removeItem("nextseat_user");
  updateNavUserState(null);
  const drawer = document.getElementById("profileDrawer");
  if (drawer) drawer.classList.add("hidden");
  if (typeof showToast === "function") {
    showToast("Signed out of NextSeat.");
  }
}












/* =========================================================
   RADIAL LIQUID-WAVE PAGE TRANSITION FOR TERMS & CONDITIONS
========================================================= */
function openTermsWithLiquidWave(e, targetUrl) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();
  if (e && typeof e.stopPropagation === "function") e.stopPropagation();

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  if (e && typeof e.clientX === "number" && (e.clientX !== 0 || e.clientY !== 0)) {
    x = e.clientX;
    y = e.clientY;
  } else if (e && e.currentTarget) {
    const rect = e.currentTarget.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const wave = document.createElement("div");
  wave.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99999;
    pointer-events: none;
    background: ${
      isLight
        ? "radial-gradient(circle at center, rgba(240,248,255,0.98), rgba(224,242,254,0.96))"
        : "radial-gradient(circle at center, rgba(14,24,42,0.98), rgba(6,11,20,0.98))"
    };
    clip-path: circle(0px at ${x}px ${y}px);
  `;
  document.body.appendChild(wave);

  if (typeof wave.animate === "function") {
    const expand = wave.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.85 },
        { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)`, opacity: 1 }
      ],
      {
        duration: 400,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
    expand.onfinish = () => {
      window.location.href = targetUrl;
    };
  } else {
    window.location.href = targetUrl;
  }
}

// Automatically reopen Sign-Up modal when returning via "← Back to Sign Up"
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("openSignup") === "1") {
    setTimeout(() => {
      if (typeof openAuthOrProfile === "function") {
        openAuthOrProfile();
        if (typeof switchAuthTab === "function") switchAuthTab("signup");
      }
      // Clean URL parameter without reloading
      window.history.replaceState({}, document.title, window.location.pathname);
    }, 180);
  }
});











/* =========================================================
   UNIVERSAL RADIAL LIQUID CLOSING ANIMATION FOR ALL OVERLAYS
   (Continue, Subscription, Wallet, Services, Support, Profile)
========================================================= */
(function setupUniversalLiquidClosing() {
  // Store the opening button coordinates on each overlay so it collapses back to its origin
  const originalOpen = window.animateOverlayLikeSubscription;
  window.animateOverlayLikeSubscription = function (overlayEl, e) {
    if (!overlayEl) return;

    let x = window.innerWidth / 2;
    let y = 44;
    if (e && typeof e.clientX === "number" && (e.clientX !== 0 || e.clientY !== 0)) {
      x = e.clientX;
      y = e.clientY;
    } else if (e && e.target) {
      const btn = e.target.closest("button, a") || e.target;
      const rect = btn.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    overlayEl.dataset.originX = String(Math.round(x));
    overlayEl.dataset.originY = String(Math.round(y));

    if (typeof originalOpen === "function") {
      originalOpen(overlayEl, e);
    }
  };

  window.closeOverlayWithLiquidWave = function (overlayEl, clickEvent) {
    if (!overlayEl || overlayEl.classList.contains("hidden") || overlayEl.dataset.closing === "true") {
      return;
    }

    overlayEl.dataset.closing = "true";

    // Collapse toward the close button if clicked, or back to the original navbar button
    let x = Number(overlayEl.dataset.originX) || window.innerWidth / 2;
    let y = Number(overlayEl.dataset.originY) || 44;

    if (
      clickEvent &&
      typeof clickEvent.clientX === "number" &&
      (clickEvent.clientX !== 0 || clickEvent.clientY !== 0)
    ) {
      x = clickEvent.clientX;
      y = clickEvent.clientY;
    }

    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Cancel any frozen 'forwards' fill animations from opening
    if (typeof overlayEl.getAnimations === "function") {
      overlayEl.getAnimations().forEach((anim) => anim.cancel());
    }

    const innerCard = overlayEl.firstElementChild;
    if (innerCard && typeof innerCard.getAnimations === "function") {
      innerCard.getAnimations().forEach((anim) => anim.cancel());
    }

    // 1. Inner glass card spring scale-down
    if (innerCard && typeof innerCard.animate === "function") {
      innerCard.animate(
        [
          { transform: "translateY(0px) scale(1)", opacity: 1 },
          { transform: "translateY(14px) scale(0.92)", opacity: 0 }
        ],
        {
          duration: 280,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards"
        }
      );
    }

    // 2. Outer radial liquid clip-path collapse
    if (typeof overlayEl.animate === "function") {
      const collapseAnim = overlayEl.animate(
        [
          { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)`, opacity: 1 },
          { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0 }
        ],
        {
          duration: 360,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards"
        }
      );

      collapseAnim.onfinish = () => {
        overlayEl.classList.add("hidden");
        overlayEl.style.display = "none";
        overlayEl.style.clipPath = "";
        overlayEl.style.opacity = "";
        if (innerCard) {
          innerCard.style.transform = "";
          innerCard.style.opacity = "";
        }
        delete overlayEl.dataset.closing;
      };
    } else {
      overlayEl.classList.add("hidden");
      overlayEl.style.display = "none";
      delete overlayEl.dataset.closing;
    }
  };

  // Override closeAuthOverlay so Continue/Sign-Up close button also plays the animation
  window.closeAuthOverlay = function (e) {
    const authOverlay = document.getElementById("authOverlay");
    if (authOverlay) window.closeOverlayWithLiquidWave(authOverlay, e);
  };

  // Capture-phase click interceptor for ALL "✕ Close" buttons & dark backdrop clicks
  document.addEventListener("click", (e) => {
    // Case A: Clicked any Close button inside an overlay or profile drawer
    const closeBtn = e.target.closest(
      '.support-liquid-overlay button[onclick*="hidden"], ' +
      '.support-liquid-overlay button[onclick*="close"], ' +
      '.support-liquid-overlay .close-btn, ' +
      '#profileDrawer button[onclick*="hidden"]'
    );

    if (closeBtn) {
      const parentOverlay = closeBtn.closest(".support-liquid-overlay");
      if (parentOverlay) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.closeOverlayWithLiquidWave(parentOverlay, e);
        return;
      }

      const profileDrawer = closeBtn.closest("#profileDrawer");
      if (profileDrawer && typeof profileDrawer.animate === "function") {
        e.preventDefault();
        e.stopImmediatePropagation();
        const anim = profileDrawer.animate(
          [
            { transform: "translateY(0) scale(1)", opacity: 1 },
            { transform: "translateY(-10px) scale(0.94)", opacity: 0 }
          ],
          { duration: 240, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }
        );
        anim.onfinish = () => {
          profileDrawer.classList.add("hidden");
          profileDrawer.style.transform = "";
          profileDrawer.style.opacity = "";
        };
        return;
      }
    }

    // Case B: Clicked directly on the dark blurred backdrop outside the card
    if (e.target.classList && e.target.classList.contains("support-liquid-overlay")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.closeOverlayWithLiquidWave(e.target, e);
    }
  }, true);

  // Case C: Pressing Escape key closes whichever overlay is currently open with liquid collapse
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".support-liquid-overlay:not(.hidden)").forEach((ov) => {
        window.closeOverlayWithLiquidWave(ov, null);
      });
    }
  });
})();


















/* =========================================================
   DIRECTIONAL SPRING SLIDE ANIMATION FOR LOG IN <-> SIGN UP
========================================================= */
window.switchAuthTab = function (tab) {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const tabLoginBtn = document.getElementById("tabLoginBtn");
  const tabSignupBtn = document.getElementById("tabSignupBtn");

  if (!loginForm || !signupForm) return;

  const isToSignup = tab === "signup";
  const incomingForm = isToSignup ? signupForm : loginForm;
  const outgoingForm = isToSignup ? loginForm : signupForm;

  // Update Liquid Glass segmented pill highlight
  if (tabLoginBtn) tabLoginBtn.classList.toggle("active", !isToSignup);
  if (tabSignupBtn) tabSignupBtn.classList.toggle("active", isToSignup);

  // Skip animation if already on the requested tab
  if (!incomingForm.classList.contains("hidden")) return;

  // Cancel any in-flight tab animations
  if (typeof incomingForm.getAnimations === "function") {
    incomingForm.getAnimations().forEach((a) => a.cancel());
  }
  if (typeof outgoingForm.getAnimations === "function") {
    outgoingForm.getAnimations().forEach((a) => a.cancel());
  }

  // Slide direction: Sign Up enters from right (+28px), Log In enters from left (-28px)
  const enterOffset = isToSignup ? "28px" : "-28px";
  const exitOffset = isToSignup ? "-22px" : "22px";

  if (typeof outgoingForm.animate === "function") {
    const outAnim = outgoingForm.animate(
      [
        { opacity: 1, transform: "translateX(0px) scale(1)" },
        { opacity: 0, transform: `translateX(${exitOffset}) scale(0.98)` }
      ],
      {
        duration: 160,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        fill: "forwards"
      }
    );

    outAnim.onfinish = () => {
      outgoingForm.classList.add("hidden");
      outgoingForm.style.opacity = "";
      outgoingForm.style.transform = "";

      incomingForm.classList.remove("hidden");

      incomingForm.animate(
        [
          { opacity: 0, transform: `translateX(${enterOffset}) scale(0.98)` },
          { opacity: 1, transform: "translateX(0px) scale(1)" }
        ],
        {
          duration: 300,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards"
        }
      );
    };
  } else {
    outgoingForm.classList.add("hidden");
    incomingForm.classList.remove("hidden");
  }
};











/* =========================================================
   SMOOTH SCROLL-SPY SLIDING PILL FOR MAIN NAVIGATION BAR
========================================================= */
(function initSmoothNavScrollPill() {
  let activeLinkEl = null;
  let ticking = false;

  function ensureNavContainerAndPill() {
    const navBar = document.querySelector(".nav-right-pill-container");
    if (!navBar) return null;

    let pill = document.getElementById("navScrollSlidingPill");
    if (!pill) {
      pill = document.createElement("span");
      pill.id = "navScrollSlidingPill";
      pill.setAttribute("aria-hidden", "true");
      navBar.prepend(pill);
    }
    return { navBar, pill };
  }

  function movePillToLink(linkEl) {
    const ctx = ensureNavContainerAndPill();
    if (!ctx || !linkEl) return;

    const { navBar, pill } = ctx;
    if (window.innerWidth <= 768) {
      pill.style.opacity = "0";
      return;
    }

    const navRect = navBar.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();

    if (linkRect.width === 0) return;

    const offsetX = linkRect.left - navRect.left - 5;
    pill.style.opacity = "1";
    pill.style.width = `${linkRect.width}px`;
    pill.style.transform = `translate3d(${offsetX}px, 0, 0)`;

    navBar.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.classList.toggle("nav-pill-active", a === linkEl);
    });

    activeLinkEl = linkEl;
  }

  function detectActiveSectionOnScroll() {
    ticking = false;
    const navBar = document.querySelector(".nav-right-pill-container");
    if (!navBar) return;

    const sectionLinks = Array.from(navBar.querySelectorAll('a[href^="#"]'));
    if (!sectionLinks.length) return;

    // Map each navbar link (#home, #filter, #offers, #about) to its target section
    const targets = sectionLinks
      .map((link) => {
        const id = link.getAttribute("href").slice(1);
        const sectionEl = document.getElementById(id);
        return sectionEl ? { link, sectionEl } : null;
      })
      .filter(Boolean);

    if (!targets.length) return;

    const scrollY = window.scrollY;
    const viewportTrigger = scrollY + window.innerHeight * 0.32;

    // Default to Home at the top of the page
    let chosen = targets[0].link;

    if (scrollY < 140) {
      chosen = targets[0].link;
    } else if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 60) {
      // At bottom of page -> highlight final section (About)
      chosen = targets[targets.length - 1].link;
    } else {
      for (let i = 0; i < targets.length; i++) {
        const rect = targets[i].sectionEl.getBoundingClientRect();
        const topInDoc = rect.top + scrollY;
        if (viewportTrigger >= topInDoc) {
          chosen = targets[i].link;
        }
      }
    }

    if (chosen !== activeLinkEl) {
      movePillToLink(chosen);
    }
  }

  function onScrollOrResize() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(detectActiveSectionOnScroll);
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", () => {
    if (activeLinkEl) movePillToLink(activeLinkEl);
    onScrollOrResize();
  }, { passive: true });

  // Smooth scroll + instant pill glide when clicking Home, Filter, Offers, or About
  document.addEventListener("click", (e) => {
    const navLink = e.target.closest('.nav-right-pill-container a[href^="#"]');
    if (!navLink) return;

    const href = navLink.getAttribute("href");
    const targetEl = href && href.length > 1 ? document.getElementById(href.slice(1)) : null;

    movePillToLink(navLink);

    if (href === "#home") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  // Initialize once sections finish injecting into index.html
  const observer = new MutationObserver(() => {
    const homeLink = document.querySelector('.nav-right-pill-container a[href="#home"]');
    if (homeLink && !activeLinkEl) {
      movePillToLink(homeLink);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("load", detectActiveSectionOnScroll);
})();









/* =========================================================
   INSTANT-MOUNT WHITE SLIDING PILL ON HOME & SCROLL-SPY
========================================================= */
(function initBlackCapsuleSlidingPill() {
  let activeLink = null;
  let rafScheduled = false;

  function getOrCreatePill(navBar) {
    let pill = document.getElementById("navScrollSlidingPill");
    if (!pill) {
      pill = document.createElement("span");
      pill.id = "navScrollSlidingPill";
      pill.setAttribute("aria-hidden", "true");
      navBar.prepend(pill);
    }
    return pill;
  }

  function snapOrSlidePillTo(linkEl) {
    const navBar = document.querySelector(".nav-right-pill-container");
    if (!navBar || !linkEl) return;

    const pill = getOrCreatePill(navBar);

    if (window.innerWidth <= 768) {
      pill.style.opacity = "0";
      return;
    }

    const navRect = navBar.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    if (linkRect.width <= 0) return;

    const leftOffset = linkRect.left - navRect.left - 5;
    pill.style.opacity = "1";
    pill.style.width = `${linkRect.width}px`;
    pill.style.transform = `translate3d(${leftOffset}px, 0, 0)`;

    navBar.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.classList.toggle("nav-pill-active", a === linkEl);
    });

    activeLink = linkEl;
  }

  function updatePillOnScroll() {
    rafScheduled = false;
    const navBar = document.querySelector(".nav-right-pill-container");
    if (!navBar) return;

    const links = Array.from(navBar.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;

    const pairs = links
      .map((link) => {
        const targetId = link.getAttribute("href").slice(1);
        const sec = document.getElementById(targetId);
        return sec ? { link, sec } : null;
      })
      .filter(Boolean);

    if (!pairs.length) return;

    const scrollTop = window.scrollY;
    const triggerLine = scrollTop + window.innerHeight * 0.34;
    let targetLink = pairs[0].link; // Default to Home

    if (scrollTop < 120) {
      targetLink = pairs[0].link;
    } else if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 60) {
      targetLink = pairs[pairs.length - 1].link;
    } else {
      for (let i = 0; i < pairs.length; i++) {
        const topPos = pairs[i].sec.getBoundingClientRect().top + scrollTop;
        if (triggerLine >= topPos) {
          targetLink = pairs[i].link;
        }
      }
    }

    snapOrSlidePillTo(targetLink);
  }

  function scheduleScrollCheck() {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(updatePillOnScroll);
    }
  }

  window.addEventListener("scroll", scheduleScrollCheck, { passive: true });
  window.addEventListener("resize", scheduleScrollCheck, { passive: true });

  // Poll briefly during initial section injection so Home gets the white pill immediately
  let bootAttempts = 0;
  const bootTimer = setInterval(() => {
    const homeLink = document.querySelector('.nav-right-pill-container a[href="#home"]');
    if (homeLink) {
      snapOrSlidePillTo(homeLink);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => updatePillOnScroll());
      }
      clearInterval(bootTimer);
    }
    bootAttempts++;
    if (bootAttempts > 40) clearInterval(bootTimer);
  }, 60);
})();









/* =========================================================
   BOLD WHITE PILL-SHAPED SCROLL HIGHLIGHT CONTROLLER
========================================================= */
(function initBoldWhiteNavbarPill() {
  let currentActiveLink = null;
  let scrollTicking = false;

  function ensureBoldPill(navBar) {
    // Clean up older pill element if present so only one crisp pill renders
    const legacyPill = document.getElementById("navScrollSlidingPill");
    if (legacyPill) legacyPill.remove();

    let pill = document.getElementById("navBoldWhitePill");
    if (!pill) {
      pill = document.createElement("span");
      pill.id = "navBoldWhitePill";
      pill.setAttribute("aria-hidden", "true");
      navBar.prepend(pill);
    }
    return pill;
  }

  function glideBoldPillTo(linkEl) {
    const navBar = document.querySelector(".nav-right-pill-container");
    if (!navBar || !linkEl) return;

    const pill = ensureBoldPill(navBar);

    if (window.innerWidth <= 768) {
      pill.style.opacity = "0";
      return;
    }

    const navRect = navBar.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    if (linkRect.width <= 0 || linkRect.height <= 0) return;

    const x = linkRect.left - navRect.left;

    // Subtle liquid pill stretch effect when moving to a different section
    const isChanging = currentActiveLink && currentActiveLink !== linkEl;

    pill.style.opacity = "1";
    pill.style.width = `${linkRect.width}px`;
    pill.style.height = `${linkRect.height}px`;
    pill.style.transform = isChanging
      ? `translate3d(${x}px, -50%, 0) scaleX(1.08) scaleY(0.94)`
      : `translate3d(${x}px, -50%, 0) scaleX(1) scaleY(1)`;

    if (isChanging) {
      clearTimeout(pill._settleTimer);
      pill._settleTimer = setTimeout(() => {
        pill.style.transform = `translate3d(${x}px, -50%, 0) scaleX(1) scaleY(1)`;
      }, 170);
    }

    navBar.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.classList.toggle("nav-pill-active", a === linkEl);
    });

    currentActiveLink = linkEl;
  }

  function syncPillWithScrollPosition() {
    scrollTicking = false;
    const navBar = document.querySelector(".nav-right-pill-container");
    if (!navBar) return;

    const sectionLinks = Array.from(navBar.querySelectorAll('a[href^="#"]'));
    if (!sectionLinks.length) return;

    const mapped = sectionLinks
      .map((link) => {
        const id = link.getAttribute("href").slice(1);
        const el = document.getElementById(id);
        return el ? { link, el } : null;
      })
      .filter(Boolean);

    if (!mapped.length) return;

    const y = window.scrollY;
    const trigger = y + window.innerHeight * 0.34;
    let target = mapped[0].link; // Default to Home

    if (y < 120) {
      target = mapped[0].link;
    } else if (window.innerHeight + y >= document.documentElement.scrollHeight - 60) {
      target = mapped[mapped.length - 1].link;
    } else {
      for (let i = 0; i < mapped.length; i++) {
        const secTop = mapped[i].el.getBoundingClientRect().top + y;
        if (trigger >= secTop) {
          target = mapped[i].link;
        }
      }
    }

    glideBoldPillTo(target);
  }

  function onViewportChange() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(syncPillWithScrollPosition);
    }
  }

  window.addEventListener("scroll", onViewportChange, { passive: true });
  window.addEventListener("resize", () => {
    if (currentActiveLink) glideBoldPillTo(currentActiveLink);
    onViewportChange();
  }, { passive: true });

  // Instant pill glide on click
  document.addEventListener("click", (e) => {
    const link = e.target.closest('.nav-right-pill-container a[href^="#"]');
    if (link) glideBoldPillTo(link);
  });

  // Boot immediately once navbar & fonts load
  let attempts = 0;
  const initInterval = setInterval(() => {
    const homeBtn = document.querySelector('.nav-right-pill-container a[href="#home"]');
    if (homeBtn) {
      glideBoldPillTo(homeBtn);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => syncPillWithScrollPosition());
      }
      clearInterval(initInterval);
    }
    attempts++;
    if (attempts > 50) clearInterval(initInterval);
  }, 50);
})();











/* =========================================================
   BULLETPROOF SUBSCRIPTION MODAL OPENER + LIQUID WAVE
========================================================= */
window.openSubscriptionOverlay = function (e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();

  // Close mobile "More" sheet if open
  const moreSheet = document.getElementById("mobileMoreSheet");
  if (moreSheet) moreSheet.classList.add("hidden");

  const subOverlay =
    document.getElementById("subscriptionOverlay") ||
    (typeof findSubscriptionModal === "function" ? findSubscriptionModal() : null);

  if (!subOverlay) {
    const offersSec = document.getElementById("offers");
    if (offersSec) offersSec.scrollIntoView({ behavior: "smooth" });
    return;
  }

  // Cancel any leftover closing animations
  if (typeof subOverlay.getAnimations === "function") {
    subOverlay.getAnimations().forEach((a) => a.cancel());
  }

  // Reveal overlay cleanly
  subOverlay.classList.remove("hidden");
  subOverlay.style.display = "flex";
  subOverlay.style.opacity = "1";
  subOverlay.style.pointerEvents = "auto";
  delete subOverlay.dataset.closing;

  // Calculate origin coordinates from click or Subscription button
  let x = window.innerWidth - 260;
  let y = 44;
  if (e && typeof e.clientX === "number" && (e.clientX !== 0 || e.clientY !== 0)) {
    x = e.clientX;
    y = e.clientY;
  } else {
    const btn = document.getElementById("subscriptionNavBtn") || document.getElementById("mobileSubMoreBtn");
    if (btn) {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
    }
  }

  subOverlay.dataset.originX = String(Math.round(x));
  subOverlay.dataset.originY = String(Math.round(y));

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Radial liquid-wave expand animation
  if (typeof subOverlay.animate === "function") {
    subOverlay.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.75 },
        { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)`, opacity: 1 }
      ],
      {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
  }

  const card = subOverlay.firstElementChild;
  if (card && typeof card.animate === "function") {
    card.animate(
      [
        { transform: "translateY(16px) scale(0.94)", opacity: 0 },
        { transform: "translateY(0px) scale(1)", opacity: 1 }
      ],
      {
        duration: 380,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );
  }
};

// Ensure capture-phase click listener always invokes the new window.openSubscriptionOverlay
document.addEventListener("click", (e) => {
  const subTrigger = e.target.closest(
    '#subscriptionNavBtn, #mobileSubMoreBtn, button[onclick*="openSubscriptionOverlay"]'
  );
  if (subTrigger) {
    e.preventDefault();
    e.stopImmediatePropagation();
    window.openSubscriptionOverlay(e);
  }
}, true);