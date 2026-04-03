(() => {
  const NS = window.CNYUSD || {};
  const storage = NS.storage;

  const form = document.getElementById("settingsForm");
  const targetCurrencyEl = document.getElementById("targetCurrency");
  const exchangeRateEl = document.getElementById("exchangeRate");
  const rateErrorEl = document.getElementById("rateError");
  const statusEl = document.getElementById("status");

  function showStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.style.color = isError ? "#b91c1c" : "#047857";
  }

  function validateRate(rawValue) {
    const normalized = String(rawValue).trim();
    const num = Number(normalized);

    if (!normalized) {
      return { valid: false, message: "Exchange rate is required." };
    }

    if (!Number.isFinite(num)) {
      return { valid: false, message: "Exchange rate must be a valid number." };
    }

    if (num <= 0) {
      return { valid: false, message: "Exchange rate must be greater than zero." };
    }

    return { valid: true, value: num };
  }

  async function loadSettings() {
    const settings = await storage.getSettings();

    targetCurrencyEl.value = settings.targetCurrency || "USD";
    exchangeRateEl.value = String(settings.exchangeRate ?? 0.14);

    const modeInput = form.querySelector(`input[name='displayMode'][value='${settings.displayMode}']`);
    if (modeInput) {
      modeInput.checked = true;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    rateErrorEl.textContent = "";
    showStatus("");

    const validation = validateRate(exchangeRateEl.value);
    if (!validation.valid) {
      rateErrorEl.textContent = validation.message;
      showStatus("Failed to save settings.", true);
      return;
    }

    const displayMode = form.querySelector("input[name='displayMode']:checked")?.value || "always";

    try {
      await storage.setSettings({
        targetCurrency: targetCurrencyEl.value,
        exchangeRate: validation.value,
        displayMode
      });
      showStatus("Settings saved successfully.");
    } catch (error) {
      console.warn("[CNYUSD][options] Save failed:", error);
      showStatus("Failed to save settings due to a storage error.", true);
    }
  });

  loadSettings().catch((error) => {
    console.warn("[CNYUSD][options] Failed to load settings:", error);
    showStatus("Could not load saved settings.", true);
  });
})();
