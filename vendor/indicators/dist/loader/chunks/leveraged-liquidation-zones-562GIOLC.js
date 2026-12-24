import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/leveraged-liquidation-zones.ts
import { color } from "oakscriptjs";
var C100 = String(color.new(color.red, 80));
var C75 = String(color.new(color.orange, 80));
var C50 = String(color.new(color.yellow, 80));
var C25 = String(color.new(color.green, 80));
var defaultInputs = {
  show100x: true,
  show75x: true,
  show50x: true,
  show25x: true,
  color100x: C100,
  color75x: C75,
  color50x: C50,
  color25x: C25
};
var inputConfig = [
  { id: "show100x", type: "bool", title: "Show 100x", defval: true },
  { id: "show75x", type: "bool", title: "Show 75x", defval: true },
  { id: "show50x", type: "bool", title: "Show 50x", defval: true },
  { id: "show25x", type: "bool", title: "Show 25x", defval: true },
  { id: "color100x", type: "color", title: "Color 100x", defval: C100 },
  { id: "color75x", type: "color", title: "Color 75x", defval: C75 },
  { id: "color50x", type: "color", title: "Color 50x", defval: C50 },
  { id: "color25x", type: "color", title: "Color 25x", defval: C25 }
];
var plotConfig = [
  { id: "plot0", title: "25x Sup", color: C25, lineWidth: 1 },
  { id: "plot1", title: "25x Inf", color: C25, lineWidth: 1 },
  { id: "plot2", title: "50x Sup", color: C50, lineWidth: 1 },
  { id: "plot3", title: "50x Inf", color: C50, lineWidth: 1 },
  { id: "plot4", title: "75x Sup", color: C75, lineWidth: 1 },
  { id: "plot5", title: "75x Inf", color: C75, lineWidth: 1 },
  { id: "plot6", title: "100x Sup", color: C100, lineWidth: 1 },
  { id: "plot7", title: "100x Inf", color: C100, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", color: C25 },
  { id: "fill1", plot1: "plot2", plot2: "plot3", color: C50 },
  { id: "fill2", plot1: "plot4", plot2: "plot5", color: C75 },
  { id: "fill3", plot1: "plot6", plot2: "plot7", color: C100 }
];
var metadata = {
  title: "Leveraged Liquidation Zones",
  shortTitle: "Leveraged Liquidation Zones",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const levels = [
    [cfg.show25x, 25, cfg.color25x],
    [cfg.show50x, 50, cfg.color50x],
    [cfg.show75x, 75, cfg.color75x],
    [cfg.show100x, 100, cfg.color100x]
  ];
  return {
    init() {
      const s = {
        plots: Array.from({ length: 8 }, () => []),
        fills: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, ...s.fills];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const price = i > 0 ? bars[i - 1].close : NaN;
      for (let k = 0; k < 4; k++) {
        const level = levels[k];
        const show = level[0];
        const col = level[2];
        const delta = price / level[1];
        s.plots[k * 2][i] = { time: b.time, value: show ? price + delta : NaN, color: col };
        s.plots[k * 2 + 1][i] = { time: b.time, value: show ? price - delta : NaN, color: col };
        s.fills[k][i] = col;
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
          plot6: p[6].slice(),
          plot7: p[7].slice()
        },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: cfg.color25x }, colors: s.fills[0].slice() },
          { plot1: "plot2", plot2: "plot3", options: { color: cfg.color50x }, colors: s.fills[1].slice() },
          { plot1: "plot4", plot2: "plot5", options: { color: cfg.color75x }, colors: s.fills[2].slice() },
          { plot1: "plot6", plot2: "plot7", options: { color: cfg.color100x }, colors: s.fills[3].slice() }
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
var LeveragedLiquidationZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig
};
export {
  LeveragedLiquidationZones,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
