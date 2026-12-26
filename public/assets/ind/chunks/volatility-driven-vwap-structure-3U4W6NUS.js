import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-driven-vwap-structure.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  vwapLengthInput: 200,
  structureMultInput: 1.5,
  atrLength: 14,
  showBand1: true,
  showBand2: true,
  bandMult1: 1,
  bandMult2: 2,
  bullColorInput: "#00e676",
  bearColorInput: "#f23645"
};
var inputConfig = [
  { id: "vwapLengthInput", type: "int", title: "Rolling VWAP Length", defval: 200, min: 1 },
  { id: "structureMultInput", type: "float", title: "Structure Multiplier", defval: 1.5, min: 0.1, step: 0.1 },
  { id: "atrLength", type: "int", title: "Volatility Length", defval: 14, min: 1 },
  { id: "showBand1", type: "bool", title: "Show Band 1", defval: true },
  { id: "showBand2", type: "bool", title: "Show Band 2", defval: true },
  { id: "bandMult1", type: "float", title: "Band 1 Multiplier", defval: 1, step: 0.1 },
  { id: "bandMult2", type: "float", title: "Band 2 Multiplier", defval: 2, step: 0.1 },
  { id: "bullColorInput", type: "color", title: "Bullish Color", defval: "#00e676" },
  { id: "bearColorInput", type: "color", title: "Bearish Color", defval: "#f23645" }
];
var plotConfig = [
  { id: "plot0", title: "VWAP Structure Mean", color: "#00e676", lineWidth: 3 },
  { id: "plot1", title: "Reversal Anchored VWAP", color: "#00e676", lineWidth: 2 },
  { id: "plot2", title: "Anchored VWAP Upper 1", color: "#00e676", lineWidth: 1 },
  { id: "plot3", title: "Anchored VWAP Lower 1", color: "#00e676", lineWidth: 1 },
  { id: "plot4", title: "Anchored VWAP Upper 2", color: "#00e676", lineWidth: 1 },
  { id: "plot5", title: "Anchored VWAP Lower 2", color: "#00e676", lineWidth: 1 }
];
var metadata = {
  title: "Volatility-Driven VWAP Structure",
  shortTitle: "VD VWAP Structure",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var ne = (a, b) => Math.abs(a - b) > 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var div = (a, b) => b === 0 ? NaN : a / b;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { vwapLengthInput, structureMultInput, atrLength, showBand1, showBand2, bandMult1, bandMult2 } = cfg;
  const shades = (col) => ({
    0: String(color.new(col, 0)),
    30: String(color.new(col, 30)),
    55: String(color.new(col, 55)),
    92: String(color.new(col, 92)),
    95: String(color.new(col, 95))
  });
  const bullShades = shades(cfg.bullColorInput);
  const bearShades = shades(cfg.bearColorInput);
  const le = (a, b) => ge(b, a);
  const flags = new Array(11).fill(false);
  return {
    init() {
      const sumPV = taStep.sum();
      const sumV = taStep.sum();
      const atrFast = taStep.atr(atrLength);
      const atrSlow = taStep.atr(atrLength * 4);
      const atrMean = taStep.sma();
      const atrDev = taStep.stdev();
      const s = {
        sumPV,
        sumV,
        atrFast,
        atrSlow,
        atrMean,
        atrDev,
        mid: [],
        anchored: [],
        plots: Array.from({ length: 6 }, () => []),
        fill1: [],
        fill2: [],
        flags: Array.from({ length: 11 }, () => []),
        times: Array.from({ length: 11 }, () => []),
        steps: [sumPV, sumV, atrFast, atrSlow, atrMean, atrDev],
        vars: { structureUpper: NaN, structureLower: NaN, dir: 0, anchorSumPV: NaN, anchorSumV: NaN, anchorSumP2V: NaN },
        lists: [],
        series: []
      };
      s.lists = [...s.times];
      s.series = [s.mid, s.anchored, ...s.plots, s.fill1, s.fill2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const src = (b.high + b.low + b.close) / 3;
      const vol = b.volume ?? NaN;
      const rollingVwap = div(s.sumPV.step(src * vol, vwapLengthInput), s.sumV.step(vol, vwapLengthInput));
      const atrFast = s.atrFast.step(b.high, b.low, b.close);
      const atrSlow = s.atrSlow.step(b.high, b.low, b.close);
      const atrMean = s.atrMean.step(atrFast, vwapLengthInput * 4);
      const atrDev = s.atrDev.step(atrFast, vwapLengthInput * 4);
      const atrZ = ne(atrDev, 0) ? div(atrFast - atrMean, atrDev) : 0;
      const atrZClamped = Math.max(Math.min(atrZ, 3), -3);
      const volRatio = ne(atrSlow, 0) ? div(atrFast, atrSlow) : 1;
      const sigmoidInput = 4 * (volRatio - 1) + 0.75 * atrZClamped;
      const sigmoid = 1 / (1 + Math.exp(-sigmoidInput));
      const adaptiveVolMult = 0.5 + sigmoid * 1.5;
      const structureStep = atrFast * structureMultInput * adaptiveVolMult;
      const vw = rollingVwap;
      const prevDir = v.dir;
      const structureReady = !isNaN(vw) && !isNaN(structureStep) && gt(structureStep, 0);
      if (structureReady) {
        if (isNaN(v.structureUpper)) {
          v.structureUpper = vw;
          v.structureLower = vw - structureStep;
          v.dir = 1;
        } else {
          const upsideExpansion = vw - (v.structureUpper + structureStep);
          const downsideExpansion = v.structureLower - structureStep - vw;
          const expandsHigher = gt(upsideExpansion, 0);
          const expandsLower = gt(downsideExpansion, 0);
          const nextDirection = expandsHigher ? 1 : expandsLower ? -1 : v.dir;
          if (expandsHigher || expandsLower) {
            const referenceLevel = nextDirection === 1 ? v.structureUpper : v.structureLower;
            const travelDistance = Math.abs(vw - referenceLevel);
            const transitionSteps = Math.floor(div(travelDistance, structureStep));
            if (nextDirection === 1) {
              v.structureLower = v.structureUpper + (transitionSteps - 1) * structureStep;
              v.structureUpper = v.structureUpper + transitionSteps * structureStep;
            } else {
              v.structureUpper = v.structureLower - (transitionSteps - 1) * structureStep;
              v.structureLower = v.structureLower - transitionSteps * structureStep;
            }
            v.dir = nextDirection;
          }
        }
      }
      const mid = (v.structureUpper + v.structureLower) / 2;
      s.mid[i] = mid;
      const direction = v.dir;
      const isReversed = i > 0 && direction - prevDir !== 0;
      if (isReversed || isNaN(v.anchorSumPV)) {
        v.anchorSumPV = src * vol;
        v.anchorSumV = vol;
        v.anchorSumP2V = src * src * vol;
      } else {
        v.anchorSumPV += src * vol;
        v.anchorSumV += vol;
        v.anchorSumP2V += src * src * vol;
      }
      const vwapA = ne(v.anchorSumV, 0) ? v.anchorSumPV / v.anchorSumV : NaN;
      const anchoredVar = ne(v.anchorSumV, 0) ? v.anchorSumP2V / v.anchorSumV - Math.pow(vwapA, 2) : NaN;
      const dev = !isNaN(anchoredVar) ? Math.sqrt(Math.max(anchoredVar, 0)) : NaN;
      s.anchored[i] = vwapA;
      const sh = direction === 1 ? bullShades : bearShades;
      s.plots[0][i] = { time, value: mid, color: direction === 1 ? cfg.bullColorInput : cfg.bearColorInput };
      s.plots[1][i] = { time, value: vwapA, color: sh[0] };
      s.plots[2][i] = { time, value: !showBand1 ? NaN : vwapA + dev * bandMult1, color: sh[30] };
      s.plots[3][i] = { time, value: !showBand1 ? NaN : vwapA - dev * bandMult1, color: sh[30] };
      s.plots[4][i] = { time, value: !showBand2 ? NaN : vwapA + dev * bandMult2, color: sh[55] };
      s.plots[5][i] = { time, value: !showBand2 ? NaN : vwapA - dev * bandMult2, color: sh[55] };
      s.fill1[i] = sh[92];
      s.fill2[i] = sh[95];
      const c = b.close;
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const pa = i > 0 ? s.anchored[i - 1] : NaN;
      const pm = i > 0 ? s.mid[i - 1] : NaN;
      flags[0] = isReversed && direction === 1;
      flags[1] = isReversed && direction === -1;
      flags[2] = isReversed;
      flags[3] = c > vwapA && pc <= pa;
      flags[4] = c < vwapA && pc >= pa;
      flags[5] = c > mid && pc <= pm;
      flags[6] = c < mid && pc >= pm;
      flags[7] = ge(b.high, vwapA + 1 * dev * bandMult1);
      flags[8] = le(b.low, vwapA + -1 * dev * bandMult1);
      flags[9] = ge(b.high, vwapA + 1 * dev * bandMult2);
      flags[10] = le(b.low, vwapA + -1 * dev * bandMult2);
      for (let k = 0; k < 11; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.plots[5].slice()
        },
        fills: [
          { plot1: "plot2", plot2: "plot3", colors: s.fill1.slice() },
          { plot1: "plot4", plot2: "plot5", colors: s.fill2.slice() }
        ],
        markers: [],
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
  { id: "alert0", title: "Bullish VWAP Structure Shift", message: "Volatility-Driven VWAP Structure shifted bullish." },
  { id: "alert1", title: "Bearish VWAP Structure Shift", message: "Volatility-Driven VWAP Structure shifted bearish." },
  { id: "alert2", title: "Any VWAP Structure Reversal", message: "VWAP structure reversal detected." },
  { id: "alert3", title: "Close Crossed Above Anchored VWAP", message: "Price crossed above the reversal-anchored VWAP." },
  { id: "alert4", title: "Close Crossed Below Anchored VWAP", message: "Price crossed below the reversal-anchored VWAP." },
  { id: "alert5", title: "Close Crossed Above VWAP Structure Mean", message: "Price crossed above the VWAP structure mean." },
  { id: "alert6", title: "Close Crossed Below VWAP Structure Mean", message: "Price crossed below the VWAP structure mean." },
  { id: "alert7", title: "Price Touched Upper Band 1", message: "Price touched the first upper anchored VWAP deviation band." },
  { id: "alert8", title: "Price Touched Lower Band 1", message: "Price touched the first lower anchored VWAP deviation band." },
  { id: "alert9", title: "Price Touched Upper Band 2", message: "Price touched the second upper anchored VWAP deviation band." },
  { id: "alert10", title: "Price Touched Lower Band 2", message: "Price touched the second lower anchored VWAP deviation band." }
];
var VolatilityDrivenVWAPStructure = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolatilityDrivenVWAPStructure,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
