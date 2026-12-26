import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sweep-candle.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "All-Candles", message: "Candles detected!" },
  { id: "alert1", title: "All-Sweep Candles", message: "Sweep Candle detected!" },
  { id: "alert2", title: "All-Standard Candles", message: "Standard Candle detected!" },
  { id: "alert3", title: "Sweep-Engulfing", message: "Sweep Engulfing detected!" },
  { id: "alert4", title: "Sweep-Momentum", message: "Sweep Momentum detected!" },
  { id: "alert5", title: "Standard-Engulfing", message: "Standard Engulfing detected!" },
  { id: "alert6", title: " Standard-Momentum", message: "Standard Momentum detected!" }
];
var defaultInputs = {
  imbalancePlot: true,
  imbalanceColor: color.yellow,
  atrLength: 5,
  imbalanceMult: 1.5,
  engulfingPlot: true,
  engulfingColor: "#b2b5be",
  engulfingShape: true,
  engulfingType: "Sweep",
  showMomentum: true,
  // color.rgb(19, 23, 34, 100): fully transparent
  momentumColor: "rgba(19, 23, 34, 0)",
  momentumShape: true,
  momentumType: "Sweep"
};
var inputConfig = [
  { id: "imbalancePlot", type: "bool", title: "Show Imbalance Bar", defval: true },
  { id: "imbalanceColor", type: "color", title: "Imbalance Bar", defval: color.yellow },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 5 },
  { id: "imbalanceMult", type: "float", title: "Imbalance Multiplier", defval: 1.5 },
  { id: "engulfingPlot", type: "bool", title: "Show Engulfing Bar", defval: true },
  { id: "engulfingColor", type: "color", title: "Engulfing Bar", defval: "#b2b5be" },
  { id: "engulfingShape", type: "bool", title: "Engulfing label", defval: true },
  { id: "engulfingType", type: "string", title: "Engulfing Type", defval: "Sweep", options: ["Standard", "Sweep"] },
  { id: "showMomentum", type: "bool", title: "Show Momentum Bar", defval: true },
  { id: "momentumColor", type: "color", title: "Momentum Bar", defval: "rgba(19, 23, 34, 0)" },
  { id: "momentumShape", type: "bool", title: "Momentum label", defval: true },
  { id: "momentumType", type: "string", title: "Momentum Type", defval: "Sweep", options: ["Standard", "Sweep"] }
];
var plotConfig = [];
var metadata = {
  title: "Sweep Candle [odnac]",
  shortTitle: "Sweep Candle [odnac]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const colorLabelBullish = String(color.rgb(8, 153, 129));
  const colorLabelBearish = String(color.rgb(242, 54, 69));
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        atr,
        markers: [],
        barColors: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const atr = s.atr.step(b.high, b.low, b.close) ?? NaN;
      const p = i > 0 ? bars[i - 1] : void 0;
      const open1 = p ? p.open : NaN;
      const high1 = p ? p.high : NaN;
      const low1 = p ? p.low : NaN;
      const close1 = p ? p.close : NaN;
      const candleRange = Math.abs(b.high - b.low);
      const isImbalanceHigh = gt(candleRange, cfg.imbalanceMult * atr);
      const enBullishStandard = gt(b.close, b.open) && lt(high1, b.close) && gt(open1, close1);
      const enBearishStandard = lt(b.close, b.open) && gt(low1, b.close) && lt(open1, close1);
      const enBullishSweep = enBullishStandard && lt(b.low, low1);
      const enBearishSweep = enBearishStandard && gt(b.high, high1);
      const enBullish = cfg.engulfingType === "Standard" ? enBullishStandard : enBullishSweep;
      const enBearish = cfg.engulfingType === "Standard" ? enBearishStandard : enBearishSweep;
      const engul = enBullish || enBearish;
      const momentumBullishStandard = lt(high1, b.close) && gt(close1, open1) && gt(b.close, b.open);
      const momentumBearishStandard = gt(low1, b.close) && lt(close1, open1) && lt(b.close, b.open);
      const momentumBullishSweep = momentumBullishStandard && gt(low1, b.low);
      const momentumBearishSweep = momentumBearishStandard && lt(high1, b.high);
      const momentumBullish = cfg.momentumType === "Standard" ? momentumBullishStandard : momentumBullishSweep;
      const momentumBearish = cfg.momentumType === "Standard" ? momentumBearishStandard : momentumBearishSweep;
      const momentum = momentumBullish || momentumBearish;
      const sweepEn = enBullishSweep || enBearishSweep;
      const sweepMom = momentumBullishSweep || momentumBearishSweep;
      const stdEn = enBullishStandard || enBearishStandard;
      const stdMom = momentumBullishStandard || momentumBearishStandard;
      [sweepEn || sweepMom || stdEn || stdMom, sweepEn || sweepMom, stdEn || stdMom, sweepEn, sweepMom, stdEn, stdMom].forEach((v, k) => {
        s.flags[k][i] = v;
        if (v)
          s.times[k].push(b.time);
      });
      let barColor = null;
      if (cfg.imbalancePlot && isImbalanceHigh)
        barColor = cfg.imbalanceColor;
      if (cfg.engulfingPlot && engul)
        barColor = cfg.engulfingColor;
      if (cfg.showMomentum && momentum)
        barColor = cfg.momentumColor;
      if (barColor !== null)
        s.barColors.push({ time: b.time, color: barColor });
      if (cfg.engulfingShape && enBullish) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: colorLabelBullish });
      }
      if (cfg.engulfingShape && enBearish) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: colorLabelBearish });
      }
      if (cfg.momentumShape && momentumBullish) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: colorLabelBullish });
      }
      if (cfg.momentumShape && momentumBearish) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: colorLabelBearish });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => !!f[n - 1]))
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
var SweepCandle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SweepCandle,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
