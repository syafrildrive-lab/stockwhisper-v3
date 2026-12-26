import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/bnf-25-50-ma-pullback-screener.ts
import { ta, getSourceSeries, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "BNF Long Entry", message: "Uptrend + price below threshold for longs." },
  { id: "alert1", title: "BNF Short Entry", message: "Downtrend + price above threshold for shorts." }
];
var defaultInputs = {
  src: "close",
  lenFast: 25,
  lenSlow: 50,
  useEMA: false,
  useSlope: true,
  slopeLook: 5,
  confirmClose: true,
  thLongPct: 20,
  thShortPct: 20,
  mustTouchBoth: true,
  showLabels: true,
  showBG: true,
  showDebug: false
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "lenFast", type: "int", title: "Fast MA (25)", defval: 25, min: 1 },
  { id: "lenSlow", type: "int", title: "Slow MA (50)", defval: 50, min: 2 },
  { id: "useEMA", type: "bool", title: "Use EMA Instead of SMA", defval: false },
  { id: "useSlope", type: "bool", title: "Require MA Slopes (trend confirm)", defval: true },
  { id: "slopeLook", type: "int", title: "Slope Lookback (bars)", defval: 5, min: 1 },
  { id: "confirmClose", type: "bool", title: "Confirm on Bar Close (avoid intrabar triggers)", defval: true },
  { id: "thLongPct", type: "float", title: "Long Threshold % (below MAs)", defval: 20, min: 0, step: 0.1 },
  { id: "thShortPct", type: "float", title: "Short Threshold % (above MAs)", defval: 20, min: 0, step: 0.1 },
  { id: "mustTouchBoth", type: "bool", title: "Require BOTH MAs (else ANY one)", defval: true },
  { id: "showLabels", type: "bool", title: "Show BUY/SELL labels", defval: true },
  { id: "showBG", type: "bool", title: "Shade BG on signals", defval: true },
  { id: "showDebug", type: "bool", title: "Show Debug Flags (plotchar)", defval: false }
];
var FAST_COL = String(color.new(color.teal, 0));
var SLOW_COL = String(color.new(color.orange, 0));
var plotConfig = [
  { id: "plot0", title: "MA 25", color: FAST_COL, lineWidth: 2 },
  { id: "plot1", title: "MA 50", color: SLOW_COL, lineWidth: 2 }
];
var metadata = {
  title: "BNF 25/50 \u2014 Threshold + Debug (Indicator) [v6, price-scale only]",
  shortTitle: "BNF 25/50 \u2014 Threshold + Debug (Indicator) [v6, price-scale only]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = getSourceSeries(bars, cfg.src);
  const maFast = A(cfg.useEMA ? ta.ema(src, cfg.lenFast) : ta.sma(src, cfg.lenFast));
  const maSlow = A(cfg.useEMA ? ta.ema(src, cfg.lenSlow) : ta.sma(src, cfg.lenSlow));
  const tL = cfg.thLongPct / 100;
  const tS = cfg.thShortPct / 100;
  const longBg = String(color.new(color.teal, 90));
  const shortBg = String(color.new(color.red, 90));
  const buyCol = String(color.new(color.teal, 0));
  const sellCol = String(color.new(color.red, 0));
  const bgColors = [];
  const markers = [];
  const char = (time, on, text, position, c) => {
    if (on)
      markers.push({ time, position, shape: "circle", color: "transparent", text, textColor: c, size: "tiny" });
  };
  const longFlags = [], shortFlags = [];
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const close = bars[i].close;
    const slopeFast = i >= cfg.slopeLook ? maFast[i] - maFast[i - cfg.slopeLook] : NaN;
    const slopeSlow = i >= cfg.slopeLook ? maSlow[i] - maSlow[i - cfg.slopeLook] : NaN;
    const uptrend = gt(maFast[i], maSlow[i]) && (!cfg.useSlope || gt(slopeFast, 0) && gt(slopeSlow, 0));
    const downtrend = lt(maFast[i], maSlow[i]) && (!cfg.useSlope || lt(slopeFast, 0) && lt(slopeSlow, 0));
    const below25 = le(close, maFast[i] * (1 - tL));
    const below50 = le(close, maSlow[i] * (1 - tL));
    const above25 = ge(close, maFast[i] * (1 + tS));
    const above50 = ge(close, maSlow[i] * (1 + tS));
    const farBelow = cfg.mustTouchBoth ? below25 && below50 : below25 || below50;
    const farAbove = cfg.mustTouchBoth ? above25 && above50 : above25 || above50;
    const confirmed = !cfg.confirmClose || barIsConfirmed(i);
    const sigLong = uptrend && farBelow && confirmed;
    const sigShort = downtrend && farAbove && confirmed;
    longFlags.push(sigLong);
    shortFlags.push(sigShort);
    if (cfg.showBG && sigLong)
      bgColors.push({ time, color: longBg });
    else if (cfg.showBG && sigShort)
      bgColors.push({ time, color: shortBg });
    if (cfg.showLabels && sigLong) {
      markers.push({ time, position: "belowBar", shape: "labelUp", color: buyCol, text: "BUY", textColor: color.white, size: "tiny" });
    }
    if (cfg.showLabels && sigShort) {
      markers.push({ time, position: "aboveBar", shape: "labelDown", color: sellCol, text: "SELL", textColor: color.white, size: "tiny" });
    }
    char(time, cfg.showDebug && uptrend, "U", "top", color.teal);
    char(time, cfg.showDebug && downtrend, "D", "top", color.red);
    char(time, cfg.showDebug && below25, "b", "bottom", color.teal);
    char(time, cfg.showDebug && below50, "B", "bottom", color.teal);
    char(time, cfg.showDebug && above25, "a", "bottom", color.red);
    char(time, cfg.showDebug && above50, "A", "bottom", color.red);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: maFast[i], color: FAST_COL })),
      plot1: bars.map((b, i) => ({ time: b.time, value: maSlow[i], color: SLOW_COL }))
    },
    markers,
    bgColors,
    // alertcondition(sigLong, "BNF Long Entry") / alertcondition(sigShort, "BNF Short Entry")
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var Bnf2550MaPullbackScreener = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Bnf2550MaPullbackScreener,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
