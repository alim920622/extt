(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});
  NS.sites = NS.sites || [];

  NS.sites.push({
    id: "pinduoduo",
    logPrefix: "[CNYUSD][pinduoduo]",
    matchesHost: (host) => /(^|\.)pinduoduo\.com$/i.test(host),
    priceSelectors: [
      "[class*='price']",
      "[class*='Price']",
      "[data-test*='price']",
      "[data-price]"
    ],
    containerSelectors: [
      "[class*='goods']",
      "[class*='item']",
      "[class*='card']",
      "[class*='product']"
    ]
  });
})();
