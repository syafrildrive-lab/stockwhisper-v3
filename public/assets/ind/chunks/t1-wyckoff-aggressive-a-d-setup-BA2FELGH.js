import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/t1-wyckoff-aggressive-a-d-setup.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  volLen: 20,
  signalOption: "Reversal",
  slopeLen: 10,
  rangeLen: 20,
  wickThresh: 0.4,
  closeThresh: 0.3,
  breakoutLookback: 20,
  structureLookback: 10
};
var inputConfig = [
  { id: "volLen", type: "int", title: "Volume MA Length", defval: 20 },
  { id: "signalOption", type: "string", title: "Signal Options", defval: "Reversal", options: ["Reversal", "Trend Following"] },
  { id: "slopeLen", type: "int", title: "Linear Reg Slope Length", defval: 10 },
  { id: "rangeLen", type: "int", title: "Candle Range MA Length", defval: 20 },
  { id: "wickThresh", type: "float", title: "Wick % of Candle", defval: 0.4 },
  { id: "closeThresh", type: "float", title: "Close Near Low Threshold (0-1)", defval: 0.3 },
  { id: "breakoutLookback", type: "int", title: "Breakout Lookback High", defval: 20 },
  { id: "structureLookback", type: "int", title: "Structure Threshold Lookback", defval: 10 }
];
var plotConfig = [];
var metadata = {
  title: "[Teyo69] T1 Wyckoff Aggressive A/D Setup",
  shortTitle: "[Teyo69] T1 Wyckoff Aggressive A/D Setup",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var LinregPair = class {
  len;
  values = [];
  pending = NaN;
  stepped = false;
  /** The offset 1 value of the last step */
  offset1 = NaN;
  constructor(length) {
    taStep.linreg(length, 0);
    this.len = Math.floor(length);
  }
  /** The offset 0 value of the current bar (the offset 1 value in `offset1`) */
  step(value) {
    this.stepped = true;
    this.pending = value;
    this.offset1 = NaN;
    const len = this.len;
    const values = this.values;
    const base = values.length - (len - 1);
    if (base < 0)
      return NaN;
    for (let j = 0; j < len - 1; j++)
      if (isNaN(values[base + j]))
        return NaN;
    if (isNaN(value))
      return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = j === len - 1 ? value : values[base + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    this.offset1 = intercept + slope * (len - 1 - 1);
    return intercept + slope * (len - 1 - 0);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
var prev = (a, i) => i > 0 ? a[i - 1] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const trend = cfg.signalOption === "Trend Following";
  const reversal = cfg.signalOption === "Reversal";
  const sbp1Mult = trend ? cfg.structureLookback * 1.5 : cfg.structureLookback * 1;
  const bgRising = String(color.new(color.green, 85));
  const bgFalling = String(color.new(color.red, 85));
  return {
    init() {
      const s = {
        volSma: taStep.sma(),
        rangeSma: taStep.sma(),
        lin: new LinregPair(cfg.slopeLen),
        lo10: new WindowExtreme(true, 10),
        hi10: new WindowExtreme(false, 10),
        hiClose: new WindowExtreme(false, cfg.breakoutLookback),
        loClose: new WindowExtreme(true, cfg.breakoutLookback),
        sinceSc: taStep.barssince(),
        sinceBullAr: taStep.barssince(),
        sinceBc: taStep.barssince(),
        sinceBearAr: taStep.barssince(),
        lowest10: [],
        highest10: [],
        highestClose: [],
        lowestClose: [],
        markers: [],
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [
        s.volSma,
        s.rangeSma,
        s.lin,
        s.lo10,
        s.hi10,
        s.hiClose,
        s.loClose,
        s.sinceSc,
        s.sinceBullAr,
        s.sinceBc,
        s.sinceBearAr
      ];
      s.lists = [s.markers, s.bgColors];
      s.series = [s.lowest10, s.highest10, s.highestClose, s.lowestClose];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const vol = b.volume === void 0 || b.volume === null ? NaN : b.volume;
      const candleRange = b.high - b.low;
      const volSMA = s.volSma.step(vol, cfg.volLen);
      const rangeSMA = s.rangeSma.step(candleRange, cfg.rangeLen);
      const lin0 = s.lin.step(b.close);
      const lin1 = s.lin.offset1;
      s.lowest10[i] = s.lo10.step(b.low);
      s.highest10[i] = s.hi10.step(b.high);
      s.highestClose[i] = s.hiClose.step(b.close);
      s.lowestClose[i] = s.loClose.step(b.close);
      const fallingSlope = lt(lin0, lin1);
      const risingSlope = gt(lin0, lin1);
      const volSpike = gt(vol, volSMA);
      const makesNewLow = lt(b.low, prev(s.lowest10, i));
      const makesNewHigh = gt(b.high, prev(s.highest10, i));
      const closeNearLow = lt((b.close - b.low) / candleRange, cfg.closeThresh);
      const closeNearHigh = lt((b.high - b.close) / candleRange, cfg.closeThresh);
      const hasLowerWick = gt(b.open - b.low, candleRange * cfg.wickThresh);
      const hasUpperWick = gt(b.high - b.open, candleRange * cfg.wickThresh);
      const isWideRange = gt(candleRange, rangeSMA * 1.3);
      const breaksStructure = gt(b.close, prev(s.highestClose, i));
      const breaksStructureLow = lt(b.close, prev(s.lowestClose, i));
      const sellingClimax = makesNewLow && volSpike && closeNearLow && isWideRange && hasLowerWick && fallingSlope;
      const buyingClimax = makesNewHigh && volSpike && closeNearHigh && isWideRange && hasUpperWick && risingSlope;
      const bullishAr = isWideRange && closeNearHigh && volSpike && fallingSlope;
      const bearishAr = isWideRange && closeNearLow && volSpike && risingSlope;
      const sos = isWideRange && closeNearHigh && volSpike && breaksStructure;
      const sow = isWideRange && closeNearLow && volSpike && breaksStructureLow;
      const bullP1 = le(s.sinceSc.step(sellingClimax ? 1 : 0), sbp1Mult);
      const bullP2 = le(s.sinceBullAr.step(bullishAr ? 1 : 0), cfg.structureLookback);
      const bearP1 = le(s.sinceBc.step(buyingClimax ? 1 : 0), sbp1Mult);
      const bearP2 = le(s.sinceBearAr.step(bearishAr ? 1 : 0), cfg.structureLookback);
      const agWsBull = reversal ? bullP1 && bullishAr : trend ? bullP1 && bullP2 && sos : false;
      const agWsBear = reversal ? bearP1 && bearishAr : trend ? bearP1 && bearP2 && sow : false;
      if (risingSlope)
        s.bgColors.push({ time: t, color: bgRising });
      if (fallingSlope)
        s.bgColors.push({ time: t, color: bgFalling });
      if (agWsBull) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "Long",
          textColor: color.white,
          id: "shape0"
        });
      }
      if (agWsBear) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: color.red,
          text: "Short",
          textColor: color.white,
          id: "shape1"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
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
var T1WyckoffAggressiveADSetup = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  T1WyckoffAggressiveADSetup,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
