(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});

  const DEFAULT_SETTINGS = {
    targetCurrency: "USD",
    exchangeRate: 0.14,
    displayMode: "always" // always | hover
  };

  function getSettings() {
    return new Promise((resolve) => {
      try {
        chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
          const merged = {
            ...DEFAULT_SETTINGS,
            ...stored
          };

          // Defensive normalization.
          const rate = Number(merged.exchangeRate);
          merged.exchangeRate = Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_SETTINGS.exchangeRate;
          merged.displayMode = merged.displayMode === "hover" ? "hover" : "always";
          merged.targetCurrency = merged.targetCurrency || "USD";

          resolve(merged);
        });
      } catch (error) {
        console.warn("[CNYUSD][storage] Falling back to defaults:", error);
        resolve({ ...DEFAULT_SETTINGS });
      }
    });
  }

  function setSettings(nextSettings) {
    return new Promise((resolve, reject) => {
      try {
        chrome.storage.sync.set(nextSettings, () => {
          const err = chrome.runtime.lastError;
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  function onSettingsChanged(callback) {
    if (!chrome?.storage?.onChanged || typeof callback !== "function") {
      return;
    }

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "sync") {
        return;
      }
      callback(changes);
    });
  }

  NS.storage = {
    DEFAULT_SETTINGS,
    getSettings,
    setSettings,
    onSettingsChanged
  };
})();
