(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});
  NS.sites = NS.sites || [];

  NS.sites.push({
    id: "shein",
    logPrefix: "[CNYUSD][shein]",
    matchesHost: (host) => /(^|\.)shein\.com$/i.test(host),
    priceSelectors: [
      "[class*='price']",
      "[class*='Price']",
      "[class*='from-price']",
      "[class*='sale-price']",
      "[data-price]"
    ],
    containerSelectors: [
      "[class*='product']",
      "[class*='item']",
      "[class*='goods']",
      "[class*='S-product-item']"
    ]
  });
})();
