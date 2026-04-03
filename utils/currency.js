(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});

  const CURRENCY_FORMATTERS = {
    USD: new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  };

  // Handles symbols and common CNY text formats.
  const CNY_NUMBER_PART = "\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|\\d+(?:\\.\\d+)?";
  const RANGE_SEPARATOR = "(?:-|–|—|~|至|到)";

  const RANGE_REGEX = new RegExp(
    `(?:CN\\s*¥|CN¥|CNY|RMB|¥|￥|人民币|(?:${CNY_NUMBER_PART})\\s*元?)?\\s*` +
      `(${CNY_NUMBER_PART})\\s*` +
      `${RANGE_SEPARATOR}\\s*` +
      `(?:CN\\s*¥|CN¥|CNY|RMB|¥|￥|人民币)?\\s*(${CNY_NUMBER_PART})\\s*(?:元)?`,
    "i"
  );

  const SINGLE_REGEX = new RegExp(
    `(?:CN\\s*¥|CN¥|CNY|RMB|¥|￥|人民币)\\s*(${CNY_NUMBER_PART})|` +
      `(${CNY_NUMBER_PART})\\s*元`,
    "i"
  );

  function parseNumber(numText) {
    if (!numText) {
      return null;
    }
    const normalized = String(numText).replace(/,/g, "").trim();
    const num = Number(normalized);
    return Number.isFinite(num) ? num : null;
  }

  function extractCnyPriceInfo(rawText) {
    if (!rawText || typeof rawText !== "string") {
      return null;
    }

    const text = rawText.replace(/\s+/g, " ").trim();
    if (!text) {
      return null;
    }

    if (/%/.test(text) || /\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(text)) {
      return null;
    }

    const rangeMatch = text.match(RANGE_REGEX);
    if (rangeMatch) {
      const low = parseNumber(rangeMatch[1]);
      const high = parseNumber(rangeMatch[2]);
      if (low !== null && high !== null) {
        return {
          kind: "range",
          cnyValues: [Math.min(low, high), Math.max(low, high)]
        };
      }
    }

    const singleMatch = text.match(SINGLE_REGEX);
    if (singleMatch) {
      const value = parseNumber(singleMatch[1] || singleMatch[2]);
      if (value !== null) {
        return {
          kind: "single",
          cnyValues: [value]
        };
      }
    }

    return null;
  }

  function formatConvertedPrice(priceInfo, exchangeRate, targetCurrency) {
    const formatter = CURRENCY_FORMATTERS[targetCurrency] || CURRENCY_FORMATTERS.USD;
    const converted = priceInfo.cnyValues.map((value) => formatter.format(value * exchangeRate));

    if (priceInfo.kind === "range" && converted.length === 2) {
      return `≈ ${converted[0]} - ${converted[1]}`;
    }
    return `≈ ${converted[0]}`;
  }

  NS.currency = {
    extractCnyPriceInfo,
    formatConvertedPrice
  };
})();
