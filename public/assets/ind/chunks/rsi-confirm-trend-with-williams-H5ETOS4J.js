import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-confirm-trend-with-williams.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  obr: 55,
  osr: 45,
  maType: "SMA",
  maLength: 14
};
var inputConfig = [
  { id: "obr", type: "int", title: "RSI Upper Threshold", defval: 55 },
  { id: "osr", type: "int", title: "RSI Lower Threshold", defval: 45 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA"], display: "data_window" },
  { id: "maLength", type: "int", title: "MA Length", defval: 14, display: "data_window" }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "RSI MA", color: color.orange, lineWidth: 1 }
];
var THRESHOLD_FILL = String(color.new("#9598a1", 70));
var hlineConfig = [
  { id: "hline_upper", price: 55, title: "RSI Upper Threshold", color: color.gray, linestyle: "dotted" },
  { id: "hline_lower", price: 45, title: "RSI Lower Threshold", color: color.gray, linestyle: "dotted" }
];
var fillConfig = [
  { id: "fill_threshold", plot1: "hline_upper", plot2: "hline_lower", color: THRESHOLD_FILL, title: "RSI Threshold Background" }
];
var metadata = {
  title: "RSI Confirm Trend with Williams (W%R)",
  shortTitle: "RSI W%R Trend",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const green = String(color.new(color.green, 70));
  const cyan = String(color.new("#89ede5", 70));
  const red = String(color.new(color.red, 70));
  const pink = String(color.new("#f28ec3", 70));
  return {
    init() {
      const hh = new WindowExtreme(false, 14);
      const ll = new WindowExtreme(true, 14);
      const rsi = taStep.rsi(14);
      const ma = cfg.maType === "SMA" ? new WindowSma(cfg.maLength) : cfg.maType === "EMA" ? taStep.ema(cfg.maLength) : null;
      const s = {
        hh,
        ll,
        rsi,
        ma,
        plot0: [],
        plot1: [],
        bgColors: [],
        steps: [hh, ll, rsi, ...ma ? [ma] : []],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hmax = s.hh.step(b.high);
      const range = hmax - s.ll.step(b.low);
      const percentR = range === 0 ? NaN : 100 * (b.close - hmax) / range;
      const rsi = s.rsi.step(b.close);
      const rsiMA = s.ma ? s.ma.step(rsi) : NaN;
      const up = ge(rsi, cfg.obr);
      const down = le(rsi, cfg.osr);
      const c = up && ge(percentR, -20) ? green : up ? cyan : down && le(percentR, -80) ? red : down ? pink : null;
      if (c)
        s.bgColors.push({ time: b.time, color: c });
      s.plot0[i] = { time: b.time, value: rsi, color: color.blue };
      s.plot1[i] = { time: b.time, value: rsiMA, color: color.orange };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: cfg.obr, options: { title: "RSI Upper Threshold", color: color.gray, linestyle: "dotted" } },
          { value: cfg.osr, options: { title: "RSI Lower Threshold", color: color.gray, linestyle: "dotted" } }
        ],
        fills: [
          {
            plot1: "hline_upper",
            plot2: "hline_lower",
            options: { title: "RSI Threshold Background" },
            colors: new Array(n).fill(THRESHOLD_FILL)
          }
        ],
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
var RsiConfirmTrendWithWilliams = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  RsiConfirmTrendWithWilliams,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
