(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const SEED = {cash:100000, realized:0, positions:[], history:[], dailyLimit:2000, lang:"en", locked:false};
  const symbols = ["RELIANCE","TCS","INFY","HDFCBANK","ICICIBANK","NIFTY50","BANKNIFTY","SENSEX"];
  const state = load();
  let prices = {RELIANCE:1460,TCS:3280,INFY:1580,HDFCBANK:1720,ICICIBANK:1240,NIFTY50:26100,BANKNIFTY:59800,SENSEX:85400};
  const labels = {
    en:{subtitle:"Intraday (MIS) & Delivery (CNC) · Paper Trading",availableMargin:"Available margin",realized:"Realized P&L",unrealized:"Unrealized P&L",riskUsed:"Daily risk used",watchlist:"Watchlist",fastOrder:"Fast order",symbol:"Symbol",side:"Side",product:"Product",quantity:"Quantity",orderType:"Order type",limitPrice:"Limit price",slMode:"Stop-loss mode",slValue:"Stop-loss value",targetMode:"Target mode",targetValue:"Target value",trailSL:"Trailing SL (₹)",rr:"Risk : Reward",preview:"Preview risk",paperOrder:"Place paper order",dailyLimit:"Daily loss limit",maxLoss:"Maximum daily loss (₹)",saveLimit:"Save limit",riskNote:"The simulator blocks new paper orders when realized losses reach this limit. This is not a broker-side risk control.",positions:"Open positions",export:"Export CSV",history:"Order history",broker:"Broker connection",brokerText:"Navia F&O live integration is a placeholder only. Connect it through a secure backend after obtaining official API access and documentation.",requestLive:"Request LIVE mode",brokerWarning:"Live trading is disabled in this build. Never place API keys, passwords, TOTP seeds, or client secrets in browser code.",confirmTitle:"Live trading confirmation",confirmText:"This demo has no live broker adapter. No order will be sent. Continue only to review the integration warning.",cancel:"Cancel",understand:"I understand"},
    hi:{subtitle:"इंट्राडे (MIS) और डिलीवरी (CNC) · पेपर ट्रेडिंग",availableMargin:"उपलब्ध मार्जिन",realized:"बुक किया गया P&L",unrealized:"अनबुक P&L",riskUsed:"आज उपयोग हुआ जोखिम",watchlist:"वॉचलिस्ट",fastOrder:"त्वरित ऑर्डर",symbol:"शेयर / इंडेक्स",side:"खरीद / बिक्री",product:"प्रोडक्ट",quantity:"मात्रा",orderType:"ऑर्डर प्रकार",limitPrice:"लिमिट कीमत",slMode:"स्टॉप-लॉस मोड",slValue:"स्टॉप-लॉस वैल्यू",targetMode:"टार्गेट मोड",targetValue:"टार्गेट वैल्यू",trailSL:"ट्रेलिंग SL (₹)",rr:"जोखिम : लाभ",preview:"जोखिम देखें",paperOrder:"पेपर ऑर्डर लगाएँ",dailyLimit:"दैनिक नुकसान सीमा",maxLoss:"अधिकतम दैनिक नुकसान (₹)",saveLimit:"सीमा सेव करें",riskNote:"बुक किया गया नुकसान सीमा तक पहुँचने पर सिम्युलेटर नए पेपर ऑर्डर रोकता है। यह ब्रोकर का जोखिम नियंत्रण नहीं है।",positions:"खुली पोज़िशन",export:"CSV डाउनलोड",history:"ऑर्डर इतिहास",broker:"ब्रोकर कनेक्शन",brokerText:"Navia F&O लाइव इंटीग्रेशन अभी केवल डेमो स्टब है। आधिकारिक API और दस्तावेज़ मिलने के बाद सुरक्षित बैकएंड से जोड़ें।",requestLive:"LIVE मोड अनुरोध",brokerWarning:"इस बिल्ड में लाइव ट्रेडिंग बंद है। API keys, पासवर्ड, TOTP या client secrets ब्राउज़र कोड में न रखें।",confirmTitle:"लाइव ट्रेडिंग पुष्टि",confirmText:"इस डेमो में लाइव ब्रोकर अडैप्टर नहीं है। कोई ऑर्डर नहीं भेजा जाएगा।",cancel:"रद्द करें",understand:"समझ गया"}
  };
  function load(){try{return {...SEED,...JSON.parse(localStorage.getItem("ttrade-state")||"{}")}}catch(e){console.warn("Storage read failed",e);return {...SEED}}}
  function save(){try{localStorage.setItem("ttrade-state",JSON.stringify(state))}catch(e){console.warn("Storage write failed",e)}}
  const money = n => "₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
  const pnlClass = n => n>=0?"positive":"negative";
  function currentUnrealized(){return state.positions.reduce((s,p)=>s+(prices[p.symbol]-p.avg)*p.qty*(p.side==="BUY"?1:-1),0)}
  function render(){
    try{
      $("margin").textContent=money(state.cash);
      $("realized").textContent=money(state.realized); $("realized").className="pnl "+pnlClass(state.realized);
      const u=currentUnrealized(); $("unrealized").textContent=money(u); $("unrealized").className="pnl "+pnlClass(u);
      $("riskUsed").textContent=money(Math.max(0,-state.realized))+" / "+money(state.dailyLimit);
      state.locked=state.realized<=-Math.abs(state.dailyLimit);
      $("lockState").textContent=state.locked?"LOCKED":"UNLOCKED"; $("lockState").className=state.locked?"locked":"safe";
      $("dailyLimit").value=state.dailyLimit;
      $("watchlist").innerHTML=symbols.map(s=>`<div class="quote"><strong>${s}</strong><span class="price">${money(prices[s])}</span><span class="muted">SIM · indicative</span></div>`).join("");
      $("positions").innerHTML=table(["Symbol","Side","Qty","Avg","LTP","P&L","Action"],state.positions.map((p,i)=>{let v=(prices[p.symbol]-p.avg)*p.qty*(p.side==="BUY"?1:-1);return [p.symbol,p.side,p.qty,money(p.avg),money(prices[p.symbol]),`<span class="${pnlClass(v)}">${money(v)}</span>`,`<button data-close="${i}" class="secondary">Exit</button>`]}));
      $("history").innerHTML=table(["Time","Symbol","Side","Product","Qty","Price","Status"],state.history.slice().reverse().map(o=>[o.time,o.symbol,o.side,o.product,o.qty,money(o.price),o.status]));
      $("symbol").innerHTML=symbols.map(s=>`<option>${s}</option>`).join("");
      $("placeBtn").disabled=state.locked;
    }catch(e){console.error("Render error",e);$("orderHint").textContent="Display error. Refresh the page; saved paper data is retained."}
  }
  function table(head,rows){if(!rows.length)return '<div class="empty">No records yet</div>';return `<table><thead><tr>${head.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
  function riskDistance(mode,value,price){if(mode==="amount")return Number(value);if(mode==="percent")return price*Number(value)/100;return Math.abs(price-Number(value))}
  function preview(){
    const sym=$("symbol").value, px=Number($("orderType").value==="LIMIT"&&$("limitPrice").value?$("limitPrice").value:prices[sym]);
    const sl=riskDistance($("slMode").value,$("slValue").value,px), target=riskDistance($("targetMode").value,$("targetValue").value,px);
    $("rr").value=sl>0?(target/sl).toFixed(2)+" : 1":"—";
    $("orderHint").textContent=`Estimated risk: ${money(sl*Number($("qty").value||0))} · Potential reward: ${money(target*Number($("qty").value||0))}. Fees, taxes and slippage excluded.`;
    return {px,sl,target};
  }
  function alertTone(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=740;g.gain.value=.04;o.start();o.stop(c.currentTime+.13)}catch(e){console.info("Audio unavailable",e)}}
  function placePaper(){
    try{
      if(state.locked)throw Error("Daily loss limit reached. New orders are locked.");
      const sym=$("symbol").value,side=$("side").value,qty=Math.floor(Number($("qty").value)),product=$("product").value;
      if(!qty||qty<1)throw Error("Enter a valid quantity.");
      const {px,sl,target}=preview();if(!Number.isFinite(px)||px<=0)throw Error("Enter a valid price.");
      if($("orderType").value==="LIMIT"&&Number($("limitPrice").value)<=0)throw Error("Enter a valid limit price.");
      const required=px*qty;if(side==="BUY"&&required>state.cash)throw Error("Insufficient simulated cash.");
      if(side==="BUY")state.cash-=required;
      const slMode=$("slMode").value, slValue=Number($("slValue").value);
      const targetMode=$("targetMode").value, targetValue=Number($("targetValue").value);
      const slPrice=slMode==="price"?slValue:(side==="BUY"?px-sl:px+sl);
      const targetPrice=targetMode==="price"?targetValue:(side==="BUY"?px+target:px-target);
      if(slMode==="price" && (side==="BUY"?slPrice>=px:slPrice<=px))throw Error("Stop-loss price is on the wrong side of entry.");
      if(targetMode==="price" && (side==="BUY"?targetPrice<=px:targetPrice>=px))throw Error("Target price is on the wrong side of entry.");
      const pos={symbol:sym,side,qty,avg:px,product,slMode,slValue,targetMode,targetValue,stopPrice:slPrice,targetPrice,trail:Number($("trailSL").value)||0,peak:px};
      state.positions.push(pos);
      state.history.push({time:new Date().toLocaleString(),symbol:sym,side,product,qty,price:px,status:"PAPER FILLED",risk:sl*qty,reward:target*qty});
      save();render();alertTone();$("orderHint").textContent="Paper order filled at simulated price. No broker order was sent.";
    }catch(e){$("orderHint").textContent=e.message;alert(e.message)}
  }
  function closePosition(i){
    const p=state.positions[i];if(!p)return;
    const exit=prices[p.symbol],gross=(exit-p.avg)*p.qty*(p.side==="BUY"?1:-1);
    state.realized+=gross;if(p.side==="BUY")state.cash+=exit*p.qty;else state.cash+=gross;
    state.history.push({time:new Date().toLocaleString(),symbol:p.symbol,side:"EXIT",product:p.product,qty:p.qty,price:exit,status:"PAPER CLOSED"});
    state.positions.splice(i,1);save();render();alertTone();
  }
  function tick(){
    symbols.forEach(s=>{const vol=s==="NIFTY50"||s==="BANKNIFTY"||s==="SENSEX"?.0012:.002;prices[s]=Math.max(1,prices[s]*(1+(Math.random()-.5)*vol))});
    // Conservative demo trailing-stop handling; no exchange feed or guaranteed execution.
    for(let i=state.positions.length-1;i>=0;i--){
      const p=state.positions[i], px=prices[p.symbol];
      p.peak=p.side==="BUY"?Math.max(p.peak,px):Math.min(p.peak,px);
      const trailing=p.trail>0?(p.side==="BUY"?p.peak-p.trail:p.peak+p.trail):null;
      const stopHit=p.side==="BUY"?px<=Math.max(p.stopPrice,trailing??-Infinity):px>=Math.min(p.stopPrice,trailing??Infinity);
      const targetHit=p.side==="BUY"?px>=p.targetPrice:px<=p.targetPrice;
      if(stopHit||targetHit)closePosition(i);
    }
    save();render();
  }
  function applyLanguage(){document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(labels[state.lang][k])el.textContent=labels[state.lang][k]});$("langBtn").textContent=state.lang==="en"?"हिन्दी":"English";document.documentElement.lang=state.lang==="en"?"en":"hi"}
  $("langBtn").addEventListener("click",()=>{state.lang=state.lang==="en"?"hi":"en";save();applyLanguage()});
  $("previewBtn").addEventListener("click",preview);$("placeBtn").addEventListener("click",placePaper);
  $("saveLimit").addEventListener("click",()=>{const n=Number($("dailyLimit").value);if(n>0){state.dailyLimit=n;save();render()}});
  $("positions").addEventListener("click",e=>{const b=e.target.closest("[data-close]");if(b)closePosition(Number(b.dataset.close))});
  $("exportBtn").addEventListener("click",()=>{const rows=[["time","symbol","side","product","qty","price","status"],...state.history.map(o=>[o.time,o.symbol,o.side,o.product,o.qty,o.price,o.status])];const csv=rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="t-trade-history.csv";a.click();URL.revokeObjectURL(a.href)});
  $("liveBtn").addEventListener("click",()=>{if($("confirmModal").showModal)$("confirmModal").showModal();else alert("Live trading is disabled in this demo.")});
  $("confirmLive").addEventListener("click",e=>{e.preventDefault();$("confirmModal").close();$("orderHint").textContent="LIVE remains disabled. No broker credentials or orders are used."});
  applyLanguage();render();setInterval(tick,2500);
  if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(e=>console.info("PWA offline mode unavailable",e));
})();