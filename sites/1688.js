(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});
  NS.sites = NS.sites || [];

  NS.sites.push({
    id: "1688",
    logPrefix: "[CNYUSD][1688]",
    matchesHost: (host) => /(^|\.)1688\.com$/i.test(host),
    priceSelectors: [
      ".price",
      ".offer-price",
      "[class*='price']",
      "[class*='Price']",
      "[data-price]"
    ],
    containerSelectors: [
      "[class*='offer']",
      "[class*='item']",
      "[class*='card']",
      "[class*='product']"
    ]
  });
})();
