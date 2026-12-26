import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fast-wma.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  coltype: "ETHBTC",
  bc: true,
  pl: false,
  wmasrc: "close",
  wmasrclen: 13,
  wmalen: 10,
  wwl: 1.016,
  wws: 1.05,
  nwmalen: 26,
  lt: 0.03,
  st: 0.032
};
var inputConfig = [
  { id: "coltype", type: "string", title: "Color Type", defval: "ETHBTC", options: ["Trend", "ETHBTC", "SOLETH", "SOLBTC"], group: "Plots" },
  { id: "bc", type: "bool", title: "Bar Color", defval: true, group: "Plots" },
  { id: "pl", type: "bool", title: "Plot Logic", defval: false, group: "Plots" },
  { id: "wmasrc", type: "source", title: "Source", defval: "close", group: "WMA" },
  { id: "wmasrclen", type: "int", title: "Source Length", defval: 13, group: "WMA" },
  { id: "wmalen", type: "int", title: "WMA Length", defval: 10, group: "WMA" },
  { id: "wwl", type: "float", title: "WMA Upper Weight", defval: 1.016, step: 2e-3, group: "WMA" },
  { id: "wws", type: "float", title: "WMA Lower Weight", defval: 1.05, step: 2e-3, group: "WMA" },
  { id: "nwmalen", type: "int", title: "Length", defval: 26, group: "NWMA" },
  { id: "lt", type: "float", title: "Long Threshold", defval: 0.03, step: 5e-3, group: "NWMA" },
  { id: "st", type: "float", title: "Short Threshold", defval: 0.032, step: 5e-3, group: "NWMA" }
];
var plotConfig = [
  { id: "plot0", title: "NMA", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "WMA", color: color.blue, lineWidth: 3, forceOverlay: true },
  { id: "plot2", title: "Upper Band", color: color.blue, lineWidth: 1, forceOverlay: true },
  { id: "plot3", title: "Lower Band", color: color.blue, lineWidth: 1, forceOverlay: true },
  { id: "plot4", title: "Upper Source SD", color: color.blue, lineWidth: 1, forceOverlay: true },
  { id: "plot5", title: "Lower Source SD", color: color.blue, lineWidth: 1, forceOverlay: true }
];
var metadata = {
  title: "Fast WMA",
  shortTitle: "WMA",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var COLOURS = {
  Trend: [color.lime, color.red],
  ETHBTC: [color.yellow, color.blue],
  SOLETH: [color.green, color.yellow],
  SOLBTC: [color.green, color.blue]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.wmasrc);
  const [upCol, downCol] = COLOURS[cfg.coltype] ?? COLOURS.ETHBTC;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.wmasrc) ? null : "source of another study",
    init() {
      const s = {
        wma: taStep.wma(),
        wcd: new WindowStdev(cfg.wmasrclen),
        wmaN: taStep.wma(),
        arrowL: taStep.crossover(),
        arrowS: taStep.crossunder(),
        col: [],
        plots: [[], [], [], [], [], []],
        fill80: [],
        fill95: [],
        candles: [],
        arrowBars: [],
        arrowKinds: [],
        steps: [],
        vars: { prevSignal: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.wma, s.wcd, s.wmaN, s.arrowL, s.arrowS];
      s.lists = [s.arrowBars, s.arrowKinds];
      s.series = [s.col, ...s.plots, s.fill80, s.fill95, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const src = value(b);
      const wma = s.wma.step(src, cfg.wmalen);
      const wcd = s.wcd.step(src);
      const wmaN = s.wmaN.step(src, cfg.nwmalen);
      const wmah = wma * cfg.wwl;
      const wmal = wma * cfg.wws;
      const wcsdh = src + wcd;
      const wcsdl = src - wcd;
      const nwma = src / wmaN - 1;
      const long = gt(wcsdl, wmah) && gt(nwma, cfg.lt);
      const short = lt(wcsdh, wmal) && lt(nwma, cfg.st);
      const signal = long ? 1 : short ? -1 : v.prevSignal;
      v.prevSignal = signal;
      const col = gt(signal, 0) ? upCol : downCol;
      s.col[i] = col;
      const sdCol = cfg.pl ? col : "transparent";
      const p = s.plots;
      p[0][i] = { time, value: fin(nwma), color: col };
      p[1][i] = { time, value: fin(wma), color: col };
      p[2][i] = { time, value: fin(wmah), color: col };
      p[3][i] = { time, value: fin(wmal), color: col };
      p[4][i] = { time, value: fin(wcsdh), color: sdCol };
      p[5][i] = { time, value: fin(wcsdl), color: sdCol };
      s.fill80[i] = cfg.pl ? String(color.new(col, 80)) : "transparent";
      s.fill95[i] = cfg.pl ? String(color.new(col, 95)) : "transparent";
      const c = cfg.bc ? col : "transparent";
      s.candles[i] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: c,
        wickColor: c,
        borderColor: c,
        forceOverlay: true
      };
      if (s.arrowL.step(signal, 0)) {
        s.arrowBars.push(i);
        s.arrowKinds.push(0);
      }
      if (s.arrowS.step(signal, 0)) {
        s.arrowBars.push(i);
        s.arrowKinds.push(1);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const ab = s.arrowBars;
      const interval = ab.length > 0 && ab[ab.length - 1] + 1 >= n ? barInterval(bars) : void 0;
      const markers = [];
      for (let k = 0; k < ab.length; k++) {
        const i = ab[k];
        const time = barTime(bars, i + 1, interval);
        if (s.arrowKinds[k] === 0) {
          markers.push({ time, position: "belowBar", shape: "triangleUp", color: s.col[i], size: "tiny", forceOverlay: true });
        } else {
          markers.push({ time, position: "aboveBar", shape: "triangleDown", color: s.col[i], size: "tiny", forceOverlay: true });
        }
      }
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        hlines: [
          { value: cfg.lt, options: { title: "Long Threshold", color: color.green, linestyle: "dashed" } },
          { value: cfg.st, options: { title: "Short Threshold", color: color.red, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "plot3", plot2: "plot2", options: { title: "Plots Background" }, colors: s.fill80.slice() },
          { plot1: "plot4", plot2: "plot5", options: { title: "Plots Background" }, colors: s.fill95.slice() }
        ],
        markers,
        plotCandles: { barColor: s.candles.slice() }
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
var FastWma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FastWma,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
