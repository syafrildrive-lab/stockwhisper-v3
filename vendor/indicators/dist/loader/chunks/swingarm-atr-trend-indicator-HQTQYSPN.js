import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/swingarm-atr-trend-indicator.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "cross over Fib1", message: "Price crossed below Fib1 level in long trend" },
  { id: "alert1", title: "cross over Fib2", message: "Price crossed below Fib2 level in long trend" },
  { id: "alert2", title: "cross over Fib3", message: "Price crossed below Fib3 level in long trend" },
  { id: "alert3", title: "cross under Fib1", message: "Price crossed above Fib1 level in short trend" },
  { id: "alert4", title: "cross under Fib2", message: "Price crossed above Fib2 level in short trend" },
  { id: "alert5", title: "cross under Fib3", message: "Price crossed above Fib3 level in short trend" },
  { id: "alert6", title: "Stop Line Change", message: "Stop Line Change" }
];
var defaultInputs = {
  trailType: "modified",
  atrPeriod: 28,
  atrFactor: 5,
  showFibEntries: true
};
var inputConfig = [
  { id: "trailType", type: "string", title: "Trailtype", defval: "modified", options: ["modified", "unmodified"] },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 28 },
  { id: "atrFactor", type: "int", title: "ATR Factor", defval: 5 },
  { id: "showFibEntries", type: "bool", title: "Show Fib Entries?", defval: true }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var LIME = "#00E676";
var FUCHSIA = "#E040FB";
var BLACK = "#363A45";
var YELLOW = "#FFEB3B";
var PURPLE = "#9C27B0";
var plotConfig = [
  { id: "plot0", title: "Trailingstop", color: GREEN, lineWidth: 1 },
  { id: "plot1", title: "Extremum", color: LIME, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Fib 1", color: BLACK, lineWidth: 1 },
  { id: "plot3", title: "Fib 2", color: BLACK, lineWidth: 1 },
  { id: "plot4", title: "Fib 3", color: BLACK, lineWidth: 1 },
  { id: "plot5", title: "l100", color: BLACK, lineWidth: 1 }
];
var metadata = {
  title: "Blackflag FTS",
  shortTitle: "Blackflag FTS",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var max = (...v) => v.some((x) => isNaN(x)) ? NaN : Math.max(...v);
var min = (...v) => v.some((x) => isNaN(x)) ? NaN : Math.min(...v);
var nz = (x, r = 0) => isNaN(x) ? r : x;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const k = [1, 1.5, 2];
  const fibLevels = [61.8, 78.6, 88.6];
  return {
    init() {
      const rangeSma = taStep.sma();
      const atrSma = taStep.sma();
      const under = [0, 1, 2].map(() => taStep.crossunder());
      const over = [0, 1, 2].map(() => taStep.crossover());
      const s = {
        rangeSma,
        atrSma,
        under,
        over,
        fibs: [[], [], []],
        long: [],
        fixed: [],
        plots: [[], [], [], [], [], []],
        fillColors: [[], [], []],
        markers: [],
        flags: Array.from({ length: 7 }, () => []),
        times: Array.from({ length: 7 }, () => []),
        steps: [rangeSma, atrSma, ...under, ...over],
        vars: { wild: NaN, trendUpPrev: NaN, trendDownPrev: NaN, trendPrev: NaN, exPrev: NaN, lastF1: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.fibs, s.long, s.fixed, ...s.plots, ...s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const h = b.high;
      const l = b.low;
      const c = b.close;
      const hPrev = i > 0 ? bars[i - 1].high : NaN;
      const lPrev = i > 0 ? bars[i - 1].low : NaN;
      const cPrev = i > 0 ? bars[i - 1].close : NaN;
      const rangeSma = s.rangeSma.step(h - l, cfg.atrPeriod);
      let trueRange;
      if (cfg.trailType === "modified") {
        const hiLo = min(h - l, 1.5 * nz(rangeSma));
        const hRef = le(l, hPrev) ? h - cPrev : h - cPrev - 0.5 * (l - hPrev);
        const lRef = ge(h, lPrev) ? cPrev - l : cPrev - l - 0.5 * (lPrev - h);
        trueRange = max(hiLo, hRef, lRef);
      } else {
        trueRange = max(h - l, Math.abs(h - cPrev), Math.abs(l - cPrev));
      }
      v.wild = nz(v.wild) + (trueRange - nz(v.wild)) / cfg.atrPeriod;
      const loss = cfg.atrFactor * v.wild;
      const up = c - loss;
      const dn = c + loss;
      const trendUp = gt(cPrev, v.trendUpPrev) ? max(up, v.trendUpPrev) : up;
      const trendDown = lt(cPrev, v.trendDownPrev) ? min(dn, v.trendDownPrev) : dn;
      const t = gt(c, v.trendDownPrev) ? 1 : lt(c, v.trendUpPrev) ? -1 : nz(v.trendPrev, 1);
      const trail = t === 1 ? trendUp : trendDown;
      const crossUp = t > 0 && v.trendPrev <= 0;
      const crossDown = t < 0 && v.trendPrev >= 0;
      const ex = crossUp ? h : crossDown ? l : t === 1 ? max(v.exPrev, h) : t === -1 ? min(v.exPrev, l) : v.exPrev;
      v.trendUpPrev = trendUp;
      v.trendDownPrev = trendDown;
      v.trendPrev = t;
      v.exPrev = ex;
      const f = fibLevels.map((p2) => ex + (trail - ex) * p2 / 100);
      const l100 = trail + 0;
      const long = t === 1;
      s.long[i] = long;
      const p = s.plots;
      p[0][i] = { time, value: fin(trail), color: long ? GREEN : RED };
      p[1][i] = { time, value: fin(ex), color: long ? LIME : FUCHSIA };
      for (let j = 0; j < 3; j++)
        p[2 + j][i] = { time, value: fin(f[j]) };
      p[5][i] = { time, value: fin(l100) };
      s.fillColors[0][i] = long ? GREEN : RED;
      s.fillColors[1][i] = long ? "rgba(76, 175, 80, 0.3)" : "rgba(255, 82, 82, 0.3)";
      s.fillColors[2][i] = long ? "rgba(76, 175, 80, 0.4)" : "rgba(255, 82, 82, 0.4)";
      const under = [];
      const over = [];
      for (let j = 0; j < 3; j++) {
        const fPrev = i > 0 ? s.fibs[j][i - 1] : NaN;
        under.push(s.under[j].step(c, fPrev));
        over.push(s.over[j].step(c, fPrev));
        s.fibs[j][i] = f[j];
      }
      const atr = s.atrSma.step(trueRange, 14);
      const longPrev = i > 0 && s.long[i - 1];
      if (i >= 1 && cfg.showFibEntries) {
        for (let j = 0; j < 3; j++) {
          const y = l - k[j] * atr;
          if (longPrev && under[j] && !isNaN(y) && y !== 0) {
            s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: YELLOW, size: "tiny", id: `shape${j}` });
          }
        }
        for (let j = 0; j < 3; j++) {
          const y = h + k[j] * atr;
          if (!longPrev && over[j] && !isNaN(y) && y !== 0) {
            s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: PURPLE, size: "tiny", id: `shape${j + 3}` });
          }
        }
      }
      const flags = [];
      for (let j = 0; j < 3; j++)
        flags.push(i > 0 && longPrev && under[j]);
      for (let j = 0; j < 3; j++)
        flags.push(i > 0 && !longPrev && over[j]);
      if (!isNaN(f[0]))
        v.lastF1 = f[0];
      const fixed = v.lastF1;
      s.fixed[i] = fixed;
      const fixedPrev = i > 0 ? s.fixed[i - 1] : NaN;
      flags.push(i > 0 && !isNaN(fixed) && !isNaN(fixedPrev) && !(Math.abs(fixed - fixedPrev) <= EPS));
      for (let j = 0; j < 7; j++) {
        s.flags[j][i] = flags[j];
        if (flags[j])
          s.times[j].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((pl, j) => {
        plots[`plot${j}`] = pl.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          { plot1: "plot2", plot2: "plot3", colors: s.fillColors[0].slice() },
          { plot1: "plot3", plot2: "plot4", colors: s.fillColors[1].slice() },
          { plot1: "plot4", plot2: "plot5", colors: s.fillColors[2].slice() }
        ],
        markers: s.markers.slice(),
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
var SwingarmAtrTrendIndicator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  createRun
};
export {
  SwingarmAtrTrendIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
