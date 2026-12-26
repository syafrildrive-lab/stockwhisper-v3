import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-zones.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showZone1: true,
  showZone2: true,
  showZone3: true,
  zone1: 50,
  zone2: 100,
  zone3: 200
};
var inputConfig = [
  { id: "showZone1", type: "bool", title: "Show Zone 1?", defval: true },
  { id: "showZone2", type: "bool", title: "Show Zone 2?", defval: true },
  { id: "showZone3", type: "bool", title: "Show Zone 3?", defval: true },
  { id: "zone1", type: "int", title: "Zone 1 Period", defval: 50, min: 1 },
  { id: "zone2", type: "int", title: "Zone 2 Period", defval: 100, min: 1 },
  { id: "zone3", type: "int", title: "Zone 3 Period", defval: 200, min: 1 }
];
var lime = String(color.new(color.lime, 50));
var orange = String(color.new(color.orange, 50));
var red = String(color.new(color.red, 50));
var plotConfig = [
  { id: "plot0", title: "EMA 1", color: lime, lineWidth: 1 },
  { id: "plot1", title: "SMA 1", color: lime, lineWidth: 1 },
  { id: "plot2", title: "EMA 2", color: orange, lineWidth: 1 },
  { id: "plot3", title: "SMA 2", color: orange, lineWidth: 1 },
  { id: "plot4", title: "EMA 3", color: red, lineWidth: 1 },
  { id: "plot5", title: "SMA 3", color: red, lineWidth: 1 }
];
var metadata = {
  title: "MA Zones",
  shortTitle: "MAZ",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const periods = [cfg.zone1, cfg.zone2, cfg.zone3];
  const shows = [cfg.showZone1, cfg.showZone2, cfg.showZone3];
  const colors = [lime, orange, red];
  return {
    init() {
      const s = {
        emas: periods.map((p) => taStep.ema(p)),
        smas: periods.map((p) => new WindowSma(p)),
        lines: [[], [], [], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...s.emas, ...s.smas];
      s.series = s.lines;
      return s;
    },
    bar(s, i, bars) {
      const { time, close } = bars[i];
      for (let z = 0; z < 3; z++) {
        const ema = s.emas[z].step(close);
        const ma = s.smas[z].step(close);
        s.lines[z * 2][i] = { time, value: shows[z] ? ema : NaN, color: colors[z] };
        s.lines[z * 2 + 1][i] = { time, value: shows[z] ? ma : NaN, color: colors[z] };
      }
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
        },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Zone of Value 1", color: String(color.new(color.lime, 75)) } },
          { plot1: "plot2", plot2: "plot3", options: { title: "Zone of Value 2", color: String(color.new(color.orange, 75)) } },
          { plot1: "plot4", plot2: "plot5", options: { title: "Zone of Value 3", color: String(color.new(color.red, 75)) } }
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
var MAZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MAZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
