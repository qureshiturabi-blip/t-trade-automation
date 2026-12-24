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
    locked: false
  };

  const symbols = [
    "RELIANCE", "TCS", "INFY", "HDFCBANK",
    "ICICIBANK", "NIFTY50", "BANKNIFTY", "SENSEX"
  ];

  const state = load();

  let prices = {
    RELIANCE:1460, TCS:3280, INFY:1580,
    HDFCBANK:1720, ICICIBANK:1240,
    NIFTY50:26100, BANKNIFTY:59800, SENSEX:85400
  };

  const labels = {
    en: {
      subtitle:"Intraday (MIS) & Delivery (CNC) · Paper Trading",
      availableMargin:"Available margin",
      realized:"Realized P&L",
      unrealized:"Unrealized P&L",
      riskUsed:"Daily risk used",
      watchlist:"Watchlist",
      fastOrder:"Fast order",
      symbol:"Symbol",
      side:"Side",
      product:"Product",
      quantity:"Quantity",
      orderType:"Order type",
      limitPrice:"Limit price",
      slMode:"Stop-loss mode",
      slValue:"Stop-loss value",
      target1Mode:"Target 1 mode",
      target1Value:"Target 1 value",
      target2Mode:"Target 2 mode",
      target2Value:"Target 2 value",
      target3Mode:"Target 3 mode",
      target3Value:"Target 3 value",
      preview:"Preview risk",
      paperOrder:"Place paper order",
      dailyLimit:"Daily loss limit",
      maxLoss:"Maximum daily loss (₹)",
      saveLimit:"Save limit",
      riskNote:"The simulator blocks new paper orders when realized losses reach this limit. This is not a broker-side risk control.",
      positions:"Open positions",
      export:"Export CSV",
      history:"Order history",
      broker:"Broker connection",
      brokerText:"Navia F&O live integration is a placeholder only. Connect it through a secure backend after obtaining official API access and documentation.",
      requestLive:"Request LIVE mode",
      brokerWarning:"Live trading is disabled in this build. Never place API keys, passwords, TOTP seeds, or client secrets in browser code.",
      confirmTitle:"Live trading confirmation",
      confirmText:"This demo has no live broker adapter. No order will be sent.",
      cancel:"Cancel",
      understand:"I understand"
    },

    hi: {
      subtitle:"इंट्राडे (MIS) और डिलीवरी (CNC) · पेपर ट्रेडिंग",
      availableMargin:"उपलब्ध मार्जिन",
      realized:"बुक किया गया P&L",
      unrealized:"अनबुक P&L",
      riskUsed:"आज उपयोग हुआ जोखिम",
      watchlist:"वॉचलिस्ट",
      fastOrder:"त्वरित ऑर्डर",
      symbol:"शेयर / इंडेक्स",
      side:"खरीद / बिक्री",
      product:"प्रोडक्ट",
      quantity:"मात्रा",
      orderType:"ऑर्डर प्रकार",
      limitPrice:"लिमिट कीमत",
      slMode:"स्टॉप-लॉस मोड",
      slValue:"स्टॉप-लॉस वैल्यू",
      target1Mode:"टार्गेट 1 मोड",
      target1Value:"टार्गेट 1 वैल्यू",
      target2Mode:"टार्गेट 2 मोड",
      target2Value:"टार्गेट 2 वैल्यू",
      target3Mode:"टार्गेट 3 मोड",
      target3Value:"टार्गेट 3 वैल्यू",
      preview:"जोखिम देखें",
      paperOrder:"पेपर ऑर्डर लगाएँ",
      dailyLimit:"दैनिक नुकसान सीमा",
      maxLoss:"अधिकतम दैनिक नुकसान (₹)",
      saveLimit:"सीमा सेव करें",
      riskNote:"बुक किया गया नुकसान सीमा तक पहुँचने पर नए पेपर ऑर्डर रुकेंगे।",
      positions:"खुली पोज़िशन",
      export:"CSV डाउनलोड",
      history:"ऑर्डर इतिहास",
      broker:"ब्रोकर कनेक्शन",
      brokerText:"Navia F&O लाइव इंटीग्रेशन अभी केवल डेमो है।",
      requestLive:"LIVE मोड अनुरोध",
      brokerWarning:"इस बिल्ड में लाइव ट्रेडिंग बंद है। API keys या पासवर्ड ब्राउज़र कोड में न रखें।",
      confirmTitle:"लाइव ट्रेडिंग पुष्टि",
      confirmText:"इस डेमो में लाइव ब्रोकर अडैप्टर नहीं है। कोई ऑर्डर नहीं भेजा जाएगा।",
      cancel:"रद्द करें",
      understand:"समझ गया"
    }
  };

  function load() {
    try {
      return {
        ...SEED,
        ...JSON.parse(localStorage.getItem("ttrade-state") || "{}")
      };
    } catch(e) {
      console.warn("Storage read failed", e);
      return {...SEED};
    }
  }

  function save() {
    try {
      localStorage.setItem("ttrade-state", JSON.stringify(state));
    } catch(e) {
      console.warn("Storage write failed", e);
    }
  }

  const money = n =>
    "₹" + Number(n || 0).toLocaleString("en-IN", {
      maximumFractionDigits:2
    });

  const pnlClass = n => n >= 0 ? "positive" : "negative";

  function currentUnrealized() {
    return state.positions.reduce((sum,p) =>
      sum + (prices[p.symbol]-p.avg)*p.qty*
      (p.side==="BUY" ? 1 : -1), 0);
  }

  function render() {
    try {
      $("margin").textContent = money(state.cash);

      $("realized").textContent = money(state.realized);
      $("realized").className = "pnl " + pnlClass(state.realized);

      const u = currentUnrealized();
      $("unrealized").textContent = money(u);
      $("unrealized").className = "pnl " + pnlClass(u);

      $("riskUsed").textContent =
        money(Math.max(0,-state.realized)) +
        " / " + money(state.dailyLimit);

      state.locked =
        state.realized <= -Math.abs(state.dailyLimit);

      $("lockState").textContent =
        state.locked ? "LOCKED" : "UNLOCKED";

      $("lockState").className =
        state.locked ? "locked" : "safe";

      $("dailyLimit").value = state.dailyLimit;

      $("watchlist").innerHTML = symbols.map(s => `
        <div class="quote">
          <strong>${s}</strong>
          <span class="price">${money(prices[s])}</span>
          <span class="muted">SIM · indicative</span>
        </div>
      `).join("");

      $("positions").innerHTML = table(
        ["Symbol","Side","Qty","Avg","LTP","P&L","Action"],
        state.positions.map((p,i) => {
          const v = (prices[p.symbol]-p.avg)*p.qty*
            (p.side==="BUY" ? 1 : -1);

          return [
            p.symbol,
            p.side,
            p.qty,
            money(p.avg),
            money(prices[p.symbol]),
            `<span class="${pnlClass(v)}">${money(v)}</span>`,
            `<button data-close="${i}" class="secondary">Exit</button>`
          ];
        })
      );

      $("history").innerHTML = table(
        ["Time","Symbol","Side","Product","Qty","Price","Status"],
        state.history.slice().reverse().map(o => [
          o.time,o.symbol,o.side,o.product,
          o.qty,money(o.price),o.status
        ])
      );

      if (!$("symbol").options.length) {
        $("symbol").innerHTML =
          symbols.map(s => `<option>${s}</option>`).join("");
      }

      $("placeBtn").disabled = state.locked;

    } catch(e) {
      console.error("Render error",e);
      $("orderHint").textContent =
        "Display error. Refresh the page; saved paper data is retained.";
    }
  }

  function table(head,rows) {
    if (!rows.length) {
      return '<div class="empty">No records yet</div>';
    }

    return `
      <table>
        <thead>
          <tr>${head.map(x=>`<th>${x}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${rows.map(r=>`
            <tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function riskDistance(mode,value,price) {
    if (mode==="amount") return Number(value);
    if (mode==="percent") return price*Number(value)/100;
    return Math.abs(price-Number(value));
  }

  function getOrderLevels() {
    const sym = $("symbol").value;

    const px = Number(
      $("orderType").value==="LIMIT" && $("limitPrice").value
        ? $("limitPrice").value
        : prices[sym]
    );

    const side = $("side").value;

    if (!Number.isFinite(px) || px<=0) {
      throw Error("Enter a valid entry price.");
    }

    const slMode = $("slMode").value;
    const slValue = Number($("slValue").value);

    const t1Mode = $("target1Mode").value;
    const t1Value = Number($("target1Value").value);

    const t2Mode = $("target2Mode").value;
    const t2Value = Number($("target2Value").value);

    const t3Mode = $("target3Mode").value;
    const t3Value = Number($("target3Value").value);

    if (![slValue,t1Value,t2Value,t3Value].every(
      v => Number.isFinite(v) && v>0
    )) {
      throw Error("All SL and Target values must be greater than zero.");
    }

    const slDistance = riskDistance(slMode,slValue,px);

    const stopPrice = slMode==="price"
      ? slValue
      : side==="BUY" ? px-slDistance : px+slDistance;

    function targetPrice(mode,value) {
      if (mode==="price") return value;

      const distance = riskDistance(mode,value,px);

      return side==="BUY"
        ? px+distance
        : px-distance;
    }

    const target1 = targetPrice(t1Mode,t1Value);
    const target2 = targetPrice(t2Mode,t2Value);
    const target3 = targetPrice(t3Mode,t3Value);

    if (side==="BUY") {
      if (stopPrice<=0 || stopPrice>=px) {
        throw Error("BUY: Stop-loss must be below entry price.");
      }

      if (!(target1>px && target2>target1 && target3>target2)) {
        throw Error("BUY: Targets must be above entry and in ascending order.");
      }
    } else {
      if (stopPrice<=px) {
        throw Error("SELL: Stop-loss must be above entry price.");
      }

      if (!(target1<px && target2<target1 && target3<target2)) {
        throw Error("SELL: Targets must be below entry and in descending order.");
      }
    }

    return {
      px, side, stopPrice,
      target1,target2,target3
    };
  }

  function preview() {
    try {
      const levels = getOrderLevels();
      const qty = Math.floor(Number($("qty").value));

      if (!qty || qty<1) {
        throw Error("Enter a valid quantity.");
      }

      const risk = Math.abs(levels.px-levels.stopPrice)*qty;
      const r1 = Math.abs(levels.target1-levels.px)*qty;
      const r2 = Math.abs(levels.target2-levels.px)*qty;
      const r3 = Math.abs(levels.target3-levels.px)*qty;

      $("orderHint").textContent =
        `Estimated risk: ${money(risk)} · ` +
        `T1 reward: ${money(r1)} · ` +
        `T2 reward: ${money(r2)} · ` +
        `T3 reward: ${money(r3)}. Fees, taxes and slippage excluded.`;

      return levels;

    } catch(e) {
      $("orderHint").textContent = e.message;
      throw e;
    }
  }

  function alertTone() {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;

      const c = new C();
      const o = c.createOscillator();
      const g = c.createGain();

      o.connect(g);
      g.connect(c.destination);
      o.frequency.value = 740;
      g.gain.value = .04;
      o.start();
      o.stop(c.currentTime+.13);

    } catch(e) {
      console.info("Audio unavailable",e);
    }
  }

  function placePaper() {
    try {
      if (state.locked) {
        throw Error("Daily loss limit reached. New orders are locked.");
      }

      const sym = $("symbol").value;
      const side = $("side").value;
      const qty = Math.floor(Number($("qty").value));
      const product = $("product").value;

      if (!qty || qty<1) {
        throw Error("Enter a valid quantity.");
      }

      if ($("orderType").value==="LIMIT" &&
          Number($("limitPrice").value)<=0) {
        throw Error("Enter a valid limit price.");
      }

      const levels = getOrderLevels();
      const required = levels.px*qty;

      if (side==="BUY" && required>state.cash) {
        throw Error("Insufficient simulated cash.");
      }

      const pos = {
        symbol:sym,
        side,
        qty,
        avg:levels.px,
        product,
        stopPrice:levels.stopPrice,
        target1:levels.target1,
        target2:levels.target2,
        target3:levels.target3,
        targetStage:0
      };

      if (side==="BUY") state.cash-=required;

      state.positions.push(pos);

      state.history.push({
        time:new Date().toLocaleString(),
        symbol:sym,
        side,
        product,
        qty,
        price:levels.px,
        status:"PAPER FILLED",
        risk:Math.abs(levels.px-levels.stopPrice)*qty,
        reward:Math.abs(levels.target3-levels.px)*qty
      });

      save();
      render();
      alertTone();

      $("orderHint").textContent =
        "Paper order filled. SL and three targets are active. No broker order was sent.";

    } catch(e) {
      $("orderHint").textContent = e.message;
      alert(e.message);
    }
  }

  function closePosition(i,fillPrice) {
    const p = state.positions[i];
    if (!p) return;

    const exit = Number.isFinite(fillPrice)
      ? fillPrice
      : prices[p.symbol];

    const gross = (exit-p.avg)*p.qty*
      (p.side==="BUY" ? 1 : -1);

    state.realized+=gross;

    if (p.side==="BUY") {
      state.cash+=exit*p.qty;
    } else {
      state.cash+=gross;
    }

    state.history.push({
      time:new Date().toLocaleString(),
      symbol:p.symbol,
      side:"EXIT",
      product:p.product,
      qty:p.qty,
      price:exit,
      status:"PAPER CLOSED"
    });

    state.positions.splice(i,1);
    save();
    render();
    alertTone();
  }

  function tick() {
    symbols.forEach(s => {
      const vol =
        s==="NIFTY50" || s==="BANKNIFTY" || s==="SENSEX"
          ? .0012
          : .002;

      prices[s] = Math.max(
        1,
        prices[s]*(1+(Math.random()-.5)*vol)
      );
    });

    for (let i=state.positions.length-1;i>=0;i--) {
      const p = state.positions[i];
      const px = prices[p.symbol];
      const buy = p.side==="BUY";

      // જૂની પોઝિશન માટે જૂનો Target નિયમ જાળવવો.
      if (p.target1===undefined) {
        const oldStopHit = buy
          ? px<=p.stopPrice
          : px>=p.stopPrice;

        const oldTargetHit = buy
          ? px>=p.targetPrice
          : px<=p.targetPrice;

        if (oldStopHit) {
          closePosition(i,p.stopPrice);
        } else if (oldTargetHit) {
          closePosition(i,p.targetPrice);
        }

        continue;
      }

      // Stop-loss hit
      const stopHit = buy
        ? px<=p.stopPrice
        : px>=p.stopPrice;

      if (stopHit) {
        closePosition(i,p.stopPrice);
        continue;
      }

      // Target 3: સંપૂર્ણ પોઝિશન બંધ
      const target3Hit = buy
        ? px>=p.target3
        : px<=p.target3;

      if (target3Hit) {
        closePosition(i,p.target3);
        continue;
      }

      // Target 2: SL ને Target 1 પર ખસેડવો
      const target2Hit = buy
        ? px>=p.target2
        : px<=p.target2;

      if (target2Hit && p.targetStage<2) {
        p.targetStage=2;
        p.stopPrice=p.target1;
        continue;
      }

      // Target 1: SL ને Entry પર ખસેડવો
      const target1Hit = buy
        ? px>=p.target1
        : px<=p.target1;

      if (target1Hit && p.targetStage<1) {
        p.targetStage=1;
        p.stopPrice=p.avg;
      }
    }

    save();
    render();
  }

  function applyLanguage() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const k = el.dataset.i18n;

      if (labels[state.lang][k]) {
        el.textContent = labels[state.lang][k];
      }
    });

    $("langBtn").textContent =
      state.lang==="en" ? "हिन्दी" : "English";

    document.documentElement.lang =
      state.lang==="en" ? "en" : "hi";
  }

  $("langBtn").addEventListener("click",() => {
    state.lang = state.lang==="en" ? "hi" : "en";
    save();
    applyLanguage();
  });

  $("previewBtn").addEventListener("click",() => {
    try { preview(); } catch(e) {}
  });

  $("placeBtn").addEventListener("click",placePaper);

  $("saveLimit").addEventListener("click",() => {
    const n = Number($("dailyLimit").value);

    if (n>0) {
      state.dailyLimit=n;
      save();
      render();
    } else {
      alert("Enter a valid daily loss limit.");
    }
  });

  $("positions").addEventListener("click",e => {
    const b = e.target.closest("[data-close]");
    if (b) closePosition(Number(b.dataset.close));
  });

  $("exportBtn").addEventListener("click",() => {
    const rows = [
      ["time","symbol","side","product","qty","price","status"],
      ...state.history.map(o => [
        o.time,o.symbol,o.side,o.product,
        o.qty,o.price,o.status
      ])
    ];

    const csv = rows.map(r =>
      r.map(v => `"${String(v??"").replace(/"/g,'""')}"`)
       .join(",")
    ).join("\n");

    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv],{type:"text/csv"})
    );
    a.download="t-trade-history.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $("liveBtn").addEventListener("click",() => {
    if ($("confirmModal").showModal) {
      $("confirmModal").showModal();
    } else {
      alert("Live trading is disabled in this demo.");
    }
  });

  $("confirmLive").addEventListener("click",e => {
    e.preventDefault();
    $("confirmModal").close();
    $("orderHint").textContent =
      "LIVE remains disabled. No broker credentials or orders are used.";
  });

  applyLanguage();
  render();

  setInterval(tick,2500);

  if ("serviceWorker" in navigator &&
      location.protocol!=="file:") {
    navigator.serviceWorker.register("./sw.js")
      .catch(e => console.info("PWA offline mode unavailable",e));
  }

})();
