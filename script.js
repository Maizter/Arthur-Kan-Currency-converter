// Hard-coded conversion rates relative to ILS (Israeli New Shekel)
// 1 unit of currency = X ILS
// Update these values whenever you want more accurate rates.
const ratesToILS = {
  USD: 3.6, // 1 USD ≈ 3.60 ILS (example)
  EUR: 3.9, // 1 EUR ≈ 3.90 ILS (example)
  ILS: 1.0, // 1 ILS = 1 ILS
};

const amountInput = document.getElementById("amount");
const fromCurrencySelect = document.getElementById("fromCurrency");
const currencySymbolSpan = document.getElementById("currency-symbol");

const usdValueSpan = document.getElementById("usdValue");
const eurValueSpan = document.getElementById("eurValue");
const ilsValueSpan = document.getElementById("ilsValue");

const errorMessage = document.getElementById("error");
const form = document.getElementById("converter-form");
const themeToggleBtn = document.getElementById("themeToggle");
const themeIcon = document.querySelector(".theme-icon");

// Map currency to symbol for the leading icon
const currencySymbols = {
  USD: "$",
  EUR: "€",
  ILS: "₪",
};

// ========== THEME TOGGLE ==========

function setTheme(theme) {
  const body = document.body;
  if (theme === "light") {
    body.classList.remove("theme-dark");
    body.classList.add("theme-light");
    themeIcon.textContent = "☀️";
  } else {
    body.classList.remove("theme-light");
    body.classList.add("theme-dark");
    themeIcon.textContent = "🌙";
  }
  // remember theme (optional, but nice UX)
  localStorage.setItem("converter-theme", theme);
}

function initTheme() {
  const saved = localStorage.getItem("converter-theme");
  if (saved === "light" || saved === "dark") {
    setTheme(saved);
  } else {
    // default dark
    setTheme("dark");
  }
}

themeToggleBtn.addEventListener("click", () => {
  const isLight = document.body.classList.contains("theme-light");
  setTheme(isLight ? "dark" : "light");
});

// ========== CONVERSION LOGIC ==========

// Live symbol update when select changes
fromCurrencySelect.addEventListener("change", () => {
  const selected = fromCurrencySelect.value;
  currencySymbolSpan.textContent = currencySymbols[selected] || "";
  // Live recalc when currency changes
  updateConversion(true);
});

// Live conversion on typing
amountInput.addEventListener("input", () => {
  updateConversion(true);
});

// Form submit (button click) - stricter validation
form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateConversion(false);
});

// Shared conversion handler
function updateConversion(isAuto = false) {
  const rawAmount = amountInput.value.trim();
  const fromCurrency = fromCurrencySelect.value;

  // Clear previous error in auto mode
  if (isAuto) {
    errorMessage.textContent = "";
  }

  if (!rawAmount) {
    // If user cleared the input: reset values silently
    resetResults();
    if (!isAuto) {
      showError("Please enter an amount.");
    }
    return;
  }

  const amount = Number(rawAmount);

  if (Number.isNaN(amount) || amount <= 0) {
    resetResults();
    if (!isAuto) {
      showError("Please enter a valid positive number.");
    }
    return;
  }

  convertAndDisplay(amount, fromCurrency);
}

function showError(message) {
  errorMessage.textContent = message;
}

function resetResults() {
  usdValueSpan.textContent = "0.00";
  eurValueSpan.textContent = "0.00";
  ilsValueSpan.textContent = "0.00";
}

function convertAndDisplay(amount, fromCurrency) {
  errorMessage.textContent = "";

  const rateFrom = ratesToILS[fromCurrency];

  if (!rateFrom) {
    showError("Unknown currency selected.");
    resetResults();
    return;
  }

  // Convert the input amount to ILS
  const amountInILS = amount * rateFrom;

  // Now convert from ILS to each target currency
  const usd = amountInILS / ratesToILS.USD;
  const eur = amountInILS / ratesToILS.EUR;
  const ils = amountInILS / ratesToILS.ILS;

  usdValueSpan.textContent = formatNumber(usd);
  eurValueSpan.textContent = formatNumber(eur);
  ilsValueSpan.textContent = formatNumber(ils);
}

// Format number nicely (2 decimal places, trailing zeros)
function formatNumber(value) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Initial setup
document.addEventListener("DOMContentLoaded", () => {
  const initial = fromCurrencySelect.value;
  currencySymbolSpan.textContent = currencySymbols[initial] || "$";
  initTheme();
  resetResults();
});
