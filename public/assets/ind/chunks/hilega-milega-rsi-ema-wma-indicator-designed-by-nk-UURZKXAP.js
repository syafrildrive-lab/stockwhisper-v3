import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hilega-milega-rsi-ema-wma-indicator-designed-by-nk.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 9,
  wmaLength: 21,
  emaLength: 3,
  adjustableMiddleLine: 50
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "len", type: "int", title: "RSI Length", defval: 9, min: 1 },
  { id: "wmaLength", type: "int", title: "WMA Length", defval: 21 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 3 },
  { id: "adjustableMiddleLine", type: "int", title: "Adjustable Middle Line", defval: 50 }
];
var RSI_COLOR = String(color.new(color.black, 0));
var WMA_COLOR = String(color.new(color.red, 0));
var EMA_COLOR = String(color.new(color.green, 0));
var OVERSOLD_COLOR = String(color.new(color.red, 90));
var OVERBOUGHT_COLOR = String(color.new(color.blue, 90));
var DEFAULT_PLOT_COLOR = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "RSI", color: RSI_COLOR, lineWidth: 1 },
  { id: "plot1", title: "WMA", color: WMA_COLOR, lineWidth: 2 },
  { id: "plot2", title: "EMA", color: EMA_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Middle Line Reference", color: DEFAULT_PLOT_COLOR, lineWidth: 1 },
  { id: "plot4", title: "Oversold", color: OVERSOLD_COLOR, lineWidth: 1, display: "none" },
  { id: "plot5", title: "Overbought", color: OVERBOUGHT_COLOR, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Hilega-Milega-RSI-EMA-WMA indicator designed by NK",
  shortTitle: "Hilega-Milega-RSI-EMA-WMA indicator designed by NK",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const mid = cfg.adjustableMiddleLine;
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const up = taStep.rma(cfg.len);
      const down = taStep.rma(cfg.len);
      const wma = taStep.wma();
      const ema = taStep.ema(cfg.emaLength);
      const s = {
        up,
        down,
        wma,
        ema,
        plots: [[], [], [], [], [], []],
        steps: [up, down, wma, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const c = i > 0 ? value(bars[i]) - value(bars[i - 1]) : NaN;
      const u = s.up.step(isNaN(c) ? NaN : Math.max(c, 0));
      const d = s.down.step(isNaN(c) ? NaN : -Math.min(c, 0));
      const rsi = eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
      const wma = s.wma.step(rsi, cfg.wmaLength);
      const ema = s.ema.step(rsi);
      const p = s.plots;
      p[0][i] = { time: t, value: rsi, color: RSI_COLOR };
      p[1][i] = { time: t, value: wma, color: WMA_COLOR };
      p[2][i] = { time: t, value: ema, color: EMA_COLOR };
      p[3][i] = { time: t, value: mid, color: DEFAULT_PLOT_COLOR };
      p[4][i] = { time: t, value: gt(rsi, mid) ? rsi : mid, color: OVERSOLD_COLOR };
      p[5][i] = { time: t, value: gt(rsi, mid) ? mid : rsi, color: OVERBOUGHT_COLOR };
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
          plot5: p[5].slice()
        },
        hlines: [
          { value: mid, options: { title: "Adjustable Middle Line", color: color.gray, linestyle: "dashed" } },
          { value: 50, options: { title: "Default Middle Line", color: "#b2b5be", linestyle: "dashed" } }
        ],
        fills: [
          // fill(obsd, ref, color.new(color.red, 90), title = "Oversold")
          { plot1: "plot4", plot2: "plot3", options: { title: "Oversold", color: OVERSOLD_COLOR } },
          // fill(obbt, ref, color.new(color.blue, 90), title = "Overbought")
          { plot1: "plot5", plot2: "plot3", options: { title: "Overbought", color: OVERBOUGHT_COLOR } }
        ]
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
var HilegaMilegaRsiEmaWma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HilegaMilegaRsiEmaWma,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
