import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquid-reversal-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  fairLen: 50,
  zLen: 100,
  smoothLen: 18,
  upperMult: 2.4,
  lowerMult: 2.4,
  outerUpperMult: 1.45,
  outerLowerMult: 1.45,
  enableSignals: true,
  cooldownBars: 0,
  candleMode: "Reversal Heat",
  showOuterBands: false,
  lineSlopeLen: 5,
  lineSlopeSensitivity: 1.25
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fairLen", type: "int", title: "Fair Value Length", defval: 50, min: 1 },
  { id: "zLen", type: "int", title: "Z-Width Lookback", defval: 100, min: 10 },
  { id: "smoothLen", type: "int", title: "Band Smoothness", defval: 18, min: 1 },
  { id: "upperMult", type: "float", title: "Upper Band Multiplier", defval: 2.4, step: 0.1 },
  { id: "lowerMult", type: "float", title: "Lower Band Multiplier", defval: 2.4, step: 0.1 },
  { id: "outerUpperMult", type: "float", title: "Outer Upper Band Multiplier", defval: 1.45, step: 0.05 },
  { id: "outerLowerMult", type: "float", title: "Outer Lower Band Multiplier", defval: 1.45, step: 0.05 },
  { id: "enableSignals", type: "bool", title: "Show Signals", defval: true },
  { id: "cooldownBars", type: "int", title: "Signal Cooldown", defval: 0, min: 0 },
  { id: "candleMode", type: "string", title: "Candle Coloring Mode", defval: "Reversal Heat", options: ["Reversal Heat", "Latest Signal"] },
  { id: "showOuterBands", type: "bool", title: "Show Outer Bands", defval: false },
  { id: "lineSlopeLen", type: "int", title: "Slope Smoothing Length", defval: 5, min: 1 },
  { id: "lineSlopeSensitivity", type: "float", title: "Slope Color Sensitivity", defval: 1.25, step: 0.05 }
];
var BULL_MAIN = String(color.new("#5CF0D7", 0));
var BEAR_MAIN = String(color.new("#B32AC3", 0));
var LABEL_TEXT_COL = color.white;
var BORDER_COL = String(color.new(color.white, 50));
var EMPTY_COL = String(color.new("#000104", 100));
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: BORDER_COL, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: BORDER_COL, lineWidth: 1 },
  { id: "plot2", title: "Fair Value", color: BULL_MAIN, lineWidth: 1 },
  { id: "plot3", title: "Outer Upper Band", color: String(color.new(BORDER_COL, 80)), lineWidth: 1 },
  { id: "plot4", title: "Outer Lower Band", color: String(color.new(BORDER_COL, 80)), lineWidth: 1 }
];
var metadata = {
  title: "Uptrick: Liquid Reversal Bands",
  shortTitle: "LRB",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => Math.abs(a - b) > EPS;
var clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
function colorGradient(ratio, colA, colB) {
  const ch = (k) => {
    const a = color[k](colA);
    const b = color[k](colB);
    return a + Math.trunc((b - a) * ratio);
  };
  return String(color.rgb(ch("r"), ch("g"), ch("b"), 0));
}
function almaWeights(length, offset, sigma) {
  const m = offset * (length - 1);
  const s = length / sigma;
  const weights = [];
  let weightSum = 0;
  for (let i = 0; i < length; i++) {
    const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(s, 2)));
    weights.push(weight);
    weightSum += weight;
  }
  for (let i = 0; i < length; i++)
    weights[i] /= weightSum;
  return weights;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const {
    fairLen,
    zLen,
    smoothLen,
    upperMult,
    lowerMult,
    outerUpperMult,
    outerLowerMult,
    cooldownBars,
    showOuterBands,
    lineSlopeLen,
    lineSlopeSensitivity
  } = cfg;
  const value = barSource(cfg.src);
  const outerCol = String(color.new(BORDER_COL, 80));
  let weights = [];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const emaFair = taStep.ema(fairLen);
      checkAlmaLength(fairLen);
      weights = almaWeights(fairLen, 0.85, 6);
      const fairEma = taStep.ema(Math.max(1, Math.trunc(smoothLen / 2)));
      const devStdev = taStep.stdev();
      const atr = taStep.atr(14);
      const absDev = taStep.ema(zLen);
      const rangeEnergy = taStep.ema(smoothLen);
      const width = taStep.ema(smoothLen);
      const slopeAvg = taStep.ema(lineSlopeLen);
      const slopeSmooth = taStep.ema(lineSlopeLen);
      const s = {
        emaFair,
        fairEma,
        devStdev,
        atr,
        absDev,
        rangeEnergy,
        width,
        slopeAvg,
        slopeSmooth,
        src: [],
        fair: [],
        upperBand: [],
        lowerBand: [],
        outerUpperBand: [],
        outerLowerBand: [],
        upperPlot: [],
        lowerPlot: [],
        fairPlot: [],
        outerUpperPlot: [],
        outerLowerPlot: [],
        candles: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [emaFair, fairEma, devStdev, atr, absDev, rangeEnergy, width, slopeAvg, slopeSmooth],
        vars: { lastSignalBar: NaN, lastSignal: "" },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.src,
        s.fair,
        s.upperBand,
        s.lowerBand,
        s.outerUpperBand,
        s.outerLowerBand,
        s.upperPlot,
        s.lowerPlot,
        s.fairPlot,
        s.outerUpperPlot,
        s.outerLowerPlot,
        s.candles,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      s.src[i] = src;
      const emaFair = s.emaFair.step(src);
      let almaFair = NaN;
      if (!(i < fairLen - 1)) {
        almaFair = 0;
        for (let j = 0; j < fairLen; j++)
          almaFair += s.src[i - fairLen + 1 + j] * weights[j];
      }
      const fairRaw = emaFair * 0.55 + almaFair * 0.45;
      const fair = s.fairEma.step(fairRaw);
      s.fair[i] = fair;
      const dev = src - fair;
      const devStdev = s.devStdev.step(dev, zLen);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const absDev = s.absDev.step(Math.abs(dev));
      const rangeEnergy = s.rangeEnergy.step(b.high - b.low);
      const baseWidth = devStdev * 0.6 + atrValue * 0.25 + absDev * 0.1 + rangeEnergy * 0.05;
      const width = s.width.step(baseWidth);
      const upperBand = fair + width * upperMult;
      const lowerBand = fair - width * lowerMult;
      const outerUpperBand = fair + width * upperMult * outerUpperMult;
      const outerLowerBand = fair - width * lowerMult * outerLowerMult;
      s.upperBand[i] = upperBand;
      s.lowerBand[i] = lowerBand;
      s.outerUpperBand[i] = outerUpperBand;
      s.outerLowerBand[i] = outerLowerBand;
      const d = fair - (i > 0 ? s.fair[i - 1] : NaN);
      const fairSlopeRaw = isNaN(d) ? 0 : d;
      const fairSlopeAvg = s.slopeAvg.step(Math.abs(fairSlopeRaw));
      const fairSlopeNorm = ne(fairSlopeAvg, 0) ? fairSlopeRaw / fairSlopeAvg : 0;
      const fairSlopeSmooth = s.slopeSmooth.step(fairSlopeNorm);
      const lineRatio = clamp(0.5 + fairSlopeSmooth / (2 * lineSlopeSensitivity), 0, 1);
      s.fairPlot[i] = { time: t, value: fair, color: colorGradient(lineRatio, BEAR_MAIN, BULL_MAIN) };
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const rawBuy = i > 0 && le(close1, s.lowerBand[i - 1]) && gt(b.close, lowerBand);
      const rawSell = i > 0 && ge(close1, s.upperBand[i - 1]) && gt(upperBand, b.close);
      const v = s.vars;
      const barsOk = isNaN(v.lastSignalBar) || i - v.lastSignalBar >= cooldownBars;
      const finalBuy = cfg.enableSignals && rawBuy && barsOk;
      const finalSell = cfg.enableSignals && rawSell && barsOk;
      if (finalBuy) {
        v.lastSignalBar = i;
        v.lastSignal = "bull";
      }
      if (finalSell) {
        v.lastSignalBar = i;
        v.lastSignal = "bear";
      }
      const bandRange = upperBand - lowerBand;
      const ratioRaw = ne(bandRange, 0) ? (src - lowerBand) / bandRange : 0.5;
      const ratioClamped = clamp(isNaN(ratioRaw) ? 0.5 : ratioRaw, 0, 1);
      const reversalCandleCol = colorGradient(ratioClamped, BULL_MAIN, BEAR_MAIN);
      const latestSignalCol = v.lastSignal === "bull" ? BULL_MAIN : v.lastSignal === "bear" ? BEAR_MAIN : reversalCandleCol;
      const candleCol = cfg.candleMode === "Reversal Heat" ? reversalCandleCol : latestSignalCol;
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: candleCol,
        wickColor: candleCol,
        borderColor: candleCol
      };
      if (finalBuy) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: BULL_MAIN,
          text: "\u{1D4E4}\u{1D4F9}",
          textColor: "#000000",
          size: "small"
        });
      }
      if (finalSell) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: BEAR_MAIN,
          text: "\u{1D4D3}\u{1D4F8}\u{1D500}\u{1D4F7}",
          textColor: LABEL_TEXT_COL,
          size: "small"
        });
      }
      s.upperPlot[i] = { time: t, value: upperBand, color: BORDER_COL };
      s.lowerPlot[i] = { time: t, value: lowerBand, color: BORDER_COL };
      s.outerUpperPlot[i] = { time: t, value: showOuterBands ? outerUpperBand : NaN, color: outerCol };
      s.outerLowerPlot[i] = { time: t, value: showOuterBands ? outerLowerBand : NaN, color: outerCol };
      s.flags[0][i] = finalBuy;
      s.flags[1][i] = finalSell;
      if (finalBuy)
        s.times[0].push(t);
      if (finalSell)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (c) => new Array(n).fill(c);
      const upperBand = s.upperBand.slice();
      const lowerBand = s.lowerBand.slice();
      const fair = s.fair.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.upperPlot.slice(),
          plot1: s.lowerPlot.slice(),
          plot2: s.fairPlot.slice(),
          plot3: s.outerUpperPlot.slice(),
          plot4: s.outerLowerPlot.slice()
        },
        fills: [
          // fill(pUpper, pFair, upperBand, fair, color.new(bearMain, 80), emptyCol)
          { plot1: "plot0", plot2: "plot2", gradient: {
            topValue: upperBand,
            bottomValue: fair,
            topColor: constant(String(color.new(BEAR_MAIN, 80))),
            bottomColor: constant(EMPTY_COL)
          } },
          // fill(pFair, pLower, fair, lowerBand, emptyCol, color.new(bullMain, 80))
          { plot1: "plot2", plot2: "plot1", gradient: {
            topValue: fair,
            bottomValue: lowerBand,
            topColor: constant(EMPTY_COL),
            bottomColor: constant(String(color.new(BULL_MAIN, 80)))
          } },
          // fill(pOuterUpper, pUpper, outerUpperBand, upperBand, showOuterBands ? color.new(bearMain, 70) : na,
          //      showOuterBands ? color.new(bearMain, 100) : na)
          { plot1: "plot3", plot2: "plot0", gradient: {
            topValue: s.outerUpperBand.slice(),
            bottomValue: upperBand,
            topColor: constant(showOuterBands ? String(color.new(BEAR_MAIN, 70)) : null),
            bottomColor: constant(showOuterBands ? String(color.new(BEAR_MAIN, 100)) : null)
          } },
          // fill(pLower, pOuterLower, lowerBand, outerLowerBand, showOuterBands ? color.new(bullMain, 100) : na,
          //      showOuterBands ? color.new(bullMain, 70) : na)
          { plot1: "plot1", plot2: "plot4", gradient: {
            topValue: lowerBand,
            bottomValue: s.outerLowerBand.slice(),
            topColor: constant(showOuterBands ? String(color.new(BULL_MAIN, 100)) : null),
            bottomColor: constant(showOuterBands ? String(color.new(BULL_MAIN, 70)) : null)
          } }
        ],
        markers: s.markers.slice(),
        plotCandles: { liquidReversalCandles: s.candles.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function checkAlmaLength(length) {
  const len = Math.trunc(length);
  if (len <= 0)
    throw new Error(`Invalid value of the 'length' argument (${len}) in the 'alma' function. It must be > 0.`);
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Uptrick LRB: Close crossed above lower band" },
  { id: "alert1", title: "Sell Signal", message: "Uptrick LRB: Close crossed below upper band" }
];
var LiquidReversalBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LiquidReversalBands,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
