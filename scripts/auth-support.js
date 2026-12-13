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