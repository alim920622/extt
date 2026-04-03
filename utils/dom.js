(() => {
  const NS = (window.CNYUSD = window.CNYUSD || {});

  const PROCESSED_ATTR = "data-cnyusd-processed";
  const CONVERTED_CLASS = "cnyusd-converted-price";

  function isElementVisible(el) {
    if (!(el instanceof Element)) {
      return false;
    }

    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") {
      return false;
    }
    return true;
  }

  function isLikelyPriceElement(el) {
    if (!(el instanceof Element) || !isElementVisible(el)) {
      return false;
    }

    if (el.closest(`.${CONVERTED_CLASS}`)) {
      return false;
    }

    const text = (el.textContent || "").trim();
    if (!text || text.length > 80) {
      return false;
    }

    // Must include explicit CNY marker or Chinese yuan suffix.
    const hasCurrencyMarker = /(¥|￥|CN\s*¥|CN¥|CNY|RMB|人民币|元)/i.test(text);
    if (!hasCurrencyMarker) {
      return false;
    }

    // Common non-price patterns.
    if (/%|月销|已售|人付款|评价|评论|件|库存|优惠券|coupon|off|折/i.test(text)) {
      return false;
    }

    return true;
  }

  function markProcessed(el) {
    if (el instanceof Element) {
      el.setAttribute(PROCESSED_ATTR, "1");
    }
  }

  function isProcessed(el) {
    return el instanceof Element && el.getAttribute(PROCESSED_ATTR) === "1";
  }

  function ensureWrapperForInjectedLabel(priceEl) {
    const wrapper = document.createElement("span");
    wrapper.className = "cnyusd-price-wrapper";
    wrapper.style.display = "inline-flex";
    wrapper.style.flexDirection = "column";
    wrapper.style.alignItems = "flex-start";
    wrapper.style.lineHeight = "1.2";

    const parent = priceEl.parentElement;
    if (!parent) {
      return null;
    }

    parent.insertBefore(wrapper, priceEl);
    wrapper.appendChild(priceEl);
    return wrapper;
  }

  function insertConvertedLabel(priceEl, convertedText, displayMode) {
    if (!(priceEl instanceof Element)) {
      return;
    }

    const existing = priceEl.parentElement?.querySelector(`:scope > .${CONVERTED_CLASS}`);
    if (existing) {
      existing.textContent = convertedText;
      existing.classList.toggle("is-hover-mode", displayMode === "hover");
      return;
    }

    const label = document.createElement("span");
    label.className = `${CONVERTED_CLASS} ${displayMode === "hover" ? "is-hover-mode" : ""}`.trim();
    label.textContent = convertedText;
    label.setAttribute("data-cnyusd-generated", "1");

    const directParent = priceEl.parentElement;
    if (!directParent) {
      return;
    }

    const canStackInsideParent = !/(flex|grid)/.test(getComputedStyle(directParent).display);

    if (canStackInsideParent) {
      priceEl.insertAdjacentElement("afterend", label);
      return;
    }

    const wrapper = ensureWrapperForInjectedLabel(priceEl);
    if (!wrapper) {
      return;
    }
    wrapper.appendChild(label);
  }

  function updateDisplayMode(mode) {
    const labels = document.querySelectorAll(`.${CONVERTED_CLASS}`);
    labels.forEach((label) => {
      label.classList.toggle("is-hover-mode", mode === "hover");
    });
  }

  function createBatchedProcessor(callback, wait = 180) {
    let timer = null;
    const queue = new Set();

    return (node) => {
      if (node) {
        queue.add(node);
      }

      if (timer) {
        return;
      }

      timer = window.setTimeout(() => {
        timer = null;
        const pending = Array.from(queue);
        queue.clear();
        callback(pending);
      }, wait);
    };
  }

  NS.dom = {
    CONVERTED_CLASS,
    isLikelyPriceElement,
    isProcessed,
    markProcessed,
    insertConvertedLabel,
    updateDisplayMode,
    createBatchedProcessor
  };
})();
