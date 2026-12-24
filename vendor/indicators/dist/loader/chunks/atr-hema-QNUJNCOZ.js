import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-hema.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  alphaL: 20,
  gammaL: 20,
  atrMult: 0.04,
  atrleng: 14,
  src: "hl2",
  colScheme: "Default",
  paint: false
};
var inputConfig = [
  { id: "alphaL", type: "int", title: "Alpha Length", defval: 20 },
  { id: "gammaL", type: "int", title: "Gamma Length", defval: 20 },
  { id: "atrMult", type: "float", title: "Neutral Zone Multiplier (ATR)", defval: 0.04, step: 0.01 },
  { id: "atrleng", type: "int", title: "ATR Length", defval: 14 },
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "colScheme", type: "string", title: "Color Scheme", defval: "Default", options: ["Default", "Modern", "Cool", "Alternate", "Bright"] },
  { id: "paint", type: "bool", title: "Colour Candles?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "HEMA", color: "#00ff73", lineWidth: 4 }
];
var metadata = {
  title: "ATR HEMA [SeerQuant]",
  shortTitle: "ATR HEMA",
  overlay: true
};
var SCHEMES = {
  Default: ["#00ff73", "#ff0040", "#606060"],
  Modern: ["#23d7e4", "#b30f61", "#707070"],
  Cool: ["#00ffcc", "#2f00ff", "#505050"],
  Alternate: ["#00ff80", "#ff6600", "#505050"],
  Bright: ["#e8ec00", "#f200fa", "#505050"]
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [bull, bear] = SCHEMES[cfg.colScheme];
  const source = barSource(cfg.src);
  const alpha = 2 / (cfg.alphaL + 1);
  const gamma = 2 / (cfg.gammaL + 1);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.atrleng);
      const s = {
        atr,
        plot0: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        barColors: [],
        steps: [atr],
        vars: { hemaPrev: NaN, bPrev: NaN, prevColor: null },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.barColors];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const src = source(bar);
      const atr = s.atr.step(bar.high, bar.low, bar.close);
      const hemaPrev = v.hemaPrev;
      const bPrev = v.bPrev;
      const nzHemaPrev = isNaN(hemaPrev) ? 0 : hemaPrev;
      const hema = (1 - alpha) * (nzHemaPrev + (isNaN(bPrev) ? src : bPrev)) + alpha * src;
      const b = (1 - gamma) * (isNaN(bPrev) ? 0 : bPrev) + gamma * (hema - nzHemaPrev);
      v.hemaPrev = hema;
      v.bPrev = b;
      const neutralThreshold = atr * cfg.atrMult;
      const hemaChange = hema - hemaPrev;
      const inNeutralZone = lt(Math.abs(hemaChange), neutralThreshold);
      const prevColorVar = v.prevColor;
      const hemaColorVar = inNeutralZone ? prevColorVar : gt(hemaChange, 0) ? bull : bear;
      const longSignal = hemaColorVar === bull && prevColorVar === bear;
      const shortSignal = hemaColorVar === bear && prevColorVar === bull;
      v.prevColor = hemaColorVar;
      s.flags[0][i] = longSignal;
      s.flags[1][i] = shortSignal;
      const t = bar.time;
      if (longSignal)
        s.times[0].push(t);
      if (shortSignal)
        s.times[1].push(t);
      if (cfg.paint && hemaColorVar !== null)
        s.barColors.push({ time: t, color: hemaColorVar });
      if (longSignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: bull,
          text: "\u{1D40B}",
          textColor: bull,
          size: "small",
          forceOverlay: true
        });
      }
      if (shortSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: bear,
          text: "\u{1D412}",
          textColor: bear,
          size: "small",
          forceOverlay: true
        });
      }
      s.plot0[i] = { time: t, value: hema, color: hemaColorVar ?? "transparent" };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(longSignal, ...) / alertcondition(shortSignal, ...)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "ATR HEMA Postive Trend", message: "ATR HEMA Bullish Signal on: {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "ATR HEMA Negative Trend", message: "ATR HEMA Bearish Signal on: {{exchange}}:{{ticker}}" }
];
var ATRHEMA = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ATRHEMA,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
