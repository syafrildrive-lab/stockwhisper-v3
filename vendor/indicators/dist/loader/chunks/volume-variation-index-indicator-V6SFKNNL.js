import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-variation-index-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  activeAvg: "YES",
  avgPeriod: 10
};
var inputConfig = [
  { id: "activeAvg", type: "string", title: "Show Average Variation", defval: "YES", options: ["NO", "YES"] },
  { id: "avgPeriod", type: "int", title: "Avarage Period", defval: 10 }
];
var GREEN = String(color.rgb(0, 255, 8));
var RED = String(color.rgb(255, 0, 0));
var ZERO_COLOR = String(color.new(color.gray, 100));
var plotConfig = [
  { id: "plot0", title: "Volume Increase", color: GREEN, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Volume Decrease", color: RED, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Average Variation", color: "#ffffff", lineWidth: 1 },
  { id: "plot3", title: "Baseline Zero", color: ZERO_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Volume Variation Index [The Quant Science]",
  shortTitle: "Volume Variation Index [The Quant Science]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const active = cfg.activeAvg === "YES";
  return {
    init() {
      const sma = new WindowSma(cfg.avgPeriod);
      const s = {
        sma,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        top: [],
        bottom: [],
        steps: [sma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.top, s.bottom];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = i > 0 ? (bars[i - 1].volume ?? NaN) - (b.volume ?? NaN) : NaN;
      const avg = s.sma.step(v);
      const average = active ? fin(avg) : NaN;
      s.plot0[i] = { time: t, value: gt(v, 0) ? v : 0, color: GREEN };
      s.plot1[i] = { time: t, value: lt(v, 0) ? v : 0, color: RED };
      s.plot2[i] = { time: t, value: average, color: "#ffffff" };
      s.plot3[i] = { time: t, value: 0, color: ZERO_COLOR };
      s.top[i] = isNaN(average) ? NaN : Math.max(average, 0);
      s.bottom[i] = isNaN(average) ? NaN : Math.min(average, 0);
    },
    result(s, bars) {
      const n = bars.length;
      const same = (c) => new Array(n).fill(c);
      const fills = [
        { plot1: "plot2", plot2: "plot3", options: { title: "Gradient +" }, gradient: {
          topValue: s.top.slice(),
          bottomValue: s.bottom.slice(),
          topColor: same(String(color.new(color.green, 50))),
          bottomColor: same(String(color.new(color.green, 90)))
        } },
        { plot1: "plot2", plot2: "plot3", options: { title: "Gradient -" }, gradient: {
          topValue: s.top.slice(),
          bottomValue: s.bottom.slice(),
          topColor: same(String(color.new(color.red, 90))),
          bottomColor: same(String(color.new(color.red, 50)))
        } }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills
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
var VolumeVariationIndexIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeVariationIndexIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
