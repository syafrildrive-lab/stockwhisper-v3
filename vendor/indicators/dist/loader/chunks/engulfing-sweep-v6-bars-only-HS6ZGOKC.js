import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/engulfing-sweep-v6-bars-only.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  enableBullish: true,
  enableBearish: true,
  minBodySize: 0,
  requireConfirmation: true,
  bullColor: color.lime,
  bearColor: color.red
};
var inputConfig = [
  { id: "enableBullish", type: "bool", title: "Bullish Engulfing + Low Sweep", defval: true },
  { id: "enableBearish", type: "bool", title: "Bearish Engulfing + High Sweep", defval: true },
  { id: "minBodySize", type: "float", title: "Min candle body size (0 = any size)", defval: 0, min: 0, max: 1, step: 0.05 },
  { id: "requireConfirmation", type: "bool", title: "Require next candle confirmation", defval: true },
  { id: "bullColor", type: "color", title: "Bullish color", defval: color.lime },
  { id: "bearColor", type: "color", title: "Bearish color", defval: color.red }
];
var plotConfig = [];
var metadata = {
  title: "Engulfing + Sweep (Confirmed Only) v6 \u2014 bars only",
  shortTitle: "Engulfing + Sweep (Confirmed Only) v6 \u2014 bars only",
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
  const bullEngulf = new Array(n).fill(false);
  const bearEngulf = new Array(n).fill(false);
  for (let i = 1; i < n; i++) {
    const b = bars[i];
    const p = bars[i - 1];
    const valid = !isNaN(p.open) && !isNaN(p.close);
    const body2 = Math.abs(b.close - b.open);
    const range2 = b.high - b.low;
    const body2OK = le(cfg.minBodySize, 0) || gt(range2, 0) && ge(body2 / range2, cfg.minBodySize);
    const bullPrev = gt(p.close, p.open);
    const bearPrev = lt(p.close, p.open);
    const bullNow = gt(b.close, b.open);
    const bearNow = lt(b.close, b.open);
    const bullEngulfBody = gt(b.close, Math.max(p.open, p.close));
    const bearEngulfBody = lt(b.close, Math.min(p.open, p.close));
    const sweepPrevLow = lt(b.low, p.low);
    const sweepPrevHigh = gt(b.high, p.high);
    bullEngulf[i] = cfg.enableBullish && valid && bullNow && bullEngulfBody && sweepPrevLow && bearPrev && body2OK;
    bearEngulf[i] = cfg.enableBearish && valid && bearNow && bearEngulfBody && sweepPrevHigh && bullPrev && body2OK;
  }
  const barColors = [];
  const bullFlags = new Array(n).fill(false);
  const bearFlags = new Array(n).fill(false);
  for (let i = 2; i < n; i++) {
    const b = bars[i];
    const confirmationBull = barIsConfirmed(i) && (cfg.requireConfirmation ? gt(b.close, b.open) : true);
    const confirmationBear = barIsConfirmed(i) && (cfg.requireConfirmation ? lt(b.close, b.open) : true);
    const any = cfg.enableBullish || cfg.enableBearish;
    const bullSignal = bullEngulf[i - 1] && confirmationBull && any;
    const bearSignal = bearEngulf[i - 1] && confirmationBear && any;
    bullFlags[i] = bullSignal;
    bearFlags[i] = bearSignal;
    if (bullSignal)
      barColors.push({ time: bars[i - 1].time, color: cfg.bullColor });
    else if (bearSignal)
      barColors.push({ time: bars[i - 1].time, color: cfg.bearColor });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors,
    // alertcondition(bullSignal, ...) / alertcondition(bearSignal, ...)
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Confirmed Bullish Engulfing + Low Sweep", message: "Confirmed Bullish Engulfing + Low Sweep on {{ticker}} @ {{interval}}" },
  { id: "alert1", title: "Confirmed Bearish Engulfing + High Sweep", message: "Confirmed Bearish Engulfing + High Sweep on {{ticker}} @ {{interval}}" }
];
var EngulfingSweepV6BarsOnly = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EngulfingSweepV6BarsOnly,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
