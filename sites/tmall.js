(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});
  NS.sites = NS.sites || [];

  NS.sites.push({
    id: "tmall",
    logPrefix: "[CNYUSD][tmall]",
    matchesHost: (host) => /(^|\.)tmall\.com$/i.test(host),
    priceSelectors: [
      ".tm-price",
      "[class*='Price--priceText']",
      "[class*='price']",
      "[data-price]",
      ".tb-metatit"
    ],
    containerSelectors: [
      "[class*='product']",
      "[class*='item']",
      "[class*='card']",
      "[class*='mainPic']"
    ]
  });
})();
