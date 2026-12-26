import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/early-pivot-alert-v1a.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  method: "Percent",
  pct: 0.5,
  atrLen: 14,
  atrK: 1,
  pts: 1,
  sdLen: 20,
  sdK: 1,
  confirmClose: true,
  minBarsGap: 3,
  repaintSafe: true,
  showLevels: true,
  showArrows: true
};
var inputConfig = [
  { id: "method", type: "string", title: "Methode", defval: "Percent", options: ["Percent", "ATR", "Points", "StdDev"] },
  { id: "pct", type: "float", title: "Percent (%)", defval: 0.5, step: 0.1 },
  { id: "atrLen", type: "int", title: "ATR lengte", defval: 14, min: 1 },
  { id: "atrK", type: "float", title: "ATR multiplier", defval: 1, step: 0.1 },
  { id: "pts", type: "float", title: "Punten/Pips", defval: 1, step: 0.01 },
  { id: "sdLen", type: "int", title: "StdDev lengte", defval: 20, min: 2 },
  { id: "sdK", type: "float", title: "StdDev multiplier", defval: 1, step: 0.1 },
  { id: "confirmClose", type: "bool", title: "Alleen signalen op bar close", defval: true },
  { id: "minBarsGap", type: "int", title: "Minimum bars tussen 2 signalen", defval: 3, min: 0 },
  { id: "repaintSafe", type: "bool", title: "Uiterst bij barclose bijwerken (repaint-arm)", defval: true },
  { id: "showLevels", type: "bool", title: "Toon trigger-levels", defval: true },
  { id: "showArrows", type: "bool", title: "Toon pijlen i.p.v. labels", defval: true }
];
var COL_UP = String(color.new(color.teal, 0));
var COL_DOWN = String(color.new(color.orange, 0));
var plotConfig = [
  { id: "plot0", title: "Trigger Up", color: COL_UP, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Trigger Down", color: COL_DOWN, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Early Pivot Alert (price-quantum reversal) \u2022 v1a (arrows only)",
  shortTitle: "Early Pivot Alert (price-quantum reversal) \u2022 v1a (arrows only)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (x, y) => Number.isFinite(x) ? x : y;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const atr = A(ta.atr(bars, cfg.atrLen));
  const stdev = A(ta.stdev(Series.fromBars(bars, "close"), cfg.sdLen));
  const getThreshold = (ref, i) => {
    switch (cfg.method) {
      case "Percent":
        return ref * (cfg.pct / 100);
      case "ATR":
        return atr[i] * cfg.atrK;
      case "Points":
        return cfg.pts;
      case "StdDev":
        return stdev[i] * cfg.sdK;
      default:
        return NaN;
    }
  };
  let dir = 0;
  let lastHigh = NaN;
  let lastLow = NaN;
  let lastSigBar = NaN;
  const plot0 = [];
  const plot1 = [];
  const markers = [];
  const longFlags = [], shortFlags = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const h = b.high;
    const l = b.low;
    const c = b.close;
    if (i === 0) {
      dir = ge(b.close, b.open) ? 1 : -1;
      lastHigh = h;
      lastLow = l;
      lastSigBar = NaN;
    }
    if (dir >= 0) {
      if (gt(h, nz(lastHigh, h)))
        lastHigh = h;
    } else if (lt(l, nz(lastLow, l))) {
      lastLow = l;
    }
    const thUp = getThreshold(nz(lastLow, l), i);
    const thDown = getThreshold(nz(lastHigh, h), i);
    const triggerUp = dir <= 0 && ge(c, nz(lastLow, l) + thUp);
    const triggerDown = dir >= 0 && le(c, nz(lastHigh, h) - thDown);
    const gapOk = isNaN(lastSigBar) || i - lastSigBar >= cfg.minBarsGap;
    const barConfirmed = cfg.confirmClose ? barIsConfirmed(i) : true;
    const longSignal = barConfirmed && gapOk && triggerUp;
    const shortSignal = barConfirmed && gapOk && triggerDown;
    longFlags.push(longSignal);
    shortFlags.push(shortSignal);
    if (longSignal) {
      dir = 1;
      lastHigh = h;
      lastSigBar = i;
    }
    if (shortSignal) {
      dir = -1;
      lastLow = l;
      lastSigBar = i;
    }
    const lvlUp = nz(lastLow, l) + thUp;
    const lvlDown = nz(lastHigh, h) - thDown;
    const fin = (v) => Number.isFinite(v) ? v : NaN;
    plot0.push({ time: b.time, value: cfg.showLevels && dir <= 0 ? fin(lvlUp) : NaN, color: COL_UP });
    plot1.push({ time: b.time, value: cfg.showLevels && dir >= 0 ? fin(lvlDown) : NaN, color: COL_DOWN });
    if (cfg.showArrows && longSignal) {
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.lime, size: "small" });
    }
    if (cfg.showArrows && shortSignal) {
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    markers,
    // alertcondition(longSignal, "Early Pivot UP") / alertcondition(shortSignal, "Early Pivot DOWN")
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Early Pivot UP", message: "[{ticker}] Early Pivot UP: koers draaide +drempel tegen downtrend in." },
  { id: "alert1", title: "Early Pivot DOWN", message: "[{ticker}] Early Pivot DOWN: koers draaide -drempel tegen uptrend in." }
];
var EarlyPivotAlertV1a = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EarlyPivotAlertV1a,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
