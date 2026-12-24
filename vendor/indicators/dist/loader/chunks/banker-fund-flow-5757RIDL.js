import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/banker-fund-flow.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  normLength: 27,
  typicalLength: 34,
  emaLength: 13,
  entryThreshold: 25
};
var inputConfig = [
  { id: "normLength", type: "int", title: "Normalization Length", defval: 27, min: 2 },
  { id: "typicalLength", type: "int", title: "Typical Price Length", defval: 34, min: 2 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 13, min: 1 },
  { id: "entryThreshold", type: "int", title: "Entry Threshold", defval: 25, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "Banker Fund Flow Trend Oscillator",
  shortTitle: "BankerFlow",
  overlay: false
};
var WeightedSimpleAverage = class {
  constructor(length, weight) {
    this.length = length;
    this.weight = weight;
  }
  /** The source values of the confirmed bars */
  values = [];
  sumFloat = 0;
  prevOutput = NaN;
  pendingValue = NaN;
  pendingSum = 0;
  pendingOutput = NaN;
  stepped = false;
  step(src) {
    const { length, weight } = this;
    const i = this.values.length;
    const srcLag = i >= length ? this.values[i - length] : NaN;
    const sumFloat = (isNaN(this.sumFloat) ? 0 : this.sumFloat) - (isNaN(srcLag) ? 0 : srcLag) + src;
    const movingAverage = i < length || isNaN(srcLag) ? NaN : sumFloat / length;
    const output = isNaN(this.prevOutput) ? movingAverage : (src * weight + this.prevOutput * (length - weight)) / length;
    this.stepped = true;
    this.pendingValue = src;
    this.pendingSum = sumFloat;
    this.pendingOutput = output;
    return output;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pendingValue);
    this.sumFloat = this.pendingSum;
    this.prevOutput = this.pendingOutput;
  }
};
var YELLOW = "#FFEB3B";
var GREEN = "#4CAF50";
var WHITE = "#FFFFFF";
var RED = "#FF5252";
var BLUE = "#2962FF";
function study(inputs) {
  const { normLength, typicalLength, emaLength, entryThreshold } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hhNorm = new WindowExtreme(false, normLength);
      const llNorm = new WindowExtreme(true, normLength);
      const wsa1 = new WeightedSimpleAverage(5, 1);
      const wsa2 = new WeightedSimpleAverage(3, 1);
      const hhTyp = new WindowExtreme(false, typicalLength);
      const llTyp = new WindowExtreme(true, typicalLength);
      const ema = taStep.ema(emaLength);
      const s = {
        hhNorm,
        llNorm,
        hhTyp,
        llTyp,
        wsa1,
        wsa2,
        ema,
        fundFlowTrend: [],
        bullBearArr: [],
        entryCandles: [],
        greenCandles: [],
        whiteCandles: [],
        redCandles: [],
        blueCandles: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [hhNorm, llNorm, wsa1, wsa2, hhTyp, llTyp, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.entryCandles, s.greenCandles, s.whiteCandles, s.redCandles, s.blueCandles, ...s.times];
      s.series = [s.fundFlowTrend, s.bullBearArr, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hn = s.hhNorm.step(b.high);
      const ln = s.llNorm.step(b.low);
      const rawNorm = isNaN(hn) || isNaN(ln) || hn === ln ? NaN : (b.close - ln) / (hn - ln) * 100;
      const w1 = s.wsa1.step(rawNorm);
      const w2 = s.wsa2.step(w1);
      const fft = isNaN(w1) || isNaN(w2) ? NaN : (3 * w1 - 2 * w2 - 50) * 1.032 + 50;
      s.fundFlowTrend[i] = fft;
      const typicalPrice = (2 * b.close + b.high + b.low + b.open) / 5;
      const ht = s.hhTyp.step(b.high);
      const lt = s.llTyp.step(b.low);
      const normTypical = isNaN(ht) || isNaN(lt) || ht === lt ? NaN : (typicalPrice - lt) / (ht - lt) * 100;
      const bbl = s.ema.step(normTypical) ?? NaN;
      s.bullBearArr[i] = bbl;
      const prevFft = i > 0 ? s.fundFlowTrend[i - 1] : NaN;
      const prevBbl = i > 0 ? s.bullBearArr[i - 1] : NaN;
      const recent95 = isNaN(prevFft) ? fft * 0.95 : prevFft * 0.95;
      const entry = fft > bbl && prevFft <= prevBbl && bbl < entryThreshold;
      const green = fft > bbl;
      const white = fft < recent95;
      const red = fft < bbl;
      const blue = fft < bbl && fft > recent95;
      const time = b.time;
      [entry, green, white, red, blue].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      });
      if (entry)
        s.entryCandles.push({ time, open: 0, high: 50, low: 0, close: 50, color: YELLOW, borderColor: "transparent" });
      if (isNaN(fft) || isNaN(bbl))
        return;
      const candle = (color) => ({
        time,
        open: fft,
        high: Math.max(fft, bbl),
        low: Math.min(fft, bbl),
        close: bbl,
        color,
        borderColor: "transparent"
      });
      if (green)
        s.greenCandles.push(candle(GREEN));
      if (white)
        s.whiteCandles.push(candle(WHITE));
      if (red)
        s.redCandles.push(candle(RED));
      if (blue)
        s.blueCandles.push(candle(BLUE));
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        hlines: [
          { value: 90, options: { color: "#E040FB", linestyle: "dotted", title: "Strong" } },
          { value: 80, options: { color: "#EF5350", linestyle: "dotted", title: "Overbought" } },
          { value: 20, options: { color: "#FFD700", linestyle: "dotted", title: "Oversold" } },
          { value: 10, options: { color: "#66BB6A", linestyle: "dotted", title: "Weak" } }
        ],
        fills: [
          { plot1: "hline_oversold", plot2: "hline_weak", options: { color: "rgba(255, 235, 59, 0.3)" } },
          { plot1: "hline_overbought", plot2: "hline_strong", options: { color: "rgba(224, 64, 251, 0.3)" } }
        ],
        // later candles are drawn on top
        plotCandles: {
          entrySignal: s.entryCandles.slice(),
          green: s.greenCandles.slice(),
          white: s.whiteCandles.slice(),
          red: s.redCandles.slice(),
          blue: s.blueCandles.slice()
        },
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
  { id: "alert0", title: "Alert on Yellow Candle", message: "Yellow Candle!" },
  { id: "alert1", title: "Alert on Green Candle", message: "Green Candle!" },
  { id: "alert2", title: "Alert on White Candle", message: "White Candle!" },
  { id: "alert3", title: "Alert on Red Candle", message: "Red Candle!" },
  { id: "alert4", title: "Alert on Blue Candle", message: "Blue Candle!" }
];
var BankerFundFlow = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  BankerFundFlow,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
