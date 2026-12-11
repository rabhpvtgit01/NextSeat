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