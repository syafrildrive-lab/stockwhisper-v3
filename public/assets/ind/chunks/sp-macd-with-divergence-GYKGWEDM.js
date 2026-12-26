import {
  PivotStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sp-macd-with-divergence.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  src: "close",
  enableDivergence: true
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1, group: "MACD Settings" },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 1, group: "MACD Settings" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, group: "MACD Settings" },
  { id: "src", type: "source", title: "Source", defval: "close", group: "MACD Settings" },
  {
    id: "enableDivergence",
    type: "bool",
    title: "Enable Divergence Detection",
    defval: true,
    group: "Divergence Settings",
    tooltip: "Detects regular bullish and bearish divergences on MACD"
  }
];
var plotConfig = [
  { id: "plot0", title: "MACD Line", color: color.teal, lineWidth: 2 },
  { id: "plot1", title: "Signal Line", color: color.orange, lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: color.teal, lineWidth: 1, style: "columns" },
  { id: "plot3", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot4", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" }
];
var metadata = {
  title: "SP - MACD with Divergence",
  shortTitle: "SP - MACD+",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const lookbackLeft = 5;
  const lookbackRight = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const bullColor = String(color.new(color.green, 0));
  const bearColor = String(color.new(color.red, 0));
  const textColor = color.white;
  const noneColor = String(color.new(color.white, 100));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const teal = String(color.new(color.teal, 0));
  const red = String(color.new(color.red, 0));
  const orange = String(color.new(color.orange, 0));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(cfg.fastLength);
      const slow = taStep.ema(cfg.slowLength);
      const sig = taStep.ema(cfg.signalLength);
      const pl = new PivotStep(lookbackLeft, lookbackRight, false);
      const ph = new PivotStep(lookbackLeft, lookbackRight, true);
      const s = {
        fast,
        slow,
        sig,
        pl,
        ph,
        macd: [],
        plFound: [],
        phFound: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, sig, ...cfg.enableDivergence ? [pl, ph] : []],
        vars: { plMacd: [], plLow: [], phMacd: [], phHigh: [], plCalls: NaN, phCalls: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.macd, s.plFound, s.phFound, s.plot0, s.plot1, s.plot2, s.plot3, s.plot4, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = value(b);
      const macd = s.fast.step(v) - s.slow.step(v);
      s.macd[i] = macd;
      const signal = s.sig.step(macd);
      const hist = macd - signal;
      s.plot0[i] = { time, value: fin(macd), color: teal };
      s.plot1[i] = { time, value: fin(signal), color: orange };
      s.plot2[i] = { time, value: fin(hist), color: ge(hist, 0) ? teal : red };
      const m = i - lookbackRight >= 0 ? s.macd[i - lookbackRight] : NaN;
      let bull = false;
      let bear = false;
      s.plFound[i] = false;
      s.phFound[i] = false;
      if (cfg.enableDivergence) {
        const st = s.vars;
        const lowLbr = i - lookbackRight >= 0 ? bars[i - lookbackRight].low : NaN;
        const highLbr = i - lookbackRight >= 0 ? bars[i - lookbackRight].high : NaN;
        const prevPl = i > 0 && s.plFound[i - 1];
        const prevPh = i > 0 && s.phFound[i - 1];
        const plFound = !isNaN(s.pl.step(i, macd));
        s.plFound[i] = plFound;
        if (plFound) {
          st.plMacd = pushed(st.plMacd, m);
          st.plLow = pushed(st.plLow, lowLbr);
        }
        let macdHL = false;
        if (gt(m, second(st.plMacd))) {
          if (prevPl)
            st.plCalls = 0;
          else if (!isNaN(st.plCalls))
            st.plCalls++;
          macdHL = rangeLower <= st.plCalls && st.plCalls <= rangeUpper;
        }
        const priceLL = lt(lowLbr, second(st.plLow));
        bull = priceLL && macdHL && plFound;
        const phFound = !isNaN(s.ph.step(i, macd));
        s.phFound[i] = phFound;
        if (phFound) {
          st.phMacd = pushed(st.phMacd, m);
          st.phHigh = pushed(st.phHigh, highLbr);
        }
        let macdLH = false;
        if (lt(m, second(st.phMacd))) {
          if (prevPh)
            st.phCalls = 0;
          else if (!isNaN(st.phCalls))
            st.phCalls++;
          macdLH = rangeLower <= st.phCalls && st.phCalls <= rangeUpper;
        }
        const priceHH = gt(highLbr, second(st.phHigh));
        bear = priceHH && macdLH && phFound;
      }
      if (i >= lookbackRight) {
        const backTime = bars[i - lookbackRight].time;
        s.plot3[i - lookbackRight] = { time: backTime, value: s.plFound[i] ? fin(m) : NaN, color: bull ? bullColor : noneColor };
        s.plot4[i - lookbackRight] = { time: backTime, value: s.phFound[i] ? fin(m) : NaN, color: bear ? bearColor : noneColor };
        if (Number.isFinite(m)) {
          if (bull) {
            s.markers.push({
              time: backTime,
              position: "atPriceBottom",
              price: m,
              shape: "labelUp",
              color: bullColor,
              text: " Bull ",
              textColor
            });
          }
          if (bear) {
            s.markers.push({
              time: backTime,
              position: "atPriceTop",
              price: m,
              shape: "labelDown",
              color: bearColor,
              text: " Bear ",
              textColor
            });
          }
        }
      }
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(time);
      if (bear)
        s.times[1].push(time);
    },
    copyVars: (v) => ({ ...v }),
    result(s, bars) {
      const n = bars.length;
      const lines = Math.max(0, n - lookbackRight);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: s.plot2.slice(),
          plot3: s.plot3.slice(0, lines),
          plot4: s.plot4.slice(0, lines)
        },
        markers: s.markers.slice(),
        // alertcondition(bullCond, ...) / alertcondition(bearCond, ...)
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
  { id: "alert0", title: "Regular Bullish Divergence", message: "MACD: Regular Bullish Divergence detected." },
  { id: "alert1", title: "Regular Bearish Divergence", message: "MACD: Regular Bearish Divergence detected." }
];
var SpMacdWithDivergence = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SpMacdWithDivergence,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
