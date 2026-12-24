import {
  basecurrencyOf,
  currencyOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/risk-management-tool.ts
import {
  ta,
  str,
  Series,
  getSourceSeries
} from "oakscriptjs";
var defaultInputs = {
  posType: "Long",
  accSize: 1e3,
  risk: 2,
  riskType: "%",
  entryPrice: 4e4,
  entryCross: false,
  crossSrc: "open",
  tp: 5,
  tpType: "%",
  sl: 5,
  slType: "%",
  profitCol: "rgba(0, 150, 136, 0.2)",
  lossCol: "rgba(244, 67, 54, 0.2)"
};
var LEVEL_TYPES = ["ATR", "%", "Price", "Range"];
var inputConfig = [
  { id: "posType", type: "string", title: "Position Type", defval: "Long", options: ["Long", "Short"] },
  { id: "accSize", type: "float", title: "Account Size", defval: 1e3, min: 0 },
  { id: "risk", type: "float", title: "Risk               ", defval: 2, min: 0, inline: "risk" },
  { id: "riskType", type: "string", title: "", defval: "%", options: ["%", "USD"], inline: "risk" },
  { id: "entryPrice", type: "float", title: "Entry Price", defval: 4e4, confirm: true },
  { id: "entryCross", type: "bool", title: "Entry From Cross", defval: false, inline: "entry" },
  { id: "crossSrc", type: "source", title: "", defval: "open", inline: "entry" },
  { id: "tp", type: "float", title: "Take Profit", defval: 5, min: 0, group: "Take Profit/Stop Loss", inline: "tp", confirm: true },
  { id: "tpType", type: "string", title: "", defval: "%", options: LEVEL_TYPES, group: "Take Profit/Stop Loss", inline: "tp", confirm: true },
  { id: "sl", type: "float", title: "Stop Loss  ", defval: 5, min: 0, group: "Take Profit/Stop Loss", inline: "sl", confirm: true },
  { id: "slType", type: "string", title: "", defval: "%", options: LEVEL_TYPES, group: "Take Profit/Stop Loss", inline: "sl", confirm: true },
  { id: "profitCol", type: "color", title: "Profit Color", defval: "rgba(0, 150, 136, 0.2)", group: "Style", inline: "col" },
  { id: "lossCol", type: "color", title: "Loss Color", defval: "rgba(244, 67, 54, 0.2)", group: "Style", inline: "col" }
];
var GRAY = "#787B86";
var BLUE = "#2196F3";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 1, display: "none", editable: false },
  { id: "plot1", title: "Plot", color: BLUE, lineWidth: 1, display: "none", editable: false }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Plots Background" }
];
var shapeConfig = [
  { id: "char0", kind: "char", title: "Rolling Open PL%", char: "", location: "abovebar", color: BLUE }
];
var drawingKinds = ["box", "label", "table"];
var metadata = {
  title: "Risk Management Tool [LuxAlgo]",
  shortTitle: "Risk Management Tool [LuxAlgo]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const pos = cfg.posType === "Long" ? 1 : -1;
  const close = new Series(bars, (b) => b.close);
  let entry;
  if (cfg.entryCross) {
    const crossed = ta.cross(close, getSourceSeries(bars, cfg.crossSrc)).offset(1);
    entry = ta.valuewhen(crossed, new Series(bars, (b) => b.open), 0).toArray();
  } else {
    entry = bars.map(() => cfg.entryPrice);
  }
  const len = (x) => Math.max(Math.round(x), 1);
  const high = new Series(bars, (b) => b.high);
  const low = new Series(bars, (b) => b.low);
  const range = (l) => {
    const hi = ta.highest(high, l).toArray();
    const lo = ta.lowest(low, l).toArray();
    return hi.map((h, i) => h - lo[i]);
  };
  const tpRange = range(len(cfg.tp));
  const slRange = range(len(cfg.sl));
  const tpAtr = ta.atr(bars, len(cfg.tp)).toArray();
  const slAtr = ta.atr(bars, len(cfg.sl)).toArray();
  const levelOf = (type, value, atr, rng, e, dir) => {
    if (type === "ATR")
      return e + atr * dir;
    if (type === "%")
      return e + value / 100 * e * dir;
    if (type === "Price")
      return value;
    return e + rng * dir;
  };
  const plot0 = [];
  const plot1 = [];
  const fillColors = [];
  const markers = [];
  const boxes = [];
  const labels = [];
  const tables = [];
  const tableCells = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const e = entry[i] ?? NaN;
    const tpVal = levelOf(cfg.tpType, cfg.tp, tpAtr[i], tpRange[i], e, pos);
    const slVal = levelOf(cfg.slType, cfg.sl, slAtr[i], slRange[i], e, -pos);
    const openPl = (b.close - e) * pos;
    const plColor = gt(openPl, 0) ? cfg.profitCol : cfg.lossCol;
    plot0.push({ time: b.time, value: b.close });
    plot1.push({ time: b.time, value: e });
    fillColors.push(plColor);
    if (!Number.isNaN(openPl) && openPl !== 0) {
      markers.push({
        id: "char0",
        time: b.time,
        position: "aboveBar",
        shape: "circle",
        color: "transparent",
        text: "",
        textColor: plColor
      });
    }
    if (i === n - 1) {
      const rr = Math.abs((tpVal - e) / (slVal - e));
      const positionSize = cfg.riskType === "%" ? cfg.risk / 100 * cfg.accSize / ((e - slVal) * pos) : cfg.risk / ((e - slVal) * pos);
      const t0 = b.time;
      const t1 = barTime(bars, i + 100);
      boxes.push(
        { time1: t0, price1: tpVal, time2: t1, price2: e, bgColor: cfg.profitCol, borderColor: BLUE, borderWidth: 0 },
        { time1: t0, price1: e, time2: t1, price2: slVal, bgColor: cfg.lossCol, borderColor: BLUE, borderWidth: 0 }
      );
      const labelOf = (price, text, col) => ({
        time: t1,
        price,
        text,
        color: col,
        style: "label_left",
        textColor: GRAY,
        textAlign: "left",
        size: "normal"
      });
      labels.push(labelOf(
        e,
        str.format("P&L : {0} {1} ({2,number,percent})", openPl, currencyOf(chart), openPl / e),
        plColor
      ));
      if (cfg.tp !== 0 && !Number.isNaN(cfg.tp)) {
        labels.push(labelOf(tpVal, str.format("TP : {0} ({1,number,percent})", tpVal, (tpVal - e) / e), cfg.profitCol));
      }
      if (cfg.sl !== 0 && !Number.isNaN(cfg.sl)) {
        labels.push(labelOf(slVal, str.format("TSL : {0} ({1,number,percent})", slVal, (e - slVal) / e), cfg.lossCol));
      }
      const cell = (column, row, text) => tableCells.push({
        column,
        row,
        text,
        textColor: GRAY,
        textHAlign: "center",
        textSize: "auto"
      });
      cell(0, 0, "Risk/Reward");
      cell(1, 0, str.tostring(rr, "#.####"));
      cell(0, 1, "Position Size");
      cell(1, 1, str.tostring(positionSize, "#.####") + " " + basecurrencyOf(chart));
    }
  }
  if (n > 0)
    tables.push({ position: "bottom_right", columns: 2, rows: 3, cells: tableCells });
  const fills = [
    { id: "fill0", plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: fillColors }
  ];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    fills,
    markers,
    boxes,
    labels,
    tables
  };
}
var RiskManagementTool = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  drawingKinds
};
export {
  RiskManagementTool,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
