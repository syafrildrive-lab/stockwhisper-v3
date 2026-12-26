// src/community/order-blocks-signals.ts
var hasAlertFunction = true;
var defaultInputs = {
  sensitivity: 28,
  mitigationType: "Close",
  buyAlert: true,
  sellAlert: true
};
var inputConfig = [
  { id: "sensitivity", type: "int", title: "Sensitivity", defval: 28, min: 1 },
  { id: "mitigationType", type: "string", title: "OB Mitigation Type", defval: "Close", options: ["Close", "Wick"] },
  {
    id: "buyAlert",
    type: "bool",
    title: "Buy Signal",
    defval: true,
    group: "Alerts",
    tooltip: "An alert will be sent when price goes below the top of a bullish order block."
  },
  {
    id: "sellAlert",
    type: "bool",
    title: "Sell Signal",
    defval: true,
    group: "Alerts",
    tooltip: "An alert will be sent when price goes above the bottom of a bearish order block."
  }
];
var plotConfig = [];
var metadata = {
  title: "Order Blocks with Signals",
  shortTitle: "OBSignals",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { sensitivity, mitigationType, buyAlert, sellAlert } = { ...defaultInputs, ...inputs };
  const sens = sensitivity / 100;
  const n = bars.length;
  const pc = new Array(n).fill(NaN);
  for (let i = 4; i < n; i++) {
    pc[i] = (bars[i].open - bars[i - 4].open) / bars[i - 4].open * 100;
  }
  const MAX_BOXES = 20;
  const created = [];
  const shortBoxes = [];
  const longBoxes = [];
  const newBox = (i, type) => {
    let last = 0;
    for (let j = 4; j <= 15; j++) {
      const idx = i - j;
      if (idx < 0)
        break;
      const c = bars[idx];
      if (type === "bear" ? c.close > c.open : c.close < c.open) {
        last = j;
        break;
      }
    }
    const src = bars[i - last];
    const ob = { top: src.high, bottom: src.low, startIdx: i - last, type, alive: true };
    created.push(ob);
    const alive = created.filter((x) => x.alive);
    if (alive.length > MAX_BOXES)
      alive[0].alive = false;
    return ob;
  };
  const alertCalls = [];
  let crossIndex = NaN;
  for (let i = 0; i < n; i++) {
    const prevPc = i > 0 ? pc[i - 1] : NaN;
    const crossUnder = pc[i] < -sens && prevPc >= -sens;
    const crossOver = pc[i] > sens && prevPc <= sens;
    const prevCrossIndex = crossIndex;
    if (crossUnder)
      crossIndex = i;
    if (crossOver)
      crossIndex = i;
    if (crossUnder && crossIndex - prevCrossIndex > 5)
      shortBoxes.push(newBox(i, "bear"));
    if (crossOver && crossIndex - prevCrossIndex > 5)
      longBoxes.push(newBox(i, "bull"));
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    const bearMitigation = mitigationType === "Close" ? prevClose : bars[i].high;
    const bullMitigation = mitigationType === "Close" ? prevClose : bars[i].low;
    let bearInside = false;
    let bullInside = false;
    for (let j = shortBoxes.length - 1; j >= 0; j--) {
      const ob = shortBoxes[j];
      const top = ob.alive ? ob.top : NaN;
      const bot = ob.alive ? ob.bottom : NaN;
      if (bearMitigation > top) {
        shortBoxes.splice(j, 1);
        ob.alive = false;
      }
      if (bars[i].high > bot && sellAlert)
        bearInside = true;
    }
    for (let j = longBoxes.length - 1; j >= 0; j--) {
      const ob = longBoxes[j];
      const top = ob.alive ? ob.top : NaN;
      const bot = ob.alive ? ob.bottom : NaN;
      if (bullMitigation < bot) {
        longBoxes.splice(j, 1);
        ob.alive = false;
      }
      if (bars[i].low < top && buyAlert)
        bullInside = true;
    }
    if (bearInside)
      alertCalls.push({ time: bars[i].time, message: "Price inside Bearish OB", freq: "once_per_bar" });
    if (bullInside)
      alertCalls.push({ time: bars[i].time, message: "Price inside Bullish OB", freq: "once_per_bar" });
  }
  const boxes = created.filter((ob) => ob.alive).map((ob) => ({
    time1: bars[ob.startIdx].time,
    price1: ob.top,
    time2: bars[ob.startIdx].time,
    price2: ob.bottom,
    bgColor: ob.type === "bull" ? "rgba(100,196,172,0.15)" : "rgba(80,108,211,0.15)",
    borderColor: ob.type === "bull" ? "#5db49e" : "#4760bb",
    borderWidth: 1,
    extend: "right"
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    alertCalls
  };
}
var OrderBlocksSignals = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  OrderBlocksSignals,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
