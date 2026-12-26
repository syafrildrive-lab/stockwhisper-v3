import {
  WindowExtreme,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-quality.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  vqiLen: 14,
  vqiSmoothingLen: 5,
  stdevMultiplier1: 1,
  stdevMultiplier2: 2,
  stdevMultiplier3: 3,
  normalizationLength: 200,
  displayAsColumns: false,
  showCandles: false
};
var inputConfig = [
  { id: "vqiLen", type: "int", title: "VQI Length", defval: 14 },
  { id: "vqiSmoothingLen", type: "int", title: "VQI Smoothing Length", defval: 5 },
  { id: "stdevMultiplier1", type: "float", title: "Stdev Multiplier #1", defval: 1 },
  { id: "stdevMultiplier2", type: "float", title: "Stdev Multiplier #2", defval: 2 },
  { id: "stdevMultiplier3", type: "float", title: "Stdev Multiplier #3", defval: 3 },
  { id: "normalizationLength", type: "int", title: "Normalization Lookback", defval: 200, min: 50 },
  { id: "displayAsColumns", type: "bool", title: "Display as Columns?", defval: false },
  { id: "showCandles", type: "bool", title: "Show Candles", defval: false }
];
var UP_COL = color.lime;
var DOWN_COL = String(color.rgb(255, 0, 0));
var U1 = String(color.new(color.teal, 0));
var U2 = String(color.new(color.teal, 30));
var U3 = String(color.new(color.teal, 60));
var L1 = String(color.new("#ffffff", 0));
var L2 = String(color.new("#a8a8a8", 30));
var L3 = String(color.new("#353434", 35));
var plotConfig = [
  { id: "plot0", title: "AVQ", color: UP_COL, lineWidth: 2 },
  { id: "plot1", title: "Upper 1 stdev", color: U1, lineWidth: 1 },
  { id: "plot2", title: "Upper 2 stdev", color: U2, lineWidth: 1 },
  { id: "plot3", title: "Upper 3 stdev", color: U3, lineWidth: 1 },
  { id: "plot4", title: "Lower 1 stdev", color: L1, lineWidth: 1 },
  { id: "plot5", title: "Lower 2 stdev", color: L2, lineWidth: 1 },
  { id: "plot6", title: "Lower 3 stdev", color: L3, lineWidth: 1 }
];
var metadata = {
  title: "Volatility Quality [Alpha Extract]",
  shortTitle: "Volatility Quality [Alpha Extract]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const normalizeVQI = true;
  const mults = [cfg.stdevMultiplier1, cfg.stdevMultiplier2, cfg.stdevMultiplier3];
  const cols = [U1, U2, U3, L1, L2, L3];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const tr = taStep.tr(false);
      const emaRaw = taStep.ema(cfg.vqiLen);
      const emaSmooth = taStep.ema(cfg.vqiSmoothingLen);
      const dev = new WindowStdev(cfg.vqiLen);
      const hi = new WindowExtreme(false, cfg.normalizationLength);
      const lo = new WindowExtreme(true, cfg.normalizationLength);
      const s = {
        tr,
        emaRaw,
        emaSmooth,
        dev,
        hi,
        lo,
        plots: [[], [], [], [], [], [], []],
        markers: [],
        candles: [],
        steps: [tr, emaRaw, emaSmooth, dev, hi, lo],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.candles];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const barRange = s.tr.step(b.high, b.low, b.close);
      const weightedVol = barRange * (gt(b.close, b.open) ? 1 : gt(b.open, b.close) ? -1 : 0);
      const sm = s.emaSmooth.step(s.emaRaw.step(weightedVol));
      const sd = s.dev.step(sm);
      const hiV = s.hi.step(sm);
      const loV = s.lo.step(sm);
      const range = hiV - loV;
      const doNorm = normalizeVQI && gt(range, 0);
      const f = (x) => doNorm ? ((x - loV) / range - 0.5) * 200 : x;
      const norm = f(sm);
      const p = s.plots;
      p[0][i] = { time, value: fin(norm), color: ge(norm, 0) ? UP_COL : DOWN_COL };
      let up3 = NaN;
      let lo3 = NaN;
      for (let k = 0; k < 6; k++) {
        const raw = k < 3 ? sm + sd * mults[k] : sm - sd * mults[k - 3];
        const v = f(raw);
        if (k === 2)
          up3 = v;
        if (k === 5)
          lo3 = v;
        p[k + 1][i] = { time, value: fin(v), color: cols[k] };
      }
      if (cfg.showCandles) {
        const c = ge(norm, 0) ? color.lime : color.red;
        s.candles.push({
          time,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          color: c,
          wickColor: c,
          borderColor: c,
          forceOverlay: true
        });
      }
      if (normalizeVQI && ge(up3, 200)) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "\u2304",
          textColor: color.red,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (normalizeVQI && le(lo3, -200)) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "\u2303",
          textColor: color.lime,
          size: "tiny",
          forceOverlay: true
        });
      }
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
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } },
          { value: 100, options: { title: "+100", color: String(color.new(color.white, 70)), linestyle: "dotted" } },
          { value: -100, options: { title: "-100", color: String(color.new(color.white, 70)), linestyle: "dotted" } }
        ],
        markers: s.markers.slice(),
        plotCandles: { vqiCandles: s.candles.slice() }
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
var VolatilityQuality = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolatilityQuality,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
