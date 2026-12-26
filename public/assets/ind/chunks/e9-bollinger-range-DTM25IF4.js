import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  WindowStdev,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/e9-bollinger-range.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 40,
  maType: "EMA",
  src: "ohlc4",
  offset: 0,
  showHB: false,
  colTrndUp: "#97ff9c",
  colTrndDn: "rgb(250, 86, 143)",
  mult: 1,
  mult1: 2,
  mult2: 3,
  mult3: 3.5
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 40, min: 1 },
  { id: "maType", type: "string", title: "Basis MA Type", defval: "EMA", options: ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"] },
  { id: "src", type: "source", title: "Source", defval: "ohlc4" },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 },
  { id: "showHB", type: "bool", title: "Show Highlight Price Bars", defval: false },
  { id: "colTrndUp", type: "color", title: "Trend Up", defval: "#97ff9c" },
  { id: "colTrndDn", type: "color", title: "Trend Down", defval: "rgb(250, 86, 143)" },
  { id: "mult", type: "float", title: "StdDev Bands 1", defval: 1, min: 1e-3, max: 50 },
  { id: "mult1", type: "float", title: "StdDev Bands 2", defval: 2, min: 1e-3, max: 50 },
  { id: "mult2", type: "float", title: "StdDev Bands 3", defval: 3, min: 1e-3, max: 50 },
  { id: "mult3", type: "float", title: "StdDev Bands 4", defval: 3.5, min: 1e-3, max: 50 }
];
var UPPER1 = String(color.rgb(246, 125, 135, 100));
var LOWER1 = String(color.rgb(165, 249, 135, 77));
var UPPER2 = String(color.rgb(246, 125, 135, 77));
var LOWER2 = String(color.rgb(165, 249, 135, 83));
var UPPER3 = "#f67d8723";
var LOWER3 = "#a5f98728";
var UPPER4 = "#f67d874a";
var LOWER4 = "#a5f98725";
var BASIS = String(color.rgb(255, 255, 255));
var plotConfig = [
  { id: "plot0", title: "EMA1", color: "#6e65eb", lineWidth: 3 },
  { id: "plot1", title: "EMA2", color: color.red, lineWidth: 3 },
  { id: "plot2", title: "Basis", color: BASIS, lineWidth: 1 },
  { id: "plot3", title: "Upper", color: UPPER1, lineWidth: 1 },
  { id: "plot4", title: "Lower", color: LOWER1, lineWidth: 1 },
  { id: "plot5", title: "Upper", color: UPPER2, lineWidth: 1 },
  { id: "plot6", title: "Lower", color: LOWER2, lineWidth: 1 },
  { id: "plot7", title: "Upper", color: UPPER3, lineWidth: 1 },
  { id: "plot8", title: "Lower", color: LOWER3, lineWidth: 1 },
  { id: "plot9", title: "Upper", color: UPPER4, lineWidth: 2 },
  { id: "plot10", title: "Lower", color: LOWER4, lineWidth: 2 }
];
var metadata = {
  title: "E9 Bollinger Range",
  shortTitle: "E9 BRange",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var BAND_COLORS = [BASIS, UPPER1, LOWER1, UPPER2, LOWER2, UPPER3, LOWER3, UPPER4, LOWER4];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const mults = [cfg.mult, cfg.mult, cfg.mult1, cfg.mult1, cfg.mult2, cfg.mult2, cfg.mult3, cfg.mult3];
  const band = (k, basis, sd) => k === 0 ? basis : basis + (k % 2 === 1 ? 1 : -1) * (mults[k - 1] * sd);
  const maStep = () => {
    const len = cfg.length;
    switch (cfg.maType) {
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return new WindowVwma(len);
      default: {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const ema1 = taStep.ema(20);
      const ema2 = taStep.ema(150);
      const ma = maStep();
      const dev = new WindowStdev(cfg.length);
      const up = taStep.crossover();
      const dn = taStep.crossunder();
      const s = {
        ema1,
        ema2,
        ma,
        dev,
        up,
        dn,
        basis: [],
        sd: [],
        plot0: [],
        plot1: [],
        bands: BAND_COLORS.map(() => []),
        barColors: [],
        markers: [],
        steps: [ema1, ema2, ma, dev, up, dn],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.markers];
      s.series = [s.basis, s.sd, s.plot0, s.plot1, ...cfg.offset === 0 ? s.bands : []];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const c = b.close;
      s.plot0[i] = { time: t, value: s.ema1.step(c), color: "#6e65eb" };
      s.plot1[i] = { time: t, value: s.ema2.step(c), color: color.red };
      const v = value(b);
      const basis = s.ma.step(v, b.volume ?? NaN);
      const sd = s.dev.step(v);
      s.basis[i] = basis;
      s.sd[i] = sd;
      if (cfg.offset === 0) {
        for (let k = 0; k < 9; k++) {
          const x = band(k, basis, sd);
          s.bands[k][i] = { time: t, value: Number.isFinite(x) ? x : NaN, color: BAND_COLORS[k] };
        }
      }
      const crossUp = s.up.step(c, basis);
      const crossDn = s.dn.step(c, basis);
      if (cfg.showHB) {
        const col = gt(c, basis) ? cfg.colTrndUp : lt(c, basis) ? cfg.colTrndDn : null;
        if (col)
          s.barColors.push({ time: t, color: col });
      }
      if (crossUp)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.white, size: "tiny" });
      if (crossDn)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.white, size: "tiny" });
    },
    result(s, bars) {
      const n = bars.length;
      let bands;
      if (cfg.offset === 0) {
        bands = s.bands.map((p) => p.slice());
      } else {
        const interval = barInterval(bars);
        bands = BAND_COLORS.map((col, k) => {
          const out = [];
          for (let i = 0; i < n; i++) {
            const j = i + cfg.offset;
            if (j < 0)
              continue;
            const x = band(k, s.basis[i], s.sd[i]);
            out.push({ time: barTime(bars, j, interval), value: Number.isFinite(x) ? x : NaN, color: col });
          }
          return out;
        });
      }
      const plots = { plot0: s.plot0.slice(), plot1: s.plot1.slice() };
      bands.forEach((p, k) => {
        plots[`plot${k + 2}`] = p;
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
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
var E9BollingerRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  E9BollingerRange,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
