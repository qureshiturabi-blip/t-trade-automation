(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const SEED = {
    cash: 100000,
    realized: 0,
    positions: [],
    history: [],
    dailyLimit: 2000,
    lang: "en",
    locked: false,
    manualLocked: false
  };

  const symbols = [
    "RELIANCE", "TCS", "INFY", "HDFCBANK",
    "ICICIBANK", "NIFTY50", "BANKNIFTY", "SENSEX"
  ];

  const state = load();

  let prices = {
    RELIANCE: 1460,
    TCS: 3280,
    INFY: 1580,
    HDFCBANK: 1720,
    ICICIBANK: 1240,
    NIFTY50: 26100,
    BANKNIFTY: 59800,
    SENSEX: 85400
  };

  const labels = {
    en: {
      subtitle: "Intraday (MIS) & Delivery (CNC) · Paper Trading",
      availableMargin: "Available margin",
      realized: "Realized P&L",
      unrealized: "Unrealized P&L",
      riskUsed: "Daily risk used",
      watchlist: "Watchlist",
      fastOrder: "Fast order",
      symbol: "Symbol",
      side: "Side",
      product: "Product",
      quantity: "Quantity",
      orderType: "Order type",
      limitPrice: "Limit price",
      slMode: "Stop-loss mode",
      slValue: "Stop-loss value",
      target1Mode: "Target 1 mode",
      target1Value: "Target 1 value",
      target2Mode: "Target 2 mode",
      target2Value: "Target 2 value",
      target3Mode: "Target 3 mode",
      target3Value: "Target 3 value",
      preview: "Preview risk",
      paperOrder: "Place paper order",
      dailyLimit: "Daily loss limit",
      maxLoss: "Maximum daily loss (₹)",
      saveLimit: "Save limit",
      riskNote: "New paper orders are blocked when realized losses reach this limit. This is not a broker-side risk control.",
      positions: "Open positions",
      export: "Export CSV",
      history: "Order history",
      broker: "Broker connection",
      brokerText: "Navia F&O live integration is a placeholder only. Connect it through a secure backend after obtaining official API access and documentation.",
      requestLive: "Request LIVE mode",
      brokerWarning: "Live trading is disabled in this build. Never place API keys, passwords, TOTP seeds, or client secrets in browser code.",
      confirmTitle: "Live trading confirmation",
      confirmText: "This demo has no live broker adapter. No order will be sent.",
      cancel: "Cancel",
      understand: "I understand"
    },

    hi: {
      subtitle: "इंट्राडे (MIS) और डिलीवरी (CNC) · पेपर ट्रेडिंग",
      availableMargin: "उपलब्ध मार्जिन",
      realized: "बुक किया गया P&L",
      unrealized: "अनबुक P&L",
      riskUsed: "आज उपयोग हुआ जोखिम",
      watchlist: "वॉचलिस्ट",
      fastOrder: "त्वरित ऑर्डर",
      symbol: "शेयर / इंडेक्स",
      side: "खरीद / बिक्री",
      product: "प्रोडक्ट",
      quantity: "मात्रा",
      orderType: "ऑर्डर प्रकार",
      limitPrice: "लिमिट कीमत",
      slMode: "स्टॉप-लॉस मोड",
      slValue: "स्टॉप-लॉस वैल्यू",
      target1Mode: "टार्गेट 1 मोड",
      target1Value: "टार्गेट 1 वैल्यू",
      target2Mode: "टार्गेट 2 मोड",
      target2Value: "टार्गेट 2 वैल्यू",
      target3Mode: "टार्गेट 3 मोड",
      target3Value: "टार्गेट 3 वैल्यू",
      preview: "जोखिम देखें",
      paperOrder: "पेपर ऑर्डर लगाएँ",
      dailyLimit: "दैनिक नुकसान सीमा",
      maxLoss: "अधिकतम दैनिक नुकसान (₹)",
      saveLimit: "सीमा सेव करें",
      riskNote: "बुक किया गया नुकसान सीमा तक पहुँचने पर नए पेपर ऑर्डर रुकेंगे।",
      positions: "खुली पोज़िशन",
      export: "CSV डाउनलोड",
      history: "ऑर्डर इतिहास",
      broker: "ब्रोकर कनेक्शन",
      brokerText: "Navia F&O लाइव इंटीग्रेशन अभी केवल डेमो है।",
      requestLive: "LIVE मोड अनुरोध",
      brokerWarning: "इस बिल्ड में लाइव ट्रेडिंग बंद है। API keys या पासवर्ड ब्राउज़र कोड में न रखें।",
      confirmTitle: "लाइव ट्रेडिंग पुष्टि",
      confirmText: "इस डेमो में लाइव ब्रोकर अडैप्टर नहीं है। कोई ऑर्डर नहीं भेजा जाएगा।",
      cancel: "रद्द करें",
      understand: "समझ गया"
    }
  };

  function load() {
    try {
      const saved = JSON.parse(
        localStorage.getItem("ttrade-state") || "{}"
      );

      return {
        ...SEED,
        ...saved,
        positions: Array.isArray(saved.positions)
          ? saved.positions : [],
        history: Array.isArray(saved.history)
          ? saved.history : [],
        manualLocked: saved.manualLocked === true
      };
    } catch (e) {
      console.warn("Storage read failed", e);
      return { ...SEED };
    }
  }

  function save() {
    try {
      localStorage.setItem(
        "ttrade-state",
        JSON.stringify(state)
      );
    } catch (e) {
      console.warn("Storage write failed", e);
    }
  }

  const money = n =>
    "₹" + Number(n || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  const pnlClass = n =>
    Number(n) >= 0 ? "positive" : "negative";

  function localDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function historyDate(o) {
    if (o.date) return o.date;

    if (o.timestamp) {
      return localDateKey(new Date(o.timestamp));
    }

    const parsed = new Date(o.time);
    return Number.isNaN(parsed.getTime())
      ? ""
      : localDateKey(parsed);
  }

  function isLossLimitActive() {
    return Number(state.dailyLimit) > 0 &&
      state.realized <= -Math.abs(Number(state.dailyLimit));
  }

  function isLocked() {
    return state.manualLocked || isLossLimitActive();
  }

  function currentUnrealized() {
    return state.positions.reduce((sum, p) => {
      const price = prices[p.symbol] || p.avg;
      const direction = p.side === "BUY" ? 1 : -1;

      return sum +
        (price - p.avg) * p.qty * direction;
    }, 0);
  }

  function render() {
    try {
      $("margin").textContent = money(state.cash);

      $("realized").textContent = money(state.realized);
      $("realized").className =
        "pnl " + pnlClass(state.realized);

      const unrealized = currentUnrealized();

      $("unrealized").textContent = money(unrealized);
      $("unrealized").className =
        "pnl " + pnlClass(unrealized);

      $("riskUsed").textContent =
        money(Math.max(0, -state.realized)) +
        " / " + money(state.dailyLimit);

      const locked = isLocked();

      $("lockState").textContent =
        isLossLimitActive()
          ? "LOSS LIMIT LOCK"
          : locked ? "LOCKED" : "UNLOCKED";

      $("lockState").className =
        locked ? "locked" : "safe";

      if ($("lockBtn")) {
        $("lockBtn").textContent =
          isLossLimitActive()
            ? "Loss limit active"
            : state.manualLocked ? "Unlock" : "Lock";

        $("lockBtn").disabled = isLossLimitActive();
      }

      $("dailyLimit").value = state.dailyLimit;

      $("watchlist").innerHTML = symbols.map(symbol => `
        <div class="quote">
          <strong>${symbol}</strong>
          <span class="price">${money(prices[symbol])}</span>
          <span class="muted">SIM · indicative</span>
        </div>
      `).join("");

      $("positions").innerHTML = table(
        ["Symbol", "Side", "Qty", "Avg", "LTP", "P&L", "Action"],
        state.positions.map((p, i) => {
          const price = prices[p.symbol] || p.avg;
          const pnl = (price - p.avg) * p.qty *
            (p.side === "BUY" ? 1 : -1);

          return [
            p.symbol,
            p.side,
            p.qty,
            money(p.avg),
            money(price),
            `<span class="${pnlClass(pnl)}">${money(pnl)}</span>`,
            `<button data-close="${i}" class="secondary">Exit</button>`
          ];
        })
      );

      const selectedDate = $("historyDate")
        ? $("historyDate").value
        : "";

      const historyRows = state.history
        .filter(o => !selectedDate || historyDate(o) === selectedDate)
        .slice()
        .reverse()
        .map(o => {
          const pnl = Number(o.pnl || 0);

          return [
            o.time || "",
            o.symbol || "",
            o.side || "",
            o.product || "",
            o.qty || "",
            money(o.price),
            o.status || "",
            o.pnl === undefined
              ? "—"
              : `<span class="${pnlClass(pnl)}">${money(pnl)}</span>`
          ];
        });

      $("history").innerHTML = table(
        ["Time", "Symbol", "Side", "Product", "Qty", "Price", "Status", "P&L"],
        historyRows
      );

      if (!$("symbol").options.length) {
        $("symbol").innerHTML =
          symbols.map(s => `<option value="${s}">${s}</option>`).join("");
      }

      $("placeBtn").disabled = locked;

    } catch (e) {
      console.error("Render error", e);

      if ($("orderHint")) {
        $("orderHint").textContent =
          "Display error. Refresh the page; saved paper data is retained.";
      }
    }
  }

  function table(head, rows) {
    if (!rows.length) {
      return '<div class="empty">No records yet</div>';
    }

    return `
      <table>
        <thead>
          <tr>${head.map(x => `<th>${x}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>${row.map(value => `<td>${value}</td>`).join("")}</tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function getQuantity() {
    const qty = Math.floor(Number($("qty").value));

    if (!Number.isFinite(qty) || qty < 1) {
      throw Error("Enter a valid quantity.");
    }

    return qty;
  }

  function readModeValue(modeId, valueId) {
    const mode = $(modeId).value;
    const value = Number($(valueId).value);

    if (!Number.isFinite(value) || value <= 0) {
      throw Error("All SL and Target values must be greater than zero.");
    }

    if (mode !== "amount" && mode !== "price") {
      throw Error("Invalid SL or Target mode.");
    }

    return { mode, value };
  }

  function getOrderLevels(qty) {
    const symbol = $("symbol").value;

    const price = Number(
      $("orderType").value === "LIMIT" && $("limitPrice").value
        ? $("limitPrice").value
        : prices[symbol]
    );

    const side = $("side").value;

    if (!Number.isFinite(price) || price <= 0) {
      throw Error("Enter a valid entry price.");
    }

    const sl = readModeValue("slMode", "slValue");
    const t1 = readModeValue("target1Mode", "target1Value");
    const t2 = readModeValue("target2Mode", "target2Value");
    const t3 = readModeValue("target3Mode", "target3Value");

    const direction = side === "BUY" ? 1 : -1;

    const stopPrice = sl.mode === "amount"
      ? price - direction * (sl.value / qty)
      : sl.value;

    function targetPrice(target) {
      return target.mode === "amount"
        ? price + direction * (target.value / qty)
        : target.value;
    }

    const target1 = targetPrice(t1);
    const target2 = targetPrice(t2);
    const target3 = targetPrice(t3);

    if (side === "BUY") {
      if (stopPrice <= 0 || stopPrice >= price) {
        throw Error("BUY: Stop-loss must be below entry price.");
      }

      if (!(target1 > price &&
            target2 > target1 &&
            target3 > target2)) {
        throw Error("BUY: Targets must be above entry and in ascending order.");
      }
    } else {
      if (stopPrice <= price) {
        throw Error("SELL: Stop-loss must be above entry price.");
      }

      if (!(target1 < price &&
            target2 < target1 &&
            target3 < target2)) {
        throw Error("SELL: Targets must be below entry and in descending order.");
      }
    }

    return {
      price,
      side,
      stopPrice,
      target1,
      target2,
      target3,
      slMode: sl.mode,
      target1Mode: t1.mode,
      target2Mode: t2.mode,
      target3Mode: t3.mode,
      slValue: sl.value,
      target1Value: t1.value,
      target2Value: t2.value,
      target3Value: t3.value
    };
  }

  function preview() {
    try {
      const qty = getQuantity();
      const levels = getOrderLevels(qty);

      const risk =
        Math.abs(levels.price - levels.stopPrice) * qty;

      const reward1 =
        Math.abs(levels.target1 - levels.price) * qty;

      const reward2 =
        Math.abs(levels.target2 - levels.price) * qty;

      const reward3 =
        Math.abs(levels.target3 - levels.price) * qty;

      $("orderHint").textContent =
        `Estimated risk: ${money(risk)} · ` +
        `T1 reward: ${money(reward1)} · ` +
        `T2 reward: ${money(reward2)} · ` +
        `T3 reward: ${money(reward3)}. Fees, taxes and slippage excluded.`;

      return levels;

    } catch (e) {
      $("orderHint").textContent = e.message;
      throw e;
    }
  }

  function alertTone() {
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return;

      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.frequency.value = 740;
      gain.gain.value = 0.04;

      oscillator.start();
      oscillator.stop(context.currentTime + 0.13);

    } catch (e) {
      console.info("Audio unavailable", e);
    }
  }

  function addHistory(record) {
    const now = new Date();

    state.history.push({
      time: now.toLocaleString(),
      date: localDateKey(now),
      timestamp: now.getTime(),
      ...record
    });
  }

  function placePaper() {
    try {
      if (isLocked()) {
        throw Error(
          "Daily loss limit or manual lock is active. New orders are blocked."
        );
      }

      const symbol = $("symbol").value;
      const side = $("side").value;
      const qty = getQuantity();
      const product = $("product").value;

      if ($("orderType").value === "LIMIT" &&
          Number($("limitPrice").value) <= 0) {
        throw Error("Enter a valid limit price.");
      }

      const levels = getOrderLevels(qty);
      const required = levels.price * qty;

      if (side === "BUY" && required > state.cash) {
        throw Error("Insufficient simulated cash.");
      }

      const position = {
        symbol,
        side,
        qty,
        avg: levels.price,
        product,

        stopPrice: levels.stopPrice,
        target1: levels.target1,
        target2: levels.target2,
        target3: levels.target3,

        targetStage: 0,

        slMode: levels.slMode,
        target1Mode: levels.target1Mode,
        target2Mode: levels.target2Mode,
        target3Mode: levels.target3Mode,

        target1Value: levels.target1Value,
        target2Value: levels.target2Value,
        target3Value: levels.target3Value,

        peakProfit: 0,
        peakPrice: levels.price,
        trailStep: 0
      };

      if (side === "BUY") {
        state.cash -= required;
      }

      state.positions.push(position);

      addHistory({
        symbol,
        side,
        product,
        qty,
        price: levels.price,
        status: "PAPER FILLED",
        risk: Math.abs(levels.price - levels.stopPrice) * qty,
        reward: Math.abs(levels.target3 - levels.price) * qty
      });

      save();
      render();
      alertTone();

      $("orderHint").textContent =
        "Paper order filled. SL and three targets are active. No broker order was sent.";

    } catch (e) {
      $("orderHint").textContent = e.message;
      alert(e.message);
    }
  }

  function closePosition(index, fillPrice, reason = "PAPER CLOSED") {
    const position = state.positions[index];

    if (!position) return;

    const exitPrice = Number.isFinite(fillPrice)
      ? fillPrice
      : prices[position.symbol];

    const gross = (exitPrice - position.avg) *
      position.qty *
      (position.side === "BUY" ? 1 : -1);

    state.realized += gross;

    if (position.side === "BUY") {
      state.cash += exitPrice * position.qty;
    } else {
      state.cash += gross;
    }

    addHistory({
      symbol: position.symbol,
      side: "EXIT",
      product: position.product,
      qty: position.qty,
      price: exitPrice,
      status: reason,
      pnl: gross
    });

    state.positions.splice(index, 1);

    save();
    render();
    alertTone();
  }
  
  function targetReached(position, price, target) {
    const direction = position.side === "BUY" ? 1 : -1;
    return direction * (price - target) >= 0;
  }

  function stopReached(position, price) {
    if (!Number.isFinite(position.stopPrice)) return false;
    return position.side === "BUY"
      ? price <= position.stopPrice
      : price >= position.stopPrice;
  }

  function setStopWithoutMovingBackward(position, newStop) {
    if (!Number.isFinite(newStop)) return;

    if (!Number.isFinite(position.stopPrice)) {
      position.stopPrice = newStop;
      return;
    }

    if (position.side === "BUY") {
      position.stopPrice = Math.max(position.stopPrice, newStop);
    } else {
      position.stopPrice = Math.min(position.stopPrice, newStop);
    }
  }

  function updateTrailing(position, price) {
    const direction = position.side === "BUY" ? 1 : -1;

    if (position.target3Mode === "amount") {
      const currentProfit =
        (price - position.avg) *
        position.qty *
        direction;

      position.peakProfit = Math.max(
        Number(position.peakProfit || position.target3Value),
        currentProfit
      );

      const extraProfit =
        position.peakProfit - Number(position.target3Value);

      const steps = Math.floor(Math.max(0, extraProfit) / 10);

      const lockedProfit =
        Number(position.target3Value) + steps * 10;

      const newStop =
        position.avg +
        direction * (lockedProfit / position.qty);

      setStopWithoutMovingBackward(position, newStop);
    } else {
      position.peakPrice = position.peakPrice == null
        ? price
        : (
            position.side === "BUY"
              ? Math.max(position.peakPrice, price)
              : Math.min(position.peakPrice, price)
          );

      const extraPrice =
        direction * (position.peakPrice - position.target3);

      const steps = Math.floor(Math.max(0, extraPrice) / 3);

      const newStop =
        position.target3 + direction * steps * 3;

      setStopWithoutMovingBackward(position, newStop);
    }
  }

  function processPosition(position, price) {
    if (stopReached(position, price)) return "STOP";

    if (position.target3Mode !== "amount") {
      position.target3Mode = "price";
    }

    const direction = position.side === "BUY" ? 1 : -1;
    let stage = Number(position.targetStage || 0);

    const targets = [
      position.target1,
      position.target2,
      position.target3
    ];

    for (let i = stage; i < 3; i++) {
      const target = Number(targets[i]);

      if (!Number.isFinite(target)) continue;
      if (!targetReached(position, price, target)) break;

      position.targetStage = i + 1;
      stage = i + 1;

      setStopWithoutMovingBackward(position, target);

      if (stage === 3) {
        position.peakProfit =
          (price - position.avg) * position.qty * direction;

        position.peakPrice = price;
      }
    }

    if (Number(position.targetStage || 0) >= 3) {
      updateTrailing(position, price);
    }

    if (stopReached(position, price)) return "STOP";

    return null;
  }

  function tick() {
    symbols.forEach(symbol => {
      const current = Number(prices[symbol] || 100);
      const volatility = Math.max(0.05, current * 0.002);

      const movement =
        (Math.random() - 0.5) * volatility;

      prices[symbol] = Math.max(0.05, current + movement);
    });

    for (let i = state.positions.length - 1; i >= 0; i--) {
      const position = state.positions[i];
      const currentPrice = prices[position.symbol];

      if (!Number.isFinite(currentPrice)) continue;

      const result = processPosition(position, currentPrice);

      if (result === "STOP") {
        closePosition(i, currentPrice, "STOP LOSS HIT");
      }
    }

    save();
    render();
  }

  function manualExit(event) {
    const button = event.target.closest("[data-close]");
    if (!button) return;

    const index = Number(button.dataset.close);

    if (!Number.isInteger(index) || !state.positions[index]) return;

    const position = state.positions[index];
    const currentPrice = prices[position.symbol];

    closePosition(index, currentPrice, "MANUAL EXIT");
  }

  function exportCSV() {
    const headers = [
      "Time",
      "Date",
      "Symbol",
      "Side",
      "Product",
      "Qty",
      "Price",
      "Status",
      "P&L",
      "Risk",
      "Reward"
    ];

    const escapeCSV = value =>
      '"' + String(value ?? "").replace(/"/g, '""') + '"';

    const rows = state.history.map(item => [
      item.time || "",
      item.date || "",
      item.symbol || "",
      item.side || "",
      item.product || "",
      item.qty || "",
      item.price || "",
      item.status || "",
      item.pnl ?? "",
      item.risk ?? "",
      item.reward ?? ""
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "T-Trade-History.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    if ($("positions")) {
      $("positions").addEventListener("click", manualExit);
    }

    if ($("placeBtn")) {
      $("placeBtn").addEventListener("click", placePaper);
    }

    if ($("previewBtn")) {
      $("previewBtn").addEventListener("click", preview);
    }

    if ($("historyDate")) {
      $("historyDate").addEventListener("change", render);
    }

    if ($("clearHistoryDate")) {
      $("clearHistoryDate").addEventListener("click", () => {
        if ($("historyDate")) $("historyDate").value = "";
        render();
      });
    }

    if ($("saveLimitBtn")) {
      $("saveLimitBtn").addEventListener("click", () => {
        const value = Number($("dailyLimit")?.value);

        if (!Number.isFinite(value) || value <= 0) {
          if ($("orderHint")) {
            $("orderHint").textContent = "Enter a valid daily loss limit.";
          }
          return;
        }

        state.dailyLimit = value;
        save();
        render();

        if ($("orderHint")) {
          $("orderHint").textContent = "Daily loss limit saved.";
        }
      });
    }

    if ($("lockBtn")) {
      $("lockBtn").addEventListener("click", () => {
        const lossLimitReached =
          state.realized <= -Math.abs(state.dailyLimit);

        if (lossLimitReached) {
          if ($("orderHint")) {
            $("orderHint").textContent =
              "Daily loss limit reached. Unlock is not allowed.";
          }
          return;
        }

        state.manualLocked = !state.manualLocked;
        save();
        render();
      });
    }

    if ($("exportBtn")) {
      $("exportBtn").addEventListener("click", exportCSV);
    }

    const languageSelect =
      $("langSelect") || $("languageSelect");

    if (languageSelect) {
      languageSelect.addEventListener("change", event => {
        state.lang = event.target.value;
        save();

        if (typeof applyLanguage === "function") {
          applyLanguage();
        }

        render();
      });
    }

    if ($("orderType")) {
      $("orderType").addEventListener("change", () => {
        const wrap = $("limitPriceWrap");
        if (wrap) {
          wrap.hidden = $("orderType").value !== "LIMIT";
        }
      });
    }

    const form = $("orderForm");
    if (form) {
      form.addEventListener("submit", event => {
        event.preventDefault();
        placePaper();
      });
    }

    const modal = $("liveModal");

    const openModal = () => {
      if (modal) modal.hidden = false;
    };

    const closeModal = () => {
      if (modal) modal.hidden = true;
    };

    if ($("requestLiveBtn")) {
      $("requestLiveBtn").addEventListener("click", openModal);
    }

    [
      "closeModalBtn",
      "modalCancel",
      "understandBtn",
      "modalUnderstand"
    ].forEach(id => {
      if ($(id)) $(id).addEventListener("click", closeModal);
    });

    if (modal) {
      modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
      });
    }
  }

  function startApp() {
    if ($("symbol")) {
      $("symbol").innerHTML = symbols
        .map(symbol => `<option value="${symbol}">${symbol}</option>`)
        .join("");
    }

    if (typeof applyLanguage === "function") {
      applyLanguage();
    }

    bindEvents();
    render();

    window.setInterval(tick, 2500);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js")
        .catch(error => console.warn("Service worker:", error));
    }
  }

  startApp();

})();

