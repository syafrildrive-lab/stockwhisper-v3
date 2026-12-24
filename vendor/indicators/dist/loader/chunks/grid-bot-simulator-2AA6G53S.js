import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/grid-bot-simulator.ts
import {
  color,
  line,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  upperLimit: 5e4,
  lowerLimit: 43e3,
  noGrids: 10,
  dir: "neutral",
  signalSize: "small",
  showGrids: true,
  highLight: true,
  showCurrent: false,
  extremes: true
};
var inputConfig = [
  { id: "upperLimit", type: "float", title: "Upper Limit", defval: 5e4, confirm: true },
  { id: "lowerLimit", type: "float", title: "Lower Limit", defval: 43e3, confirm: true },
  { id: "noGrids", type: "int", title: "Number of Grids(10)", defval: 10 },
  { id: "dir", type: "string", title: "Market Direction", defval: "neutral", options: ["up", "neutral", "down"] },
  { id: "signalSize", type: "string", title: "Signal Size", defval: "small", options: ["small", "large"] },
  { id: "showGrids", type: "bool", title: "Show Grids", defval: true },
  { id: "highLight", type: "bool", title: "Highlight Trade Zones", defval: true },
  { id: "showCurrent", type: "bool", title: "Show Only Current Grids", defval: false },
  { id: "extremes", type: "bool", title: "High/Low for signals", defval: true }
];
var RED = "#FF5252";
var GREEN = "#4CAF50";
var CRIMSON = "#DC143C";
var LIME_GREEN = "#32CD32";
var plotConfig = [
  { id: "plot0", title: "Upper Limit", color: RED, lineWidth: 3 },
  { id: "plot1", title: "Lower Limit", color: GREEN, lineWidth: 3 },
  { id: "plot2", title: "Line Above", color: String(color.new(RED, 100)), lineWidth: 1, style: "circles" },
  { id: "plot3", title: "Line Below", color: String(color.new(GREEN, 100)), lineWidth: 1, style: "circles" }
];
var fillConfig = [
  { id: "fill0", plot1: "plot2", plot2: "plot3", title: "Trade Zone" }
];
var shapeConfig = [
  { id: "char0", kind: "char", title: "Buy", char: "\u25B2", location: "belowbar", color: LIME_GREEN, size: "tiny" },
  { id: "char1", kind: "char", title: "Sell", char: "\u25BC", location: "abovebar", color: CRIMSON, size: "tiny" },
  { id: "char2", kind: "char", title: "Buy", char: "\u25B2", location: "belowbar", color: LIME_GREEN, size: "small" },
  { id: "char3", kind: "char", title: "Sell", char: "\u25BC", location: "abovebar", color: CRIMSON, size: "small" }
];
var alertConditions = [
  { id: "alert0", title: "buy", message: "buy" },
  { id: "alert1", title: "sell", message: "sell" }
];
var drawingKinds = ["line"];
var metadata = {
  title: "Grid Bot Simulator",
  shortTitle: "GridBotDir",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const upper = cfg.upperLimit;
  const lower = cfg.lowerLimit;
  const noGrids = Math.trunc(cfg.noGrids) + 1;
  const direction = cfg.dir === "up" ? 1 : cfg.dir === "down" ? -1 : 0;
  const small = cfg.signalSize === "small";
  const extremes = cfg.extremes;
  const redGrid = String(color.new(RED, 50));
  const greenGrid = String(color.new(GREEN, 40));
  const gridInterval = (upper - lower) / (noGrids - 1);
  const grid = [];
  for (let x = 0; x <= noGrids - 1; x++)
    grid.push(lower + gridInterval * x);
  const ms = n > 0 && bars[0].time < 1e12 ? 1e3 : 1;
  resetDrawings({ line: 50 });
  const upperV = [];
  const lowerV = [];
  const aboveV = [];
  const belowV = [];
  const upperC = [];
  const lowerC = [];
  const fillColors = [];
  const markers = [];
  const buyFlags = [];
  const sellFlags = [];
  let prevLastSignal = NaN;
  let prevLastIndex = NaN;
  let prevLastTime = NaN;
  let prevSignalLine = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const p = i > 0 ? bars[i - 1] : void 0;
    const time = b.time * ms;
    const prevTime = p ? p.time * ms : NaN;
    let buyIdx = 0;
    let sellIdx = 0;
    for (let x = 0; x <= noGrids - 1; x++) {
      const v = lower + gridInterval * x;
      if (extremes) {
        if (p && gt(p.high, v) && le(b.low, v))
          buyIdx = x;
        if (p && lt(p.low, v) && ge(b.high, v))
          sellIdx = x;
      } else {
        if (p && gt(p.close, v) && le(b.close, v))
          buyIdx = x;
        if (p && lt(p.close, v) && ge(b.close, v))
          sellIdx = x;
      }
    }
    let buy = buyIdx > 0;
    let sell = sellIdx > 0;
    if (extremes) {
      if (ge(b.low, prevSignalLine - gridInterval))
        buy = false;
      if (le(b.high, prevSignalLine + gridInterval))
        sell = false;
    } else {
      if (ge(b.close, prevSignalLine - gridInterval))
        buy = false;
      if (le(b.close, prevSignalLine + gridInterval))
        sell = false;
    }
    if (ge(b.close, upper))
      buy = false;
    if (lt(b.close, lower))
      buy = false;
    if (le(b.close, lower))
      sell = false;
    if (gt(b.close, upper))
      sell = false;
    if (direction === -1 && ge(b.low, prevSignalLine - gridInterval * 2))
      buy = false;
    if (direction === 1 && le(b.high, prevSignalLine + gridInterval * 2))
      sell = false;
    const lastSignal = buy ? 1 : sell ? -1 : prevLastSignal;
    const lastIndex = buy ? buyIdx : sell ? sellIdx : prevLastIndex;
    const lastTime = buy || sell ? time : prevLastTime;
    const signalLine = lower + gridInterval * lastIndex;
    for (let k = 1; k <= noGrids - 1; k++) {
      const value = grid[k];
      const closest = value - b.close;
      let lineColor = gt(closest, 0) ? redGrid : lt(closest, 0) ? greenGrid : "transparent";
      if (k === lastIndex)
        lineColor = "transparent";
      if (cfg.showGrids) {
        if (cfg.showCurrent) {
          line.new(lastTime, signalLine + gridInterval, time + 1e6, signalLine + gridInterval, "bar_time", "left", RED, "solid", 1);
          line.new(lastTime, signalLine - gridInterval, time + 1e6, signalLine - gridInterval, "bar_time", "left", GREEN, "solid", 1);
        } else {
          const colCurrent = lastSignal === 1 ? String(color.new(GREEN, 95)) : String(color.new(RED, 95));
          line.new(time, value, prevTime, value, "bar_time", "right", lineColor, "solid", 1);
          line.new(lastTime, signalLine, lastTime - 1e5, signalLine, "bar_time", "right", colCurrent, "solid", 1);
        }
      }
    }
    const ul = cfg.showGrids && !cfg.showCurrent;
    upperV.push(ul ? upper : NaN);
    upperC.push(ge(b.close, upper) ? GREEN : RED);
    lowerV.push(ul ? lower : NaN);
    lowerC.push(le(b.close, lower) ? RED : GREEN);
    aboveV.push(eq(signalLine, upper) ? signalLine : signalLine + gridInterval);
    belowV.push(eq(signalLine, lower) ? signalLine : signalLine - gridInterval);
    const boxColor = cfg.highLight ? color.new(lastSignal === -1 ? GREEN : RED, 90) : null;
    fillColors.push(String(color.new(boxColor, 90)));
    if (buy) {
      markers.push({
        id: small ? "char0" : "char2",
        time: b.time,
        position: "belowBar",
        shape: "circle",
        color: "transparent",
        text: "\u25B2",
        textColor: LIME_GREEN,
        size: small ? "tiny" : "small"
      });
    }
    if (sell) {
      markers.push({
        id: small ? "char1" : "char3",
        time: b.time,
        position: "aboveBar",
        shape: "circle",
        color: "transparent",
        text: "\u25BC",
        textColor: CRIMSON,
        size: small ? "tiny" : "small"
      });
    }
    buyFlags.push(buy);
    sellFlags.push(sell);
    prevLastSignal = lastSignal;
    prevLastIndex = lastIndex;
    prevLastTime = lastTime;
    prevSignalLine = signalLine;
  }
  setDrawingBar(null);
  const series = (v, c) => bars.map((b, i) => ({ time: b.time, value: isFinite(v[i]) ? v[i] : NaN, ...c ? { color: c[i] } : {} }));
  const fills = [
    { id: "fill0", plot1: "plot2", plot2: "plot3", options: { title: "Trade Zone" }, colors: fillColors }
  ];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: series(upperV, upperC),
      plot1: series(lowerV, lowerC),
      plot2: series(aboveV),
      plot3: series(belowV)
    },
    fills,
    markers,
    ...drawingOutputs(bars, ms === 1 ? "ms" : "s"),
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var GridBotSimulator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  alertConditions,
  drawingKinds
};
export {
  GridBotSimulator,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
