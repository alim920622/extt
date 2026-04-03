(() => {
  const NS = window.CNYUSD || {};
  const { storage, currency, dom } = NS;
  const sites = NS.sites || [];

  if (!storage || !currency || !dom) {
    console.warn("[CNYUSD] Required modules are missing.");
    return;
  }

  const host = location.hostname;
  const site = sites.find((entry) => {
    try {
      return entry.matchesHost(host);
    } catch {
      return false;
    }
  });

  if (!site) {
    return;
  }

  const log = (...args) => console.debug(site.logPrefix || "[CNYUSD]", ...args);

  let settings = null;
  let observer = null;

  function collectDirectCandidates(root) {
    const scope = root instanceof Element || root instanceof Document ? root : document;
    const found = [];

    for (const selector of site.priceSelectors || []) {
      try {
        scope.querySelectorAll(selector).forEach((el) => found.push(el));
      } catch (error) {
        log("Invalid selector skipped:", selector, error);
      }
    }

    return found;
  }

  function collectFallbackCandidates(root) {
    const scope = root instanceof Element || root instanceof Document ? root : document;
    const found = [];

    for (const containerSelector of site.containerSelectors || []) {
      let containers = [];
      try {
        containers = Array.from(scope.querySelectorAll(containerSelector));
      } catch (error) {
        log("Invalid container selector skipped:", containerSelector, error);
      }

      containers.slice(0, 250).forEach((container) => {
        const inside = container.querySelectorAll(
          "[class*='price'], [class*='Price'], [data-price], [aria-label*='¥'], [aria-label*='￥']"
        );
        inside.forEach((el) => found.push(el));
      });
    }

    return found;
  }

  function processPriceElement(priceEl) {
    try {
      if (!(priceEl instanceof Element)) {
        return;
      }

      if (dom.isProcessed(priceEl)) {
        return;
      }

      if (!dom.isLikelyPriceElement(priceEl)) {
        dom.markProcessed(priceEl);
        return;
      }

      const rawText = (priceEl.textContent || "").trim();
      const priceInfo = currency.extractCnyPriceInfo(rawText);

      if (!priceInfo) {
        dom.markProcessed(priceEl);
        return;
      }

      const converted = currency.formatConvertedPrice(priceInfo, settings.exchangeRate, settings.targetCurrency);
      dom.insertConvertedLabel(priceEl, converted, settings.displayMode);
      dom.markProcessed(priceEl);
    } catch (error) {
      log("Failed to process price element:", error);
    }
  }

  function processRoots(roots) {
    const uniqueCandidates = new Set();
    const toScan = roots.length ? roots : [document];

    toScan.forEach((root) => {
      collectDirectCandidates(root).forEach((el) => uniqueCandidates.add(el));
      collectFallbackCandidates(root).forEach((el) => uniqueCandidates.add(el));
    });

    uniqueCandidates.forEach(processPriceElement);
  }

  function startObserver() {
    const batched = dom.createBatchedProcessor((nodes) => processRoots(nodes));

    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof Element) {
              batched(node);
            }
          });
        }
        if (mutation.type === "characterData" && mutation.target?.parentElement) {
          batched(mutation.target.parentElement);
        }
      }
    });

    observer.observe(document.documentElement || document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    // Re-run on URL changes common in SPA-style routing.
    let lastHref = location.href;
    window.setInterval(() => {
      if (location.href !== lastHref) {
        lastHref = location.href;
        log("Route changed, rescanning.");
        processRoots([document]);
      }
    }, 1000);
  }

  function handleSettingsChange(changes) {
    let shouldRefresh = false;

    if (changes.exchangeRate || changes.targetCurrency || changes.displayMode) {
      shouldRefresh = true;
    }

    if (changes.displayMode) {
      const nextMode = changes.displayMode.newValue === "hover" ? "hover" : "always";
      dom.updateDisplayMode(nextMode);
    }

    if (shouldRefresh) {
      storage.getSettings().then((next) => {
        settings = next;
        document.querySelectorAll("[data-cnyusd-processed='1']").forEach((el) => {
          el.removeAttribute("data-cnyusd-processed");
        });
        processRoots([document]);
      });
    }
  }

  async function init() {
    settings = await storage.getSettings();
    log("Initialized with settings", settings);

    processRoots([document]);
    startObserver();
    storage.onSettingsChanged(handleSettingsChange);
  }

  init().catch((error) => {
    log("Initialization error:", error);
  });
})();
