(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});
  NS.sites = NS.sites || [];

  NS.sites.push({
    id: "taobao",
    logPrefix: "[CNYUSD][taobao]",
    matchesHost: (host) => /(^|\.)taobao\.com$/i.test(host),
    priceSelectors: [
      ".price",
      "[class*='Price--priceInt']",
      "[class*='price']",
      "[data-price]",
      ".tb-property-cont strong"
    ],
    containerSelectors: [
      "[class*='item']",
      "[class*='card']",
      "[class*='Product']",
      "[data-spm-anchor-id]"
    ]
  });
})();
