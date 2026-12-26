// SMC ala LuxAlgo: BOS/CHoCH, Order Block, FVG, EQH/EQL, Premium/Discount
window.SMC_ON = true;
let smcCanvas, smcCtx, smcData = null, smcReady = false;

function smcSetup() {
  if (smcReady || typeof chart === "undefined" || !chart) return;
  const el = chart.chartElement();
  const parent = el.parentElement;
  parent.style.position = "relative";
  smcCanvas = document.createElement("canvas");
  smcCanvas.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:3";
  parent.appendChild(smcCanvas);
  smcCtx = smcCanvas.getContext("2d");
  const btn = document.createElement("button");
  btn.textContent = "SMC";
  btn.style.cssText = "position:absolute;top:6px;left:6px;z-index:4;background:#089981;color:#fff;border:0;border-radius:6px;padding:4px 10px;font-size:12px;font-weight:700";
  btn.onclick = () => {
    window.SMC_ON = !window.SMC_ON;
    btn.style.background = window.SMC_ON ? "#089981" : "#334155";
    smcDraw();
  };
  parent.appendChild(btn);
  chart.timeScale().subscribeVisibleLogicalRangeChange(smcDraw);
  (function loop(){ smcDraw(); requestAnimationFrame(loop); })();
  new ResizeObserver(smcDraw).observe(parent);
  smcReady = true;
}

function smcCompute(c) {
  const len = 5, n = c.length;
  const pivH = [], pivL = [];
  for (let i = len; i < n - len; i++) {
    let isH = true, isL = true;
    for (let j = i - len; j <= i + len; j++) {
      if (j === i) continue;
      if (c[j].high >= c[i].high) isH = false;
      if (c[j].low <= c[i].low) isL = false;
    }
    if (isH) pivH.push({ i, price: c[i].high, broken: false });
    if (isL) pivL.push({ i, price: c[i].low, broken: false });
  }
  // ATR buat toleransi EQH/EQL
  let atr = 0;
  for (let i = Math.max(1, n - 14); i < n; i++)
    atr += Math.max(c[i].high - c[i].low, Math.abs(c[i].high - c[i-1].close), Math.abs(c[i].low - c[i-1].close));
  atr /= Math.min(14, n - 1);

  const events = [], obs = [];
  let trend = 0, hi = 0, lo = 0;
  for (let i = 0; i < n; i++) {
    while (hi < pivH.length && pivH[hi].i + len <= i) hi++;
    while (lo < pivL.length && pivL[lo].i + len <= i) lo++;
    const sh = pivH[hi - 1], sl = pivL[lo - 1];
    if (sh && !sh.broken && c[i].close > sh.price) {
      sh.broken = true;
      events.push({ type: trend === -1 ? "CHoCH" : "BOS", dir: 1, from: sh.i, to: i, price: sh.price });
      trend = 1;
      for (let k = i - 1; k > sh.i; k--) if (c[k].close < c[k].open) {
        obs.push({ dir: 1, from: k, top: c[k].high, bottom: c[k].low }); break;
      }
    }
    if (sl && !sl.broken && c[i].close < sl.price) {
      sl.broken = true;
      events.push({ type: trend === 1 ? "CHoCH" : "BOS", dir: -1, from: sl.i, to: i, price: sl.price });
      trend = -1;
      for (let k = i - 1; k > sl.i; k--) if (c[k].close > c[k].open) {
        obs.push({ dir: -1, from: k, top: c[k].high, bottom: c[k].low }); break;
      }
    }
  }
  // FVG
  const fvgs = [];
  for (let i = 2; i < n; i++) {
    if (c[i].low > c[i-2].high) fvgs.push({ dir: 1, from: i - 1, top: c[i].low, bottom: c[i-2].high });
    if (c[i].high < c[i-2].low) fvgs.push({ dir: -1, from: i - 1, top: c[i-2].low, bottom: c[i].high });
  }
  const liveFvg = fvgs.filter(f => {
    for (let i = f.from + 2; i < n; i++)
      if (f.dir === 1 ? c[i].close < f.bottom : c[i].close > f.top) return false;
    return true;
  }).slice(-4);
  // EQH / EQL
  const eq = [];
  for (let i = 1; i < pivH.length; i++)
    if (Math.abs(pivH[i].price - pivH[i-1].price) < atr * 0.1)
      eq.push({ label: "EQH", from: pivH[i-1].i, to: pivH[i].i, price: Math.max(pivH[i].price, pivH[i-1].price) });
  for (let i = 1; i < pivL.length; i++)
    if (Math.abs(pivL[i].price - pivL[i-1].price) < atr * 0.1)
      eq.push({ label: "EQL", from: pivL[i-1].i, to: pivL[i].i, price: Math.min(pivL[i].price, pivL[i-1].price) });
  // Premium / Discount dari swing terakhir
  const lastH = pivH[pivH.length - 1], lastL = pivL[pivL.length - 1];
  return { events: events.slice(-14), obs: obs.slice(-3), fvgs: liveFvg,
           eq: eq.slice(-6), lastH, lastL };
}

function smcDraw() {
  if (!smcReady || !smcData) return;
  const el = chart.chartElement(), parent = el.parentElement;
  const w = parent.clientWidth, h = parent.clientHeight;
  if (smcCanvas.width !== w || smcCanvas.height !== h) { smcCanvas.width = w; smcCanvas.height = h; }
  const x = smcCtx, c = window._smcCandles || [];
  x.clearRect(0, 0, w, h);
  if (!window.SMC_ON || !c.length) return;
  const X = i => chart.timeScale().timeToCoordinate(c[Math.min(i, c.length - 1)].time);
  const Y = p => candleSeries.priceToCoordinate(p);
  const bull = "#089981", bear = "#f23645";
  x.font = "bold 10px sans-serif";

  // Premium / Discount
  const { lastH, lastL } = smcData;
  if (lastH && lastL && lastH.price > lastL.price) {
    const mid = (lastH.price + lastL.price) / 2;
    const x0 = X(Math.min(lastH.i, lastL.i));
    if (x0 != null) {
      x.fillStyle = "rgba(242,54,69,.07)";
      x.fillRect(x0, Y(lastH.price), w - x0, Y(mid) - Y(lastH.price));
      x.fillStyle = "rgba(8,153,129,.07)";
      x.fillRect(x0, Y(mid), w - x0, Y(lastL.price) - Y(mid));
      x.fillStyle = bear; x.fillText("Premium", x0 + 4, Y(lastH.price) + 12);
      x.fillStyle = bull; x.fillText("Discount", x0 + 4, Y(lastL.price) - 4);
    }
  }
  // Order Block
  smcData.obs.forEach(o => {
    const x0 = X(o.from); if (x0 == null) return;
    x.fillStyle = o.dir === 1 ? "rgba(8,153,129,.18)" : "rgba(242,54,69,.18)";
    x.fillRect(x0, Y(o.top), w - x0, Math.max(Y(o.bottom) - Y(o.top), 2));
    x.fillStyle = o.dir === 1 ? bull : bear;
    x.fillText("OB", x0 + 3, Y(o.top) + 11);
  });
  // FVG
  smcData.fvgs.forEach(f => {
    const x0 = X(f.from); if (x0 == null) return;
    x.fillStyle = f.dir === 1 ? "rgba(8,153,129,.10)" : "rgba(242,54,69,.10)";
    x.fillRect(x0, Y(f.top), w - x0, Math.max(Y(f.bottom) - Y(f.top), 1));
  });
  // EQH / EQL
  x.setLineDash([2, 3]);
  smcData.eq.forEach(e => {
    const x0 = X(e.from), x1 = X(e.to), y = Y(e.price);
    if (x0 == null || x1 == null || y == null) return;
    x.strokeStyle = "#f59e0b"; x.beginPath(); x.moveTo(x0, y); x.lineTo(x1, y); x.stroke();
    x.fillStyle = "#f59e0b"; x.fillText(e.label, (x0 + x1) / 2 - 10, y - 4);
  });
  // BOS / CHoCH
  smcData.events.forEach(e => {
    const x0 = X(e.from), x1 = X(e.to), y = Y(e.price);
    if (x0 == null || x1 == null || y == null) return;
    const col = e.dir === 1 ? bull : bear;
    x.strokeStyle = col; x.setLineDash([5, 4]);
    x.beginPath(); x.moveTo(x0, y); x.lineTo(x1, y); x.stroke();
    x.setLineDash([]);
    x.fillStyle = col;
    x.fillText(e.type, (x0 + x1) / 2 - 12, e.dir === 1 ? y - 5 : y + 14);
  });
  x.setLineDash([]);
}

window.renderSMC = function (candles) {
  window._smcCandles = candles;
  smcSetup();
  smcData = smcCompute(candles);
  requestAnimationFrame(smcDraw);
};
