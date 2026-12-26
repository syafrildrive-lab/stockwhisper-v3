import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/x5-smooth-ema.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  emaLen: 9,
  bullColor: "rgba(0, 230, 119, 0.25)",
  bearColor: "rgba(245, 2, 2, 0.22)"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "emaLen", type: "int", title: "Base Length", defval: 9 },
  { id: "bullColor", type: "color", title: "Bull Color", defval: "rgba(0, 230, 119, 0.25)" },
  { id: "bearColor", type: "color", title: "Bear Color", defval: "rgba(245, 2, 2, 0.22)" }
];
var plotConfig = [
  { id: "plot0", title: "fl1", color: "rgba(0, 230, 119, 0.25)", lineWidth: 1 },
  { id: "plot1", title: "fl2", color: "rgba(0, 230, 119, 0.25)", lineWidth: 1 },
  { id: "plot2", title: "fl3", color: "rgba(0, 230, 119, 0.25)", lineWidth: 1 },
  { id: "plot3", title: "fl4", color: "rgba(0, 230, 119, 0.25)", lineWidth: 1 },
  { id: "plot4", title: "fl5", color: "rgba(0, 230, 119, 0.25)", lineWidth: 1 },
  { id: "plot5", title: "fl0", color: "rgba(0, 230, 119, 0.25)", lineWidth: 1 }
];
var metadata = {
  title: "x5-smooth-ema[t90]",
  shortTitle: "x5ema[t90]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function line(s, k, i, time, x, bull, bear) {
  const vals = s.vals[k];
  vals[i] = x;
  const color = i > 0 && gt(x, vals[i - 1]) ? bull : bear;
  s.lines[k][i] = { time, value: x, color };
  return color;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.emaLen;
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const mainEma = taStep.ema(len);
      const sma = new WindowSma(len);
      const ema = taStep.ema(len);
      const rma = taStep.rma(len);
      const wma = taStep.wma();
      const vwma = new WindowVwma(len);
      const s = {
        mainEma,
        sma,
        ema,
        rma,
        wma,
        vwma,
        vals: [[], [], [], [], []],
        lines: [[], [], [], [], [], []],
        steps: [mainEma, sma, ema, rma, wma, vwma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.vals, ...s.lines];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const mainEMA = s.mainEma.step(value(b));
      const baseEMA = mainEMA;
      line(s, 0, i, time, s.sma.step(mainEMA), cfg.bullColor, cfg.bearColor);
      line(s, 1, i, time, s.ema.step(mainEMA), cfg.bullColor, cfg.bearColor);
      line(s, 2, i, time, s.rma.step(mainEMA), cfg.bullColor, cfg.bearColor);
      line(s, 3, i, time, s.wma.step(mainEMA, len), cfg.bullColor, cfg.bearColor);
      const vwmaColor = line(s, 4, i, time, s.vwma.step(mainEMA, b.volume ?? NaN), cfg.bullColor, cfg.bearColor);
      s.lines[5][i] = { time, value: baseEMA, color: vwmaColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.lines[0].slice(),
          plot1: s.lines[1].slice(),
          plot2: s.lines[2].slice(),
          plot3: s.lines[3].slice(),
          plot4: s.lines[4].slice(),
          plot5: s.lines[5].slice()
        }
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
var X5SmoothEma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  X5SmoothEma,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
