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

  // Initialize EMI display values
  calculateEMI();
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

function liquidClose(overlayId, btnId) {
  const overlay = document.getElementById(overlayId);
  const btn = document.getElementById(btnId);
  if (!overlay || isOverlayAnimating) return;

  if (!btn) {
    overlay.classList.add("hidden");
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
  };
}

/* 1. Help & Support Overlay */
function openSupportOverlay() {
  liquidOpen("supportOverlay", "supportNavBtn");
}
function closeSupportOverlay() {
  liquidClose("supportOverlay", "supportNavBtn");
}

/* 2. Continue (Log In / Sign Up) Overlay */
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

/* 3. Subscription Plans Overlay & EMI Calculator (+1% per 3 months) */
function openSubscriptionOverlay() {
  calculateEMI();
  liquidOpen("subscriptionOverlay", "subscriptionNavBtn");
}
function closeSubscriptionOverlay() {
  liquidClose("subscriptionOverlay", "subscriptionNavBtn");
}

function calculateEMI() {
  const tenureEl = document.getElementById("emiTenureSelect");
  const monthlyEl = document.getElementById("emiMonthlyDisplay");
  const breakdownEl = document.getElementById("emiBreakdownText");
  if (!tenureEl || !monthlyEl || !breakdownEl) return;

  const months = parseInt(tenureEl.value, 10);
  const interestRate = months / 3; // 3m = 1%, 6m = 2%, 9m = 3%, 12m = 4%
  const baseAmount = 5000;
  const interestAmount = Math.round((baseAmount * interestRate) / 100);
  const totalAmount = baseAmount + interestAmount;
  const monthlyInstallment = Math.round(totalAmount / months);

  monthlyEl.innerHTML = `₹${monthlyInstallment.toLocaleString("en-IN")} <span>/ mo</span>`;
  breakdownEl.textContent = `Base ₹5,000 + ${interestRate}% interest (₹${interestAmount}) = ₹${totalAmount.toLocaleString("en-IN")} total`;
}

function selectSubscription(planName) {
  closeSubscriptionOverlay();
  showToast(`Activated ${planName}! Proceeding to checkout...`);
}

function selectCardSubscription() {
  const bank = document.getElementById("partnerBankSelect").value;
  closeSubscriptionOverlay();
  showToast(`₹4,000 Yearly Plan selected with ${bank}!`);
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