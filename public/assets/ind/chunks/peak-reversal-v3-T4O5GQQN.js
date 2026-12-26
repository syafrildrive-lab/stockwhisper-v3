import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/peak-reversal-v3.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  keltnerEMAlength: 20,
  atrLength: 14,
  innerBandMultiplier: 2,
  outerBandMultiplier: 3,
  showMeanEMA: true,
  showInnerBand: true,
  showOuterBand: false,
  showOnlyFirstSignal: true,
  showBandCross: true,
  showFreeBars: false,
  showDeviations: true,
  signalBand: "Inner",
  signalSource: "Wick",
  maxMomentumBars: 5,
  upMomentumColor: "#ee5e48",
  downMomentumColor: "#25bc3e",
  showSqueeze: true,
  squeezeLength: 200,
  squeezeThresh: 5,
  squeezeColorInput: "rgba(120, 123, 134, 0.4)"
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA", "RMA", "VMA", "HMA"] },
  { id: "keltnerEMAlength", type: "int", title: "MA Length", defval: 20, min: 1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "innerBandMultiplier", type: "float", title: "Inner", defval: 2, min: 0.1, step: 0.25 },
  { id: "outerBandMultiplier", type: "float", title: "Outer", defval: 3, min: 0.1, step: 0.25 },
  { id: "showMeanEMA", type: "bool", title: "Show Mean EMA?", defval: true },
  { id: "showInnerBand", type: "bool", title: "Inner Band?", defval: true },
  { id: "showOuterBand", type: "bool", title: "Outer Band?", defval: false },
  { id: "showOnlyFirstSignal", type: "bool", title: "Show Only First Signal", defval: true },
  { id: "showBandCross", type: "bool", title: "Band Crosses?", defval: true },
  { id: "showFreeBars", type: "bool", title: "Free Bars?", defval: false },
  { id: "showDeviations", type: "bool", title: "Show Mean Deviations?", defval: true },
  { id: "signalBand", type: "string", title: "Signal Band", defval: "Inner", options: ["Inner", "Outer"] },
  { id: "signalSource", type: "string", title: "Signal Source", defval: "Wick", options: ["Wick", "Close"] },
  { id: "maxMomentumBars", type: "int", title: "Max Momentum Bars", defval: 5, min: 1 },
  { id: "upMomentumColor", type: "color", title: "Up", defval: "#ee5e48" },
  { id: "downMomentumColor", type: "color", title: "Down", defval: "#25bc3e" },
  { id: "showSqueeze", type: "bool", title: "Show Squeeze?", defval: true },
  { id: "squeezeLength", type: "int", title: "Lookback", defval: 200, min: 1 },
  { id: "squeezeThresh", type: "float", title: "Percentile", defval: 5, min: 0.1, max: 100, step: 0.1 },
  { id: "squeezeColorInput", type: "color", title: "Squeeze Color", defval: "rgba(120, 123, 134, 0.4)" }
];
var MEAN_COLOR = String(color.new("#BB6083", 40));
var INNER_COLOR = String(color.new("#DD8EAD", 30));
var OUTER_COLOR = String(color.new("#DD8EAD", 40));
var plotConfig = [
  { id: "plot0", title: "Keltner Channel EMA (Mean)", color: MEAN_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Inner Upper Band", color: INNER_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Inner Lower Band", color: INNER_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Outer Upper Band", color: OUTER_COLOR, lineWidth: 1 },
  { id: "plot4", title: "Outer Lower Band", color: OUTER_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Peak Reversal v3",
  shortTitle: "Peak Reversal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.keltnerEMAlength;
  const inner = cfg.signalBand === "Inner";
  const startColor = String(color.new(color.black, 100));
  const upFaint = String(color.new(cfg.upMomentumColor, 80));
  const downFaint = String(color.new(cfg.downMomentumColor, 80));
  const upSignal = String(color.new(cfg.upMomentumColor, 50));
  const downSignal = String(color.new(cfg.downMomentumColor, 50));
  const basisStep = () => {
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMA": {
        const m = taStep.sma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "VMA": {
        const m = taStep.vwma(len);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      case "HMA": {
        if (len === 1)
          return null;
        const m = taStep.hma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  return {
    init() {
      const s = {
        basis: basisStep(),
        atr: taStep.atr(cfg.atrLength),
        rank: taStep.percentrank(cfg.squeezeLength),
        plots: Array.from({ length: 5 }, () => []),
        innerFill: [],
        outerFill: [],
        markers: [],
        barColors: [],
        steps: [],
        vars: { numFreeBarsUp: NaN, numFreeBarsDown: NaN, prevLongCross: false, prevShortCross: false },
        lists: [],
        series: []
      };
      s.steps = [...s.basis ? [s.basis] : [], s.atr, s.rank];
      s.lists = [s.markers, s.barColors];
      s.series = [...s.plots, s.innerFill, s.outerFill];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      if (!s.basis)
        throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      const basis = s.basis.step(b.close, b.volume ?? NaN);
      const atrRange = s.atr.step(b.high, b.low, b.close);
      const upInner = basis + atrRange * cfg.innerBandMultiplier;
      const downInner = basis - atrRange * cfg.innerBandMultiplier;
      const upOuter = basis + atrRange * cfg.outerBandMultiplier;
      const downOuter = basis - atrRange * cfg.outerBandMultiplier;
      const bandwidth = inner ? (upInner - downInner) / basis : (upOuter - downOuter) / basis;
      const bandwidthRank = s.rank.step(bandwidth);
      const inSqueeze = le(bandwidthRank, cfg.squeezeThresh);
      const squeezeColor = color.from_gradient(bandwidthRank, 0, cfg.squeezeThresh, cfg.squeezeColorInput, startColor);
      s.innerFill[i] = cfg.showSqueeze && inSqueeze && !cfg.showOuterBand ? squeezeColor : "transparent";
      s.outerFill[i] = cfg.showSqueeze && inSqueeze && cfg.showOuterBand ? squeezeColor : "transparent";
      const u = inner ? upInner : upOuter;
      const d = inner ? downInner : downOuter;
      const v = s.vars;
      const firstFreeBarUp = le(b.high, u) && le(b.close, u);
      v.numFreeBarsUp = firstFreeBarUp ? 0 : isNaN(v.numFreeBarsUp) ? NaN : v.numFreeBarsUp + 1;
      const colorBarUp = color.from_gradient(v.numFreeBarsUp, 0, cfg.maxMomentumBars, upFaint, cfg.upMomentumColor);
      const firstFreeBarDown = ge(b.low, d) && ge(b.close, d);
      v.numFreeBarsDown = firstFreeBarDown ? 0 : isNaN(v.numFreeBarsDown) ? NaN : v.numFreeBarsDown + 1;
      const colorBarDown = color.from_gradient(v.numFreeBarsDown, 0, cfg.maxMomentumBars, downFaint, cfg.downMomentumColor);
      const up = cfg.showDeviations && gt(v.numFreeBarsUp, 0) ? colorBarUp : null;
      const down = cfg.showDeviations && gt(v.numFreeBarsDown, 0) ? colorBarDown : null;
      if (up)
        s.barColors.push({ id: "barcolor0", time, color: up });
      if (down)
        s.barColors.push({ id: "barcolor1", time, color: down });
      const longCrossCandle = cfg.signalSource === "Wick" ? b.high : b.close;
      const shortCrossCandle = cfg.signalSource === "Wick" ? b.low : b.close;
      const longCross = ge(longCrossCandle, u);
      const shortCross = le(shortCrossCandle, d);
      const showLongCross = cfg.showOnlyFirstSignal ? longCross && !v.prevLongCross : longCross;
      const showShortCross = cfg.showOnlyFirstSignal ? shortCross && !v.prevShortCross : shortCross;
      v.prevLongCross = longCross;
      v.prevShortCross = shortCross;
      if (cfg.showBandCross && showLongCross) {
        s.markers.push({ id: "shape0", time, position: "aboveBar", shape: "triangleDown", color: upSignal, size: "tiny" });
      }
      if (cfg.showBandCross && showShortCross) {
        s.markers.push({ id: "shape1", time, position: "belowBar", shape: "triangleUp", color: downSignal, size: "tiny" });
      }
      const longFreeBar = ge(b.low, u);
      const shortFreeBar = le(b.high, downInner);
      if (cfg.showFreeBars && longFreeBar) {
        s.markers.push({
          id: "char2",
          time,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "\u2605",
          textColor: upSignal,
          size: "tiny"
        });
      }
      if (cfg.showFreeBars && shortFreeBar) {
        s.markers.push({
          id: "char3",
          time,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "\u2605",
          textColor: downSignal,
          size: "tiny"
        });
      }
      s.plots[0][i] = { time, value: cfg.showMeanEMA ? basis : NaN, color: MEAN_COLOR };
      s.plots[1][i] = { time, value: cfg.showInnerBand ? upInner : NaN, color: INNER_COLOR };
      s.plots[2][i] = { time, value: cfg.showInnerBand ? downInner : NaN, color: INNER_COLOR };
      s.plots[3][i] = { time, value: cfg.showOuterBand ? upOuter : NaN, color: OUTER_COLOR };
      s.plots[4][i] = { time, value: cfg.showOuterBand ? downOuter : NaN, color: OUTER_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        fills: [
          { plot1: "plot1", plot2: "plot2", options: { title: "Inner Band Squeeze Fill" }, colors: s.innerFill.slice() },
          { plot1: "plot3", plot2: "plot4", options: { title: "Outer Band Squeeze Fill" }, colors: s.outerFill.slice() }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var PeakReversalV3 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PeakReversalV3,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
