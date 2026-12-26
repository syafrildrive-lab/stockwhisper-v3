import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/donchian-trend-ribbon.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  dlen: 20
};
var inputConfig = [
  { id: "dlen", type: "int", title: "Donchian Channel Period", defval: 20, min: 10 }
];
var plotConfig = [
  { id: "plot0", title: "Layer 1", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Layer 2", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Layer 3", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot3", title: "Layer 4", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot4", title: "Layer 5", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot5", title: "Layer 6", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot6", title: "Layer 7", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot7", title: "Layer 8", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot8", title: "Layer 9", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot9", title: "Layer 10", color: "#00FF00", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Donchian Trend Ribbon",
  shortTitle: "DTR",
  overlay: false
};
function study(inputs) {
  const { dlen } = { ...defaultInputs, ...inputs };
  const warmup = dlen;
  return {
    init() {
      const hi = Array.from({ length: 10 }, () => taStep.highest());
      const lo = Array.from({ length: 10 }, () => taStep.lowest());
      const s = {
        hi,
        lo,
        hh: Array.from({ length: 10 }, () => []),
        ll: Array.from({ length: 10 }, () => []),
        trend: Array.from({ length: 10 }, () => []),
        points: Array.from({ length: 10 }, () => []),
        steps: [...hi, ...lo],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.hh, ...s.ll, ...s.trend, ...s.points];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      for (let offset = 0; offset < 10; offset++) {
        const len = dlen - offset;
        const hh = s.hh[offset];
        const ll = s.ll[offset];
        const trend = s.trend[offset];
        hh[i] = s.hi[offset].step(b.high, len);
        ll[i] = s.lo[offset].step(b.low, len);
        const prevHh = i > 0 ? hh[i - 1] ?? 0 : 0;
        const prevLl = i > 0 ? ll[i - 1] ?? 0 : 0;
        if (close > prevHh) {
          trend[i] = 1;
        } else if (close < prevLl) {
          trend[i] = -1;
        } else {
          trend[i] = i > 0 ? trend[i - 1] : 0;
        }
      }
      const mt = s.trend[0][i];
      for (let l = 0; l < 10; l++) {
        const value = (l + 1) * 5;
        if (i < warmup) {
          s.points[l][i] = { time: b.time, value: NaN };
          continue;
        }
        const lt = s.trend[l][i];
        let color;
        if (mt === 1) {
          color = lt === 1 ? "#00FF00" : "rgba(0,255,0,0.62)";
        } else if (mt === -1) {
          color = lt === -1 ? "#FF0000" : "rgba(255,0,0,0.62)";
        } else {
          color = "#787B86";
        }
        s.points[l][i] = { time: b.time, value, color };
      }
    },
    result(s) {
      const plots = {};
      for (let l = 0; l < 10; l++)
        plots[`plot${l}`] = s.points[l].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var DonchianTrendRibbon = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DonchianTrendRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
