import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bitcoin-2y-sma-bands-astral-vision.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  multBottom: 0.6,
  multTop: 6.5,
  showCandle: true,
  usegrad: false,
  theme: "Hermes",
  usecustom: false,
  customPos: color.white,
  customNeg: color.gray
};
var inputConfig = [
  { id: "multBottom", type: "float", title: "Bottom Multiplier (2y-SMA \xD7)", defval: 0.6, step: 0.05, group: "Settings" },
  { id: "multTop", type: "float", title: "Top Multiplier (Bottom \xD7)", defval: 6.5, step: 0.1, group: "Settings" },
  { id: "showCandle", type: "bool", title: "Plot Candle", defval: true, group: "Plots" },
  { id: "usegrad", type: "bool", title: "Use Gradient Color", defval: false, group: "Plots" },
  {
    id: "theme",
    type: "string",
    title: "Theme",
    defval: "Hermes",
    options: ["Inferno", "Paradiso", "Futura", "Infinito", "Hermes"],
    group: "Astral Colors"
  },
  { id: "usecustom", type: "bool", title: "Use Custom Colors", defval: false, group: "Astral Colors" },
  { id: "customPos", type: "color", title: "Custom Positive", defval: color.white, group: "Astral Colors" },
  { id: "customNeg", type: "color", title: "Custom Negative", defval: color.gray, group: "Astral Colors" }
];
var HERMES_POS = color.rgb(255, 160, 0);
var HERMES_NEG = color.rgb(0, 180, 120);
var plotConfig = [
  { id: "plot0", title: "Investor Bottom (2y-SMA \xD7 mult)", color: HERMES_POS, lineWidth: 2, forceOverlay: true },
  { id: "plot1", title: "Investor Top (Bottom \xD7 mult)", color: HERMES_NEG, lineWidth: 2, forceOverlay: true },
  { id: "plot2", title: "Top Level", color: HERMES_NEG, lineWidth: 1 },
  { id: "plot3", title: "Bottom Level", color: HERMES_POS, lineWidth: 1 },
  { id: "plot4", title: "Price / Investor Bottom", color: color.rgb(120, 120, 120), lineWidth: 2 }
];
var plotCandleConfig = [{ id: "candle", title: "Candle" }];
var metadata = {
  title: "Bitcoin 2Y-SMA Bands| Astral Vision \u{1F320}\u{1F4A0}",
  shortTitle: "Bitcoin 2Y-SMA Bands| Astral Vision \u{1F320}\u{1F4A0}",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function themeColors(cfg) {
  if (cfg.usecustom)
    return [cfg.customPos, cfg.customNeg];
  switch (cfg.theme) {
    case "Inferno":
      return [color.rgb(255, 0, 0), color.rgb(120, 0, 0)];
    case "Paradiso":
      return [color.rgb(0, 210, 255), color.rgb(0, 80, 160)];
    case "Futura":
      return [color.rgb(0, 255, 180), color.rgb(180, 0, 255)];
    case "Infinito":
      return [color.rgb(180, 120, 255), color.rgb(255, 220, 80)];
    default:
      return [HERMES_POS, HERMES_NEG];
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [posCol, negCol] = themeColors(cfg);
  const gray = color.rgb(120, 120, 120);
  const posBg = String(color.new(posCol, 50));
  const negBg = String(color.new(negCol, 50));
  const posFill = String(color.new(posCol, 70));
  const negFill = String(color.new(negCol, 70));
  const multTop = cfg.multTop;
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const sma2y = new WindowSma(730);
      const s = {
        sma2y,
        plots: [[], [], [], [], []],
        fillBottom: [],
        fillTop: [],
        bgColors: [],
        candles: [],
        steps: [sma2y],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.candles];
      s.series = [...s.plots, s.fillBottom, s.fillTop];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const invBottom = s.sma2y.step(b.close) * cfg.multBottom;
      const invTop = invBottom * multTop;
      const r = ne(invBottom, 0) ? b.close / invBottom : NaN;
      const flat = gt(r, multTop) ? negCol : lt(r, 1) ? posCol : gray;
      const finalCol = cfg.usegrad ? color.from_gradient(r, 1, multTop, posCol, negCol) : flat;
      if (lt(r, 1))
        s.bgColors.push({ time: t, color: posBg, forceOverlay: true, id: "bgcolor0" });
      if (gt(r, multTop))
        s.bgColors.push({ time: t, color: negBg, forceOverlay: true, id: "bgcolor1" });
      if (cfg.showCandle) {
        s.candles.push({
          time: t,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          color: finalCol,
          wickColor: finalCol,
          borderColor: finalCol,
          forceOverlay: true
        });
      }
      s.fillBottom[i] = lt(r, 1) ? posFill : "transparent";
      s.fillTop[i] = gt(r, multTop) ? negFill : "transparent";
      const p = s.plots;
      p[0][i] = { time: t, value: finite(invBottom), color: posCol };
      p[1][i] = { time: t, value: finite(invTop), color: negCol };
      p[2][i] = { time: t, value: finite(Math.log(multTop)), color: negCol };
      p[3][i] = { time: t, value: Math.log(1), color: posCol };
      p[4][i] = { time: t, value: finite(Math.log(r)), color: finalCol };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice()
        },
        fills: [
          // fill(p_ratio, h_one, ratio < 1.0 ? color.new(pos_col, 70) : na)
          { plot1: "plot4", plot2: "plot3", colors: s.fillBottom.slice() },
          // fill(p_ratio, h_top, ratio > mult_top ? color.new(neg_col, 70) : na)
          { plot1: "plot4", plot2: "plot2", colors: s.fillTop.slice() }
        ],
        plotCandles: { candle: s.candles.slice() },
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
var Bitcoin2ySmaBandsAstralVision = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig
};
export {
  Bitcoin2ySmaBandsAstralVision,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
