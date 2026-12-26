import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rolling-sharpe-ratio-oscillator-astral-vision.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 365,
  smoothLen: 30,
  threshOs: -1.5,
  threshOb: 2.8,
  useGrad: true,
  theme: "Futura",
  useCustom: false,
  customPos: color.green,
  customNeg: color.red
};
var G1 = "Settings";
var G2 = "Astral Colors";
var inputConfig = [
  { id: "len", type: "int", title: "Lookback Period (days)", defval: 365, group: G1 },
  { id: "smoothLen", type: "int", title: "Smoothing EMA Length", defval: 30, group: G1 },
  { id: "threshOs", type: "float", title: "Oversold Threshold", defval: -1.5, step: 0.1, group: G1 },
  { id: "threshOb", type: "float", title: "Overbought Threshold", defval: 2.8, step: 0.1, group: G1 },
  { id: "useGrad", type: "bool", title: "Use Gradient Color", defval: true, group: G1 },
  { id: "theme", type: "string", title: "Theme", defval: "Futura", options: ["Inferno", "Paradiso", "Futura", "Infinito", "Hermes"], group: G2 },
  { id: "useCustom", type: "bool", title: "Use Custom Colors", defval: false, group: G2 },
  { id: "customPos", type: "color", title: "Custom Positive", defval: color.green, group: G2 },
  { id: "customNeg", type: "color", title: "Custom Negative", defval: color.red, group: G2 }
];
var POS = String(color.rgb(0, 255, 180));
var NEG = String(color.rgb(180, 0, 255));
var plotConfig = [
  { id: "plot0", title: "Overbought Threshold", color: String(color.new(POS, 40)), lineWidth: 1 },
  { id: "plot1", title: "Oversold Threshold", color: String(color.new(NEG, 40)), lineWidth: 1 },
  { id: "plot2", title: "Sharpe Ratio", color: POS, lineWidth: 2 },
  { id: "plot3", title: "Overbought Price", color: String(color.new(POS, 40)), lineWidth: 1, forceOverlay: true },
  { id: "plot4", title: "Oversold Price", color: String(color.new(NEG, 40)), lineWidth: 1, forceOverlay: true }
];
var metadata = {
  title: "Rolling Sharpe Ratio Oscillator | Astral Vision \u{1F320}\u{1F4A0}",
  shortTitle: "Rolling Sharpe Ratio Oscillator | Astral Vision \u{1F320}\u{1F4A0}",
  overlay: false,
  precision: 2,
  format: "price"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var THEMES = {
  Inferno: [String(color.rgb(255, 0, 0)), String(color.rgb(120, 0, 0))],
  Paradiso: [String(color.rgb(0, 210, 255)), String(color.rgb(0, 80, 160))],
  Futura: [POS, NEG],
  Infinito: [String(color.rgb(180, 120, 255)), String(color.rgb(255, 220, 80))],
  Hermes: [String(color.rgb(255, 160, 0)), String(color.rgb(0, 180, 120))]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, smoothLen, threshOs, threshOb } = cfg;
  const [themePos, themeNeg] = THEMES[cfg.theme] ?? THEMES.Hermes;
  const posCol = cfg.useCustom ? cfg.customPos : themePos;
  const negCol = cfg.useCustom ? cfg.customNeg : themeNeg;
  const NA = "transparent";
  const posLine = String(color.new(posCol, 40));
  const negLine = String(color.new(negCol, 40));
  const posFill = String(color.new(posCol, 80));
  const negFill = String(color.new(negCol, 80));
  const posBg = String(color.new(posCol, 50));
  const negBg = String(color.new(negCol, 50));
  return {
    init() {
      const mean = new WindowSma(len);
      const dev = new WindowStdev(len);
      const smooth = taStep.ema(smoothLen);
      const obEma = taStep.ema(smoothLen);
      const osEma = taStep.ema(smoothLen);
      const s = {
        mean,
        dev,
        smooth,
        obEma,
        osEma,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        fillOs: [],
        fillOb: [],
        candles: [],
        bgColors: [],
        steps: [mean, dev, smooth, obEma, osEma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4, s.fillOs, s.fillOb, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const excess = i > 0 ? Math.log(b.close / bars[i - 1].close) : NaN;
      const meanExcess = s.mean.step(excess);
      const stdevExcess = s.dev.step(excess);
      const sharpe = gt(stdevExcess, 0) ? meanExcess / stdevExcess * Math.sqrt(365) : NaN;
      const ss = s.smooth.step(sharpe);
      const level = (th) => i - len >= 0 ? bars[i - len].close * Math.exp(th * stdevExcess / Math.sqrt(365) * len) : NaN;
      const priceOb = s.obEma.step(level(threshOb));
      const priceOs = s.osEma.step(level(threshOs));
      const above = gt(ss, threshOb);
      const below = lt(ss, threshOs);
      const grad = String(color.from_gradient(ss, -2, 2, negCol, posCol));
      const col = above ? posCol : below ? negCol : color.black;
      const definite = cfg.useGrad ? grad : col;
      s.fillOs[i] = below ? negFill : NA;
      s.fillOb[i] = above ? posFill : NA;
      if (below)
        s.bgColors.push({ id: "bgcolor0", time: b.time, color: negBg, forceOverlay: true });
      if (above)
        s.bgColors.push({ id: "bgcolor1", time: b.time, color: posBg, forceOverlay: true });
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: definite,
        wickColor: definite,
        borderColor: definite,
        forceOverlay: true
      };
      s.plot0[i] = { time: b.time, value: threshOb, color: posLine };
      s.plot1[i] = { time: b.time, value: threshOs, color: negLine };
      s.plot2[i] = { time: b.time, value: ss, color: definite };
      s.plot3[i] = { time: b.time, value: priceOb, color: posLine };
      s.plot4[i] = { time: b.time, value: priceOs, color: negLine };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          precision: metadata.precision,
          format: metadata.format
        },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        fills: [
          { plot1: "plot2", plot2: "plot1", colors: s.fillOs.slice() },
          { plot1: "plot2", plot2: "plot0", colors: s.fillOb.slice() }
        ],
        bgColors: s.bgColors.slice(),
        plotCandles: { sharpeCandles: s.candles.slice() }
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
var RollingSharpeRatioOscillatorAstralVision = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RollingSharpeRatioOscillatorAstralVision,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
