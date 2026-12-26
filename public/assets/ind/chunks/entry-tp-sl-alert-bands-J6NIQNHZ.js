import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/entry-tp-sl-alert-bands.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  entry: 150,
  takeProfit: 160,
  stopLoss: 140,
  dir: "Long",
  upperPct: 50,
  lowerPct: 50,
  showEntry: false,
  showTP: false,
  showSL: false
};
var inputConfig = [
  { id: "entry", type: "float", title: "Entry Price", defval: 150, step: 0.01 },
  { id: "takeProfit", type: "float", title: "Take Profit Price", defval: 160, step: 0.01 },
  { id: "stopLoss", type: "float", title: "Stop Loss Price", defval: 140, step: 0.01 },
  { id: "dir", type: "string", title: "Trade Direction", defval: "Long", options: ["Long", "Short"] },
  { id: "upperPct", type: "float", title: "Upper Alert % of (Entry\u2192TP)", defval: 50, min: 0, max: 100, step: 1 },
  { id: "lowerPct", type: "float", title: "Lower Alert % of (Entry\u2192SL)", defval: 50, min: 0, max: 100, step: 1 },
  { id: "showEntry", type: "bool", title: "Show Entry Line", defval: false },
  { id: "showTP", type: "bool", title: "Show Take Profit Line", defval: false },
  { id: "showSL", type: "bool", title: "Show Stop Loss Line", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Entry", color: color.lime, lineWidth: 2 },
  { id: "plot1", title: "TakeProfit", color: color.aqua, lineWidth: 2 },
  { id: "plot2", title: "StopLoss", color: color.red, lineWidth: 2 },
  { id: "plot3", title: "Price", color: color.white, lineWidth: 1 },
  { id: "plot4", title: "Upper Alert Band", color: color.green, lineWidth: 3 },
  { id: "plot5", title: "Lower Alert Band", color: color.fuchsia, lineWidth: 3 }
];
var metadata = {
  title: "Entry / TP / SL Alert Bands (Simple & Stable)",
  shortTitle: "Entry / TP / SL Alert Bands (Simple & Stable)",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { entry, takeProfit, stopLoss, upperPct, lowerPct } = cfg;
  let upperAlert = NaN;
  let lowerAlert = NaN;
  if (cfg.dir === "Long") {
    const upDist = takeProfit - entry;
    const downDist = entry - stopLoss;
    if (gt(upDist, 0))
      upperAlert = entry + upDist * upperPct / 100;
    if (gt(downDist, 0))
      lowerAlert = entry - downDist * lowerPct / 100;
  } else {
    const upDist = entry - takeProfit;
    const downDist = stopLoss - entry;
    if (gt(upDist, 0))
      upperAlert = entry - upDist * upperPct / 100;
    if (gt(downDist, 0))
      lowerAlert = entry + downDist * lowerPct / 100;
  }
  const entryV = cfg.showEntry ? entry : NaN;
  const tpV = cfg.showTP ? takeProfit : NaN;
  const slV = cfg.showSL ? stopLoss : NaN;
  return {
    init() {
      const s = {
        plots: [[], [], [], [], [], []],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const p = s.plots;
      p[0][i] = { time: t, value: entryV, color: color.lime };
      p[1][i] = { time: t, value: tpV, color: color.aqua };
      p[2][i] = { time: t, value: slV, color: color.red };
      p[3][i] = { time: t, value: b.close, color: color.white };
      p[4][i] = { time: t, value: upperAlert, color: color.green };
      p[5][i] = { time: t, value: lowerAlert, color: color.fuchsia };
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const crossAbove = b.close > upperAlert && pc <= upperAlert;
      const crossBelow = b.close < lowerAlert && pc >= lowerAlert;
      const crossAny = crossAbove || crossBelow;
      s.flags[0][i] = crossAbove;
      s.flags[1][i] = crossBelow;
      s.flags[2][i] = crossAny;
      if (crossAbove)
        s.times[0].push(t);
      if (crossBelow)
        s.times[1].push(t);
      if (crossAny)
        s.times[2].push(t);
    },
    result(s, bars) {
      const n = bars.length;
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
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Upper Alert Crossed", message: "Price crossed ABOVE the upper alert band." },
  { id: "alert1", title: "Lower Alert Crossed", message: "Price crossed BELOW the lower alert band." },
  { id: "alert2", title: "Any Alert Crossed", message: "Price crossed an alert band (upper or lower)." }
];
var EntryTpSlAlertBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EntryTpSlAlertBands,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
