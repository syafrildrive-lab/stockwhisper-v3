import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/filter-ribbon.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 12,
  tolerance: 90,
  src: "close",
  lrLength: 90,
  bullColor: "#00ffbb",
  bearColor: "#ff1100"
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback Period", defval: 12, min: 2 },
  { id: "tolerance", type: "int", title: "Range Tolerance (%)", defval: 90, min: 0, max: 100 },
  { id: "src", type: "source", title: "Regression Source", defval: "close" },
  { id: "lrLength", type: "int", title: "Linear Regression Length", defval: 90, min: 1 },
  { id: "bullColor", type: "color", title: "Bull Ribbon Color", defval: "#00ffbb" },
  { id: "bearColor", type: "color", title: "Bear Ribbon Color", defval: "#ff1100" }
];
var LR_COLOR = String(color.new(color.white, 60));
var plotConfig = [
  { id: "plot0", title: "Ribbon Top", color: "#ff1100", lineWidth: 3 },
  { id: "plot1", title: "Ribbon Bottom", color: "#ff1100", lineWidth: 3 },
  // fill(plot(ribbon_top), plot(ribbon_bottom), ...): plots without a colour, drawn with the Pine default colour
  { id: "plot2", title: "Ribbon Top (fill)", color: "#2962FF", lineWidth: 1 },
  { id: "plot3", title: "Ribbon Bottom (fill)", color: "#2962FF", lineWidth: 1 },
  { id: "plot4", title: "Linear Regression", color: LR_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Filter Ribbon",
  shortTitle: "Filter Ribbon",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const k = cfg.lookback;
  const totalPairs = k * (k - 1) / 2;
  const threshold = totalPairs * (cfg.tolerance / 100);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        linreg: taStep.linreg(cfg.lrLength, 0),
        atr: taStep.atr(14),
        lr: [],
        cols: [],
        plots: Array.from({ length: 5 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.linreg, s.atr];
      s.series = [s.lr, s.cols, ...s.plots];
      return s;
    },
    bar(s, t, bars) {
      const bar = bars[t];
      const lrT = s.linreg.step(value(bar));
      const atr = s.atr.step(bar.high, bar.low, bar.close);
      const lr = s.lr;
      lr[t] = lrT;
      let trend = 0;
      for (let i = 0; i <= k - 2; i++) {
        for (let j = i + 1; j <= k - 1; j++) {
          const a = t - i >= 0 ? lr[t - i] : NaN;
          const b = t - j >= 0 ? lr[t - j] : NaN;
          trend += gt(a, b) ? 1 : gt(b, a) ? -1 : 0;
        }
      }
      const state = trend > threshold ? 1 : trend < -threshold ? -1 : 0;
      const intensity = Math.abs(trend) / totalPairs;
      const alpha = 90 - Math.trunc(intensity * 70);
      const col = String(color.new(state === 1 ? cfg.bullColor : cfg.bearColor, alpha));
      s.cols[t] = col;
      const offset = atr * 0.1;
      const top = lrT + offset;
      const bottom = lrT - offset;
      const time = bar.time;
      s.plots[0][t] = { time, value: top, color: col };
      s.plots[1][t] = { time, value: bottom, color: col };
      s.plots[2][t] = { time, value: top };
      s.plots[3][t] = { time, value: bottom };
      s.plots[4][t] = { time, value: lrT, color: LR_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        // fill(plot(ribbon_top), plot(ribbon_bottom), color = ribbon_col)
        fills: [{ plot1: "plot2", plot2: "plot3", colors: s.cols.slice() }]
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
var FilterRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FilterRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
