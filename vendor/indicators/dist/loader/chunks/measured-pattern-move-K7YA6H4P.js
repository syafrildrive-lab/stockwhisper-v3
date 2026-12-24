import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/measured-pattern-move.ts
import { color, array } from "oakscriptjs";
var DEFAULT_TIME = 16582752e5;
var defaultInputs = {
  typ: "Double Bottom",
  startTime: DEFAULT_TIME,
  endTime: DEFAULT_TIME
};
var TYPES = [
  "Double Bottom",
  "Double Top",
  "Head and Shoulders",
  "Inverse H&S",
  "Bear Flag",
  "Bull Flag",
  "Horn Bottom",
  "Horn Tops",
  "Broadening Top (Megaphone)",
  "Descending Broadening Wedge",
  "Broadening Bottoms",
  "Broadening Tops",
  "Cup and Handle (Bullish)",
  "Inverted Cup and Handle (Bearish)",
  "Diamond Bottom",
  "Diamond Top",
  "Falling Wedge",
  "Rising Wedge",
  "Pipe Bottom",
  "Pipe Top"
];
var inputConfig = [
  { id: "typ", type: "string", title: "Select Adam Eve type", defval: "Double Bottom", options: TYPES },
  { id: "startTime", type: "time", title: "Start time Period A", defval: DEFAULT_TIME },
  { id: "endTime", type: "time", title: "End time Period A", defval: DEFAULT_TIME }
];
var GLOW_COLS = [color.purple, ...[65, 75, 85, 95].map((t) => String(color.new(color.purple, t)))];
var plotConfig = [
  { id: "plot0", title: "Target", color: GLOW_COLS[0], lineWidth: 1 },
  { id: "plot1", title: "Target Glow 1", color: GLOW_COLS[1], lineWidth: 3 },
  { id: "plot2", title: "Target Glow 2", color: GLOW_COLS[2], lineWidth: 6 },
  { id: "plot3", title: "Target Glow 3", color: GLOW_COLS[3], lineWidth: 8 },
  { id: "plot4", title: "Target Glow 4", color: GLOW_COLS[4], lineWidth: 10 }
];
var metadata = {
  title: "Measured Pattern Move (Bulkowski) [SS]",
  shortTitle: "Measured Pattern Move (Bulkowski) [SS]",
  overlay: true
};
var CONT = {
  "Double Bottom": 0.69,
  "Double Top": 0.54,
  "Inverse H&S": 0.74,
  "Bear Flag": 0.47,
  "Bull Flag": 0.64,
  "Horn Bottom": 0.76,
  "Horn Tops": 0.7,
  "Broadening Top (Megaphone)": 0.62,
  "Descending Broadening Wedge": 0.79,
  "Broadening Bottoms": 0.59,
  "Broadening Tops": 0.62,
  "Cup and Handle (Bullish)": 0.5,
  "Inverted Cup and Handle (Bearish)": 0.47,
  "Diamond Bottom": 0.81,
  "Diamond Top": 0.69,
  "Falling Wedge": 0.7,
  "Rising Wedge": 0.58,
  "Pipe Bottom": 0.83,
  "Pipe Top": 0.7,
  "Head and Shoulders": 0.55
};
var DIRECTION = {
  "Double Bottom": "up",
  "Double Top": "down",
  "Inverse H&S": "up",
  "Bear Flag": "down",
  "Bull Flag": "up",
  "Horn Bottom": "up",
  "Horn Tops": "down",
  "Broadening Top (Megaphone)": "up",
  "Descending Broadening Wdge": "up",
  "Broadening Bottoms": "up",
  "Broadening Tops": "down",
  "Cup and Handle (Bullish)": "up",
  "Inverted Cup and Handle (Bearish)": "down",
  "Diamond Bottom": "up",
  "Diamond Top": "down",
  "Falling Wedge": "up",
  "Rising Wedge": "down",
  "Pipe Bottom": "up",
  "Pipe Top": "down",
  "Head and Shoulders": "down"
};
var LOOKBACK = 500;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const cont = CONT[cfg.typ] ?? NaN;
  const dir = DIRECTION[cfg.typ];
  const bgcol = String(color.new("#721682", 79));
  return {
    init() {
      const s = { plots: GLOW_COLS.map(() => []), bgColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      s.series = s.plots;
      return s;
    },
    bar(s, b, bars) {
      const inPeriod = (i) => {
        const t = bars[i].time * 1e3;
        return t >= cfg.startTime && t <= cfg.endTime;
      };
      const hiAr = [];
      const loAr = [];
      for (let i = 0; i <= LOOKBACK && b - i >= 0; i++) {
        if (inPeriod(b - i)) {
          array.push(hiAr, bars[b - i].high);
          array.push(loAr, bars[b - i].low);
        }
      }
      const max = array.max(hiAr);
      const min = array.min(loAr);
      const dif = max - min;
      const target = dir === "up" ? max + dif * cont : dir === "down" ? min - dif * cont : NaN;
      const time = bars[b].time;
      GLOW_COLS.forEach((c, k) => {
        s.plots[k][b] = { time, value: target, color: c };
      });
      if (inPeriod(b))
        s.bgColors.push({ time, color: bgcol });
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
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
var MeasuredPatternMove = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MeasuredPatternMove,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
