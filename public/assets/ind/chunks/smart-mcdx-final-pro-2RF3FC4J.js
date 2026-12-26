import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smart-mcdx-final-pro.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  bankerLen: 50,
  hotLen: 40,
  retailLen: 30,
  smooth: 6,
  showDots: true,
  dotUpCol: "#39FF14",
  dotDnCol: "#FF073A",
  minStrength: 5,
  showTrendBand: true,
  showHTF: true,
  htfMult: 5
};
var inputConfig = [
  { id: "bankerLen", type: "int", title: "Banker Length", defval: 50 },
  { id: "hotLen", type: "int", title: "Hot Length", defval: 40 },
  { id: "retailLen", type: "int", title: "Retail Length", defval: 30 },
  { id: "smooth", type: "int", title: "Smoothing", defval: 6 },
  { id: "showDots", type: "bool", title: "Show MA Cross Dots", defval: true },
  { id: "dotUpCol", type: "color", title: "Bull Dot (Neon Green)", defval: "#39FF14" },
  { id: "dotDnCol", type: "color", title: "Bear Dot (Neon Red)", defval: "#FF073A" },
  { id: "minStrength", type: "float", title: "Min Strength Filter", defval: 5 },
  { id: "showTrendBand", type: "bool", title: "Show Trend Band", defval: true },
  { id: "showHTF", type: "bool", title: "Show HTF Banker (x5)", defval: true },
  { id: "htfMult", type: "int", title: "HTF Multiplier", defval: 5 }
];
var RETAIL_COL = String(color.new(color.green, 20));
var HOT_COL = String(color.new(color.yellow, 40));
var BANKER_COL = String(color.new(color.red, 0));
var BAND_BULL = String(color.new("#39FF14", 85));
var BAND_BEAR = String(color.new("#FF073A", 85));
var HTF_BULL = String(color.new("#39FF14", 80));
var HTF_BEAR = String(color.new("#FF073A", 80));
var HTF_MA_COL = String(color.new(color.white, 80));
var plotConfig = [
  { id: "plot0", title: "Retail", color: RETAIL_COL, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Hot", color: HOT_COL, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Banker", color: BANKER_COL, lineWidth: 1, style: "columns" },
  { id: "plot3", title: "Banker MA", color: color.white, lineWidth: 2 },
  { id: "plot4", title: "Trend Band Upper", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Trend Band Lower", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Bull Dot", color: "#39FF14", lineWidth: 3, style: "circles" },
  { id: "plot7", title: "Bear Dot", color: "#FF073A", lineWidth: 3, style: "circles" },
  { id: "plot8", title: "HTF Banker x5", color: HTF_BULL, lineWidth: 2 },
  { id: "plot9", title: "HTF Banker MA x5", color: HTF_MA_COL, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper_extreme_plus", price: 40, title: "Upper Extreme+", color: String(color.new(color.red, 60)), linestyle: "dashed", linewidth: 2 },
  { id: "hline_upper_extreme", price: 20, title: "Upper Extreme", color: String(color.new(color.red, 40)), linestyle: "dashed", linewidth: 2 },
  { id: "hline_upper_mid", price: 10, title: "Upper Mid", color: String(color.new(color.orange, 40)), linestyle: "dashed", linewidth: 1 },
  { id: "hline_zero", price: 0, title: "Zero", color: color.white, linestyle: "dashed", linewidth: 2 },
  { id: "hline_lower_mid", price: -10, title: "Lower Mid", color: String(color.new(color.teal, 40)), linestyle: "dashed", linewidth: 1 },
  { id: "hline_lower_extreme", price: -20, title: "Lower Extreme", color: String(color.new(color.green, 40)), linestyle: "dashed", linewidth: 2 },
  { id: "hline_lower_extreme_plus", price: -40, title: "Lower Extreme+", color: String(color.new(color.green, 60)), linestyle: "dashed", linewidth: 2 }
];
var metadata = {
  title: "Smart MCDX FINAL PRO",
  shortTitle: "Smart MCDX FINAL PRO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const scale = 20;
  const htfLen = cfg.bankerLen * cfg.htfMult;
  const makeLine = (len, smooth) => ({ raw: taStep.ema(len), den: taStep.ema(len), smooth: taStep.ema(smooth) });
  const lineStep = (l, flow) => {
    const raw = l.raw.step(flow) ?? NaN;
    const den = l.den.step(Math.abs(raw)) ?? NaN;
    return (l.smooth.step(raw / den) ?? NaN) * scale;
  };
  const lineSteps = (l) => [l.raw, l.den, l.smooth];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        retail: makeLine(cfg.retailLen, cfg.smooth),
        hot: makeLine(cfg.hotLen, cfg.smooth),
        banker: makeLine(cfg.bankerLen, cfg.smooth),
        // HTF Banker: the same steps with bankerLen * htfMult and smooth * htfMult
        htf: makeLine(htfLen, cfg.smooth * cfg.htfMult),
        bankerMA: taStep.ema(cfg.smooth),
        htfMa: taStep.ema(cfg.smooth),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        plots: Array.from({ length: 10 }, () => []),
        bandColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [
        ...lineSteps(s.retail),
        ...lineSteps(s.hot),
        ...lineSteps(s.banker),
        ...lineSteps(s.htf),
        s.bankerMA,
        s.htfMa,
        s.crossUp,
        s.crossDown
      ];
      s.series = [...s.plots, s.bandColors];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const flow = i > 0 ? (bar.close - bars[i - 1].close) * (bar.volume ?? NaN) : NaN;
      const r = lineStep(s.retail, flow);
      const h = lineStep(s.hot, flow);
      const b = lineStep(s.banker, flow);
      const bankerMA = s.bankerMA.step(b) ?? NaN;
      const trendActive = gt(Math.abs(b), cfg.minStrength);
      const bullTrend = gt(b, 0) && trendActive;
      const bearTrend = lt(b, 0) && trendActive;
      const crossUp = s.crossUp.step(b, bankerMA);
      const crossDown = s.crossDown.step(b, bankerMA);
      const bHtf = lineStep(s.htf, flow);
      const bHtfMa = s.htfMa.step(bHtf) ?? NaN;
      const p = s.plots;
      p[0][i] = { time, value: fin(r), color: RETAIL_COL };
      p[1][i] = { time, value: fin(h), color: HOT_COL };
      p[2][i] = { time, value: fin(b), color: BANKER_COL };
      p[3][i] = { time, value: fin(bankerMA), color: color.white };
      p[4][i] = { time, value: cfg.showTrendBand ? 2 : NaN };
      p[5][i] = { time, value: cfg.showTrendBand ? -2 : NaN };
      s.bandColors[i] = bullTrend ? BAND_BULL : bearTrend ? BAND_BEAR : "transparent";
      const validBull = !!crossUp && trendActive;
      const validBear = !!crossDown && trendActive;
      p[6][i] = { time, value: cfg.showDots && validBull ? fin(bankerMA) : NaN, color: cfg.dotUpCol };
      p[7][i] = { time, value: cfg.showDots && validBear ? fin(bankerMA) : NaN, color: cfg.dotDnCol };
      p[8][i] = { time, value: cfg.showHTF ? fin(bHtf) : NaN, color: gt(bHtf, bHtfMa) ? HTF_BULL : HTF_BEAR };
      p[9][i] = { time, value: cfg.showHTF ? fin(bHtfMa) : NaN, color: HTF_MA_COL };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: hlineConfig.map((hl) => ({
          value: hl.price,
          options: { title: hl.title, color: hl.color, linestyle: hl.linestyle, linewidth: hl.linewidth }
        })),
        fills: [{ plot1: "plot4", plot2: "plot5", colors: s.bandColors.slice() }]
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
var SmartMcdxFinalPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SmartMcdxFinalPro,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
