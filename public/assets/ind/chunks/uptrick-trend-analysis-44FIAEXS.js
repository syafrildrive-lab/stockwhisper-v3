import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/uptrick-trend-analysis.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastInput: 12,
  slowInput: 26,
  signalInput: 9,
  emaPeriod: 20,
  slopeLookback: 5,
  lineWidth: 2,
  shadowTransparency: 80,
  calculateDivergence: true
};
var inputConfig = [
  { id: "fastInput", type: "int", title: "Fast EMA Period", defval: 12, min: 1 },
  { id: "slowInput", type: "int", title: "Slow EMA Period", defval: 26, min: 1 },
  { id: "signalInput", type: "int", title: "Signal Line Period", defval: 9, min: 1 },
  { id: "emaPeriod", type: "int", title: "EMA Period for Trend", defval: 20, min: 1 },
  { id: "slopeLookback", type: "int", title: "Slope Lookback Period", defval: 5, min: 1 },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, max: 5 },
  { id: "shadowTransparency", type: "int", title: "Shadow Transparency (%)", defval: 80, min: 0, max: 100 },
  { id: "calculateDivergence", type: "bool", title: "Calculate Divergence", defval: true }
];
var BULLISH = "#5cf3da";
var BEARISH = "#b72cc7";
var SHADOW_BULL = color.rgb(90, 242, 217);
var SHADOW_BEAR = color.rgb(188, 44, 203);
var plotConfig = [
  { id: "plot0", title: "Regular Bullish", color: BULLISH, lineWidth: 2 },
  { id: "plot1", title: "Regular Bearish", color: BEARISH, lineWidth: 2 },
  { id: "plot2", title: "MACD Line", color: BULLISH, lineWidth: 2 },
  { id: "plot3", title: "Signal Line", color: color.orange, lineWidth: 2 },
  { id: "plot4", title: "MACD Shadows", color: String(color.new(SHADOW_BULL, 80)), lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "Uptrick: Trend Analysis",
  shortTitle: "Uptrick: Trend Analysis",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lookbackRight = 5;
  const lookbackLeft = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const fadeSteps = 1e3;
  const shadowBull = String(color.new(SHADOW_BULL, cfg.shadowTransparency));
  const shadowBear = String(color.new(SHADOW_BEAR, cfg.shadowTransparency));
  return {
    init() {
      const s = {
        fast: taStep.ema(cfg.fastInput),
        slow: taStep.ema(cfg.slowInput),
        sig: taStep.ema(cfg.signalInput),
        pl: new PivotStep(lookbackLeft, lookbackRight, false),
        ph: new PivotStep(lookbackLeft, lookbackRight, true),
        macd: [],
        plFound: [],
        phFound: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { plMacd: [], plLow: [], phMacd: [], phHigh: [], plCalls: NaN, phCalls: NaN, sinceBull: NaN, sinceBear: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.sig, ...cfg.calculateDivergence ? [s.pl, s.ph] : []];
      s.lists = [s.plot0, s.plot1, s.markers, s.barColors, ...s.times];
      s.series = [s.macd, s.plFound, s.phFound, s.plot2, s.plot3, s.plot4, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const fastMA = s.fast.step(b.close);
      const slowMA = s.slow.step(b.close);
      const macd = fastMA - slowMA;
      s.macd[i] = macd;
      const signal = s.sig.step(macd);
      const m = i - lookbackRight >= 0 ? s.macd[i - lookbackRight] : NaN;
      let plFound = false;
      let phFound = false;
      let bullCond = false;
      let bearCond = false;
      if (cfg.calculateDivergence) {
        const lowLbr = i - lookbackRight >= 0 ? bars[i - lookbackRight].low : NaN;
        const highLbr = i - lookbackRight >= 0 ? bars[i - lookbackRight].high : NaN;
        plFound = !isNaN(s.pl.step(i, macd));
        if (plFound) {
          v.plMacd = pushed(v.plMacd, m);
          v.plLow = pushed(v.plLow, lowLbr);
        }
        let macdHL = false;
        if (gt(m, second(v.plMacd))) {
          if (i > 0 && s.plFound[i - 1])
            v.plCalls = 0;
          else if (!isNaN(v.plCalls))
            v.plCalls++;
          macdHL = rangeLower <= v.plCalls && v.plCalls <= rangeUpper;
        }
        const priceLL = lt(lowLbr, second(v.plLow));
        bullCond = priceLL && macdHL && plFound;
        phFound = !isNaN(s.ph.step(i, macd));
        if (phFound) {
          v.phMacd = pushed(v.phMacd, m);
          v.phHigh = pushed(v.phHigh, highLbr);
        }
        let macdLH = false;
        if (lt(m, second(v.phMacd))) {
          if (i > 0 && s.phFound[i - 1])
            v.phCalls = 0;
          else if (!isNaN(v.phCalls))
            v.phCalls++;
          macdLH = rangeLower <= v.phCalls && v.phCalls <= rangeUpper;
        }
        const priceHH = gt(highLbr, second(v.phHigh));
        bearCond = priceHH && macdLH && phFound;
      }
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      if (i - lookbackRight >= 0) {
        const tb = barTime(bars, i - lookbackRight);
        s.plot0.push({ time: tb, value: plFound ? m : NaN, color: bullCond ? BULLISH : "transparent" });
        s.plot1.push({ time: tb, value: phFound ? m : NaN, color: bearCond ? BEARISH : "transparent" });
        if (!isNaN(m)) {
          if (bullCond) {
            s.markers.push({ time: tb, position: "atPriceBottom", price: m, shape: "labelUp", color: BULLISH, text: " Bull ", textColor: color.white });
            s.markers.push({ time: tb, position: "belowBar", shape: "labelUp", color: BULLISH, text: " Bull ", textColor: color.white, forceOverlay: true });
          }
          if (bearCond) {
            s.markers.push({ time: tb, position: "atPriceTop", price: m, shape: "labelDown", color: BEARISH, text: " Bear ", textColor: color.white });
            s.markers.push({ time: tb, position: "aboveBar", shape: "labelDown", color: BEARISH, text: " Bear ", textColor: color.white, forceOverlay: true });
          }
        }
      }
      const up = gt(macd, signal);
      s.plot2[i] = { time: t, value: macd, color: up ? BULLISH : BEARISH };
      s.plot3[i] = { time: t, value: signal, color: color.orange };
      s.plot4[i] = { time: t, value: macd, color: up ? shadowBull : shadowBear };
      const sinceBull = bullCond ? 0 : isNaN(v.sinceBull) ? NaN : v.sinceBull + 1;
      const sinceBear = bearCond ? 0 : isNaN(v.sinceBear) ? NaN : v.sinceBear + 1;
      v.sinceBull = sinceBull;
      v.sinceBear = sinceBear;
      let c = null;
      if (!isNaN(sinceBull) && (isNaN(sinceBear) || sinceBull < sinceBear) && sinceBull < fadeSteps) {
        const intensity = (fadeSteps - sinceBull) / fadeSteps;
        c = String(color.new(BULLISH, 100 - Math.trunc(intensity * 100)));
      } else if (!isNaN(sinceBear) && (isNaN(sinceBull) || sinceBear < sinceBull) && sinceBear < fadeSteps) {
        const intensity = (fadeSteps - sinceBear) / fadeSteps;
        c = String(color.new(BEARISH, 100 - Math.trunc(intensity * 100)));
      }
      if (c !== null)
        s.barColors.push({ time: t, color: c });
      s.flags[0][i] = bullCond;
      s.flags[1][i] = bearCond;
      if (bullCond)
        s.times[0].push(t);
      if (bearCond)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        hlines: [
          { value: -1, options: { title: "Oversold", color: BEARISH, linestyle: "solid", linewidth: 1 } },
          { value: 1, options: { title: "Overbought", color: BULLISH, linestyle: "solid", linewidth: 1 } },
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dotted", linewidth: 1 } }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  {
    id: "alert0",
    title: "Regular Bullish Divergence",
    message: "Found a new Regular Bullish Divergence, `Pivot Lookback Right` number of bars to the left of the current bar."
  },
  {
    id: "alert1",
    title: "Regular Bearish Divergence",
    message: "Found a new Regular Bearish Divergence, `Pivot Lookback Right` number of bars to the left of the current bar."
  }
];
var UptrickTrendAnalysis = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  UptrickTrendAnalysis,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
