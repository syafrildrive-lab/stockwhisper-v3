import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/double-ema-with-pullback-buy-sell-signal.ts
import {
  ta,
  getSourceSeries,
  label,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  pbStep: 5,
  emaSrc: "close",
  emaLen: 50,
  emaCol: "#2962FF",
  emaSrc1: "close",
  emaLen1: 200,
  emaCol1: "#FF5252",
  showPattern: true,
  textCol: "#FFFFFF",
  bullText: "Buy",
  bullCol: "#4CAF50",
  bearText: "Sell",
  bearCol: "#FF5252"
};
var GR0 = "Pullback";
var GR1 = "Double EMA";
var GR4 = "Styling";
var inputConfig = [
  { id: "pbStep", type: "int", title: "Backstep of Pullback", defval: 5, group: GR0 },
  { id: "emaSrc", type: "source", title: "EMA 1 Source", defval: "close", group: GR1 },
  { id: "emaLen", type: "int", title: "EMA 1 Period", defval: 50, group: GR1 },
  { id: "emaCol", type: "color", title: "EMA 1 Color", defval: "#2962FF", group: GR1 },
  { id: "emaSrc1", type: "source", title: "EMA 2 Source", defval: "close", group: GR1 },
  { id: "emaLen1", type: "int", title: "EMA 2 Period", defval: 200, group: GR1 },
  { id: "emaCol1", type: "color", title: "EMA 2 Color", defval: "#FF5252", group: GR1 },
  { id: "showPattern", type: "bool", title: "Show Pattern Name", defval: true, group: GR4 },
  { id: "textCol", type: "color", title: "Text Color", defval: "#FFFFFF", group: GR4 },
  { id: "bullText", type: "string", title: "Buy Signal", defval: "Buy", inline: "ul", group: GR4 },
  { id: "bullCol", type: "color", title: "", defval: "#4CAF50", inline: "ul", group: GR4 },
  { id: "bearText", type: "string", title: "Sell Signal", defval: "Sell", inline: "ms", group: GR4 },
  { id: "bearCol", type: "color", title: "", defval: "#FF5252", inline: "ms", group: GR4 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 1", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "EMA 2", color: "#FF5252", lineWidth: 1 }
];
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Buy!!" },
  { id: "alert1", title: "Sell Signal", message: "Sell!!" }
];
var drawingKinds = ["label"];
var metadata = {
  title: "Double EMA Pullback - Buy Sell Signal",
  shortTitle: "Double EMA Pullback - Buy Sell Signal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const ema1Series = ta.ema(getSourceSeries(bars, cfg.emaSrc), cfg.emaLen);
  const ema1 = A(ema1Series);
  const ema2 = A(ta.ema(getSourceSeries(bars, cfg.emaSrc1), cfg.emaLen1));
  const close = getSourceSeries(bars, "close");
  const crossUp = ta.crossover(close, ema1Series).toArray();
  const crossDown = ta.crossunder(close, ema1Series).toArray();
  const buy = new Array(n).fill(false);
  const sell = new Array(n).fill(false);
  resetDrawings({ label: 500 });
  const fLabel = (i, x, y) => {
    const isHigh = eq(y, bars[i].high);
    if (x) {
      label.new(
        i,
        y,
        isHigh ? cfg.bearText : cfg.bullText,
        "bar_index",
        "price",
        isHigh ? cfg.bearCol : cfg.bullCol,
        isHigh ? "label_down" : "label_up",
        cfg.textCol,
        "small"
      );
    }
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const back = i - cfg.pbStep >= 0 && i - cfg.pbStep < n ? bars[i - cfg.pbStep].close : NaN;
    buy[i] = crossUp[i] === 1 && gt(ema1[i], ema2[i]) && gt(back, ema1[i]);
    sell[i] = crossDown[i] === 1 && gt(ema2[i], ema1[i]) && gt(ema1[i], back);
    fLabel(i, buy[i], bars[i].low);
    fLabel(i, sell[i], bars[i].high);
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const labels = label.all().map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style,
    size: "small"
  }));
  const points = (values, col) => values.map((value, i) => ({ time: bars[i].time, value, color: col }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: points(ema1, cfg.emaCol), plot1: points(ema2, cfg.emaCol1) },
    labels,
    alerts: alertStates(alertConditions, bars, [buy, sell])
  };
}
var DoubleEmaWithPullbackBuySellSignal = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  drawingKinds
};
export {
  DoubleEmaWithPullbackBuySellSignal,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
