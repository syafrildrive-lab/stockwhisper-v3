import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/position-size-calculator.ts
import {
  str,
  label,
  resetDrawings,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  accbalance: 1e3,
  riskper: 2,
  entry: 0,
  sl: 0,
  tp: 0,
  showscr: true,
  posscrX: 30,
  col: "#FFFFFF",
  showLabel: true,
  poslblX: 10
};
var inputConfig = [
  { id: "accbalance", type: "float", title: "Account Balance", defval: 1e3 },
  { id: "riskper", type: "float", title: "Risk Percentage", defval: 2 },
  { id: "entry", type: "float", title: "Entry", defval: 0 },
  { id: "sl", type: "float", title: "Stop Loss", defval: 0 },
  { id: "tp", type: "float", title: "Target Price", defval: 0 },
  { id: "showscr", type: "bool", title: "Show Position Size Label", defval: true },
  { id: "posscrX", type: "int", title: "Position Size Label x-axis", defval: 30 },
  { id: "col", type: "color", title: "Text Color", defval: "#FFFFFF" },
  { id: "showLabel", type: "bool", title: "Show R/R box labels", defval: true },
  { id: "poslblX", type: "int", title: "R/R Label x-axis", defval: 10 }
];
var ENTRY_COLOR = "#787b8600";
var TP_COLOR = "#4caf5000";
var SL_COLOR = "#ff525200";
var TP_FILL = "#4CAF5080";
var SL_FILL = "#FF525280";
var OFFSET = 20;
var SHOW_LAST = 20;
var plotConfig = [
  { id: "plot0", title: "Entry", color: ENTRY_COLOR, lineWidth: 1 },
  { id: "plot1", title: "TP", color: TP_COLOR, lineWidth: 1 },
  { id: "plot2", title: "SL", color: SL_COLOR, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Plots Background", palette: [TP_FILL] },
  { id: "fill1", plot1: "plot0", plot2: "plot2", title: "Plots Background", palette: [SL_FILL] }
];
var drawingKinds = ["label"];
var metadata = {
  title: "Position Size Calculator",
  shortTitle: "Calc",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { accbalance, riskper, entry, sl, tp, showscr, posscrX, col, showLabel, poslblX } = cfg;
  const n = bars.length;
  const sldist = entry - sl;
  const tgdist = tp - entry;
  const slper = sldist / entry * 100;
  const tgper = tgdist / entry * 100;
  const rr = tgper / slper;
  const size = accbalance * riskper / slper;
  const num = (v) => Number.isFinite(v) ? v : NaN;
  const interval = barInterval(bars);
  const total = n > 0 ? n + OFFSET : 0;
  const shifted = (value) => {
    const pts = [];
    for (let j = 0; j < total; j++) {
      const shown = j >= OFFSET && j >= total - SHOW_LAST;
      pts.push({ time: barTime(bars, j, interval), value: shown ? num(value) : NaN });
    }
    return pts;
  };
  const fillColours = (c) => Array.from({ length: total }, (_, j) => j === total - 1 ? c : "transparent");
  const fills = [
    { id: "fill0", plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: fillColours(TP_FILL) },
    { id: "fill1", plot1: "plot0", plot2: "plot2", options: { title: "Plots Background" }, colors: fillColours(SL_FILL) }
  ];
  let fmt = str.tostring(mintickOf(chart));
  fmt = str.replace_all(fmt, "25", "00");
  fmt = str.replace_all(fmt, "5", "0");
  fmt = str.replace_all(fmt, "1", "0");
  const ts = (v, format) => str.tostring(num(v), format);
  resetDrawings();
  if (n >= 2) {
    const last = bars[n - 1];
    const ms = last.time < 1e12 ? 1e3 : 1;
    const t = last.time * ms;
    const dt = t - bars[n - 2].time * ms;
    const prev = bars[n - 2];
    const ohlc4Prev = (prev.open + prev.high + prev.low + prev.close) / 4;
    const sizeText = ts(Math.abs(size), fmt);
    label.new(
      t + dt * posscrX,
      ohlc4Prev,
      "\n Account Balance : " + ts(accbalance) + "\n Risk % : " + ts(riskper) + "\n\n Entry: " + ts(entry) + "\n Target : " + ts(tp) + "\n Stop Loss : " + ts(sl) + "\n\n Position Size : " + sizeText + "\n R/R : " + ts(rr, "#.##") + " R",
      "bar_time",
      "price",
      showscr ? "#00000000" : "transparent",
      "label_center",
      showscr ? col : "transparent",
      "normal"
    );
    const xr = t + dt * poslblX;
    label.new(
      xr,
      tp,
      "Target: " + ts(tgdist) + " (" + ts(tgper, "#.##") + "%)",
      "bar_time",
      "price",
      showLabel ? "#4caf50" : "transparent",
      "label_center",
      showLabel ? "#FFFFFF" : "transparent",
      "normal"
    );
    label.new(
      xr,
      sl,
      "Stop: " + ts(sldist) + " (" + ts(slper, "#.##") + "%)",
      "bar_time",
      "price",
      showLabel ? "#ff5252" : "transparent",
      "label_center",
      showLabel ? "#FFFFFF" : "transparent",
      "normal"
    );
    const rrlbl = "\n Account Balance : " + ts(accbalance) + "\n Risk % : " + ts(riskper) + "\n\n Position Size : " + sizeText;
    label.new(
      xr,
      entry,
      "R/R: " + ts(rr, "#.##"),
      "bar_time",
      "price",
      showLabel ? "#787b86" : "transparent",
      "label_center",
      showLabel ? "#FFFFFF" : "transparent",
      "normal",
      "center",
      rrlbl
    );
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: shifted(entry), plot1: shifted(tp), plot2: shifted(sl) },
    fills,
    ...drawingOutputs(bars)
  };
}
var PositionSizeCalculator = { calculate, metadata, defaultInputs, inputConfig, plotConfig, fillConfig, drawingKinds };
export {
  PositionSizeCalculator,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
