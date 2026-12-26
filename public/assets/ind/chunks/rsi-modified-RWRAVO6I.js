import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-modified.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  period: 14,
  rsiRange: 100,
  maPeriod: 9,
  overboughtLevel: 70,
  oversoldLevel: 30
};
var inputConfig = [
  { id: "period", type: "int", title: "Period", defval: 14, min: 1 },
  { id: "rsiRange", type: "float", title: "Range", defval: 100, min: 1, max: 100 },
  { id: "maPeriod", type: "int", title: "RSI MA Period", defval: 9, min: 1 },
  { id: "overboughtLevel", type: "float", title: "Overbought", defval: 70, min: 0, max: 100 },
  { id: "oversoldLevel", type: "float", title: "Oversold", defval: 30, min: 0, max: 100 }
];
var OB_COLOR = String(color.rgb(38, 86, 255));
var OS_COLOR = String(color.rgb(255, 65, 54));
var MID_COLOR = String(color.rgb(0, 176, 91));
var MA_COLOR = String(color.rgb(255, 137, 75));
var plotConfig = [
  { id: "plot0", title: "Overbought Fill Source", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Oversold Fill Source", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Overbought Fill Level", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Oversold Fill Level", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "RSI", color: MID_COLOR, lineWidth: 2 },
  { id: "plot5", title: "RSI MA", color: MA_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Barchart RSI Modified",
  shortTitle: "RSI Mod",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const upperRangeValue = 50 + cfg.rsiRange / 2;
  const lowerRangeValue = 50 - cfg.rsiRange / 2;
  const ob = cfg.overboughtLevel;
  const os = cfg.oversoldLevel;
  const rsiColor = (v) => ge(v, ob) ? OB_COLOR : ge(os, v) ? OS_COLOR : MID_COLOR;
  return {
    init() {
      const up = new WindowSma(cfg.period);
      const down = new WindowSma(cfg.period);
      const ma = new WindowSma(cfg.maPeriod);
      const s = {
        up,
        down,
        ma,
        plots: Array.from({ length: 6 }, () => []),
        steps: [up, down, ma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const d = i > 0 ? bars[i].close - bars[i - 1].close : NaN;
      const avgUp = s.up.step(isNaN(d) ? NaN : Math.max(d, 0));
      const avgDown = s.down.step(isNaN(d) ? NaN : Math.max(-d, 0));
      const total = avgUp + avgDown;
      const rsi = eq(total, 0) ? 50 : avgUp / total * 100;
      const rsiMa = s.ma.step(rsi);
      const p = s.plots;
      p[0][i] = { time, value: gt(rsi, ob) ? rsi : NaN };
      p[1][i] = { time, value: gt(os, rsi) ? rsi : NaN };
      p[2][i] = { time, value: ob };
      p[3][i] = { time, value: os };
      p[4][i] = { time, value: rsi, color: rsiColor(rsi) };
      p[5][i] = { time, value: rsiMa, color: MA_COLOR };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const gray = color.gray;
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
          { value: upperRangeValue, options: { title: "Upper Range", color: String(color.new(gray, 70)), linestyle: "dashed" } },
          { value: ob, options: { title: "Overbought", color: String(color.new(gray, 25)), linestyle: "dashed" } },
          { value: 50, options: { title: "Midpoint", color: String(color.new(gray, 45)), linestyle: "dotted" } },
          { value: os, options: { title: "Oversold", color: String(color.new(gray, 25)), linestyle: "dashed" } },
          { value: lowerRangeValue, options: { title: "Lower Range", color: String(color.new(gray, 70)), linestyle: "dashed" } }
        ],
        fills: [
          {
            plot1: "plot0",
            plot2: "plot2",
            options: { title: "Overbought Solid Fill" },
            colors: new Array(n).fill(String(color.new(OB_COLOR, 70)))
          },
          {
            plot1: "plot1",
            plot2: "plot3",
            options: { title: "Oversold Solid Fill" },
            colors: new Array(n).fill(String(color.new(OS_COLOR, 70)))
          }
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
var RsiModified = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiModified,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
