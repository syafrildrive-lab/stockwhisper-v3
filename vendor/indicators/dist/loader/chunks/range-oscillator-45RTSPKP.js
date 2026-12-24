import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/range-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  mult: 2,
  levels: 2,
  heatThresh: 1,
  strongBullish: "#09ff00",
  strongBearish: "#FF0000",
  weakBearish: color.maroon,
  weakBullish: color.green,
  transitionZone: color.blue
};
var inputConfig = [
  { id: "length", type: "int", title: "Minimum Range Length", defval: 50, min: 1, step: 1 },
  { id: "mult", type: "float", title: "Range Width Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "levels", type: "int", title: "Number of Heat Levels", defval: 2, min: 2, max: 100 },
  { id: "heatThresh", type: "int", title: "Minimum Touches per Level", defval: 1, min: 1 },
  { id: "strongBullish", type: "color", title: "Strong Bullish Color", defval: "#09ff00" },
  { id: "strongBearish", type: "color", title: "Strong Bearish Color", defval: "#FF0000" },
  { id: "weakBearish", type: "color", title: "Weak Bearish Color", defval: color.maroon },
  { id: "weakBullish", type: "color", title: "Weak Bullish Color", defval: color.green },
  { id: "transitionZone", type: "color", title: "Transition Color", defval: color.blue }
];
var plotConfig = [
  { id: "plot0", title: "Range Oscillator", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "Zero", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Range Oscillator (Zeiierman)",
  shortTitle: "Range Oscillator",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, mult, levels, heatThresh } = cfg;
  return {
    init() {
      const s = {
        atr2000: taStep.atr(2e3),
        atr200: taStep.atr(200),
        highest: taStep.highest(),
        lowest: taStep.lowest(),
        close: [],
        osc: [],
        trendDir: [],
        hi: [],
        lo: [],
        oscPlot: [],
        oscColors: [],
        zeroPlot: [],
        steps: [],
        vars: { dir: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.atr2000, s.atr200, s.highest, s.lowest];
      s.series = [s.close, s.osc, s.trendDir, s.hi, s.lo, s.oscPlot, s.oscColors, s.zeroPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const close = s.close;
      close[i] = c;
      const a2000 = s.atr2000.step(b.high, b.low, c) ?? NaN;
      const a200 = s.atr200.step(b.high, b.low, c) ?? NaN;
      const rangeATR = (isNaN(a2000) ? a200 : a2000) * mult;
      let sumWC = 0;
      let sumW = 0;
      for (let k = 0; k < length; k++) {
        const c0 = i - k >= 0 ? close[i - k] : NaN;
        const c1 = i - k - 1 >= 0 ? close[i - k - 1] : NaN;
        const w = Math.abs(c0 - c1) / c1;
        sumWC += c0 * w;
        sumW += w;
      }
      const ma = !isNaN(sumW) && sumW !== 0 ? sumWC / sumW : NaN;
      const dir = c > ma ? 1 : c < ma ? -1 : s.vars.dir;
      s.vars.dir = dir;
      s.trendDir[i] = dir;
      const osc = !isNaN(rangeATR) && rangeATR !== 0 ? 100 * (c - ma) / rangeATR : NaN;
      s.osc[i] = osc;
      const hi = s.highest.step(osc, 100) ?? NaN;
      const lo = s.lowest.step(osc, 100) ?? NaN;
      s.hi[i] = hi;
      s.lo[i] = lo;
      let heat = null;
      const rng = hi - lo;
      const step = rng > 0 ? rng / levels : NaN;
      if (!(isNaN(step) || step === 0)) {
        const weak = dir === 1 ? cfg.weakBullish : cfg.weakBearish;
        let minD = 1e10;
        for (let l = 0; l < levels; l++) {
          const lvl = lo + step * (l + 0.5);
          let cnt = 0;
          for (let j = 0; j < 100; j++) {
            const v = i - j >= 0 ? s.osc[i - j] : NaN;
            if (!(lvl - step / 2 - v > 1e-10) && lvl + step / 2 - v > 1e-10)
              cnt++;
          }
          const col = String(color.from_gradient(cnt, heatThresh, heatThresh + 10, color.new(weak, 80 - cnt), weak));
          const d = Math.abs(osc - lvl);
          if (d < minD) {
            minD = d;
            heat = col;
          }
        }
      }
      const flip = i > 0 && dir !== s.trendDir[i - 1];
      let oscColor = heat === null || flip ? cfg.transitionZone : heat;
      if (c > ma + rangeATR)
        oscColor = cfg.strongBullish;
      else if (c < ma - rangeATR)
        oscColor = cfg.strongBearish;
      s.oscPlot[i] = { time: b.time, value: osc, color: oscColor };
      s.oscColors[i] = oscColor;
      s.zeroPlot[i] = { time: b.time, value: 0 };
    },
    result(s, bars) {
      const n = bars.length;
      const none = new Array(n).fill(null);
      const zeros = new Array(n).fill(0);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.oscPlot.slice(),
          plot1: s.zeroPlot.slice()
        },
        hlines: [
          { value: 100, options: { title: "Upper Bound", color: color.gray, linestyle: "dotted" } },
          { value: 0, options: { title: "Zero", color: color.gray, linestyle: "dotted" } },
          { value: -100, options: { title: "Lower Bound", color: color.gray, linestyle: "dotted" } }
        ],
        fills: [
          // fill(osc_, zero_, ta.highest(osc, 100), 0, oscColor, color(na))
          { plot1: "plot0", plot2: "plot1", gradient: { topValue: s.hi.slice(), bottomValue: zeros, topColor: s.oscColors.slice(), bottomColor: none } },
          // fill(osc_, zero_, 0, ta.lowest(osc, 100), color(na), oscColor)
          { plot1: "plot0", plot2: "plot1", gradient: { topValue: zeros, bottomValue: s.lo.slice(), topColor: none, bottomColor: s.oscColors.slice() } }
        ]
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
var RangeOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RangeOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
