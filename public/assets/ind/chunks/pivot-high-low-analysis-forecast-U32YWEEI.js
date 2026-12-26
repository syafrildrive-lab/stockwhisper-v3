// src/community/pivot-high-low-analysis-forecast.ts
import {
  ta,
  str,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 50,
  showFcast: true,
  dashLoc: "Bottom Right",
  textSize: "Normal",
  txtCol: "#787B86"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 50 },
  { id: "showFcast", type: "bool", title: "Show Forecasted Pivots", defval: true },
  { id: "dashLoc", type: "string", title: "Dashboard Location", defval: "Bottom Right", options: ["Top Right", "Bottom Right", "Top Left", "Bottom Left"], group: "Dashboard" },
  { id: "textSize", type: "string", title: "Dashboard Size", defval: "Normal", options: ["Tiny", "Small", "Normal", "Large"], group: "Dashboard" },
  { id: "txtCol", type: "color", title: "Text/Frame Color", defval: "#787B86", group: "Dashboard" }
];
var RED = "#ff1100";
var GREEN = "#0cb51a";
var BLUE = "#2157f3";
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Pivot High", color: RED, lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Pivot Low", color: GREEN, lineWidth: 2, style: "circles" }
];
var drawingKinds = ["line", "label", "table"];
var metadata = {
  title: "Pivots High/Low Analysis & Forecast [LuxAlgo]",
  shortTitle: "Pivots High/Low Analysis & Forecast [LuxAlgo]",
  overlay: true
};
var MAX_OBJECTS = 500;
var gt = (a, b) => a - b > 1e-10;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), length, length).toArray();
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), length, length).toArray();
  const isTrue = (v) => !Number.isNaN(v) && v !== 0;
  const phCond = Series.fromArray(bars, ph.map((v) => isTrue(v) ? 1 : 0));
  const plCond = Series.fromArray(bars, pl.map((v) => isTrue(v) ? 1 : 0));
  const xSeries = Series.fromArray(bars, bars.map((_, i) => i - length));
  const phX2 = ta.valuewhen(phCond, xSeries, 1).toArray();
  const plX2 = ta.valuewhen(plCond, xSeries, 1).toArray();
  const phY2 = ta.valuewhen(phCond, Series.fromArray(bars, ph), 1).toArray();
  const plY2 = ta.valuewhen(plCond, Series.fromArray(bars, pl), 1).toArray();
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  let sumBarsPh = 0;
  let sumBarsPl = 0;
  let cntBarsPh = 0;
  let cntBarsPl = 0;
  let sumChgPh = 0;
  let sumChgPl = 0;
  let cntChgPh = 0;
  let cntChgPl = 0;
  const addNz = (v) => Number.isNaN(v) ? 0 : v;
  let phFcast = [null, null];
  let plFcast = [null, null];
  let avgBarsPh = NaN;
  let avgBarsPl = NaN;
  let avgChgPh = NaN;
  let avgChgPl = NaN;
  const pivot = (i, p, x2, y2, isHigh) => {
    const x = i - length;
    const barsSince = x - x2;
    const rchange = (p - y2) / y2 * 100;
    const txt = str.format("\u0394% : {0,number,#.##}\n\u0394t : {1}", rchange, barsSince);
    const css = gt(p, y2) ? BLUE : RED;
    line.new(x, y2, x2, y2, "bar_index", "none", isHigh ? RED : GREEN, "dotted");
    line.new(x, p, x, y2, "bar_index", "none", css, "arrow_both");
    label.new(
      x,
      isHigh ? Math.max(p, y2) : Math.min(p, y2),
      txt,
      "bar_index",
      "price",
      "#00000000",
      isHigh ? "label_down" : "label_up",
      GRAY,
      "small",
      "left"
    );
    return [barsSince, rchange];
  };
  const forecast = (i, p, avgBars, prev, col) => {
    const b = bars[i];
    const x12 = i + Math.min(Math.trunc(avgBars - length), 500);
    const v = line.new(x12, b.high, x12, b.low, "bar_index", "both", col, "dashed");
    if (prev[0])
      line.delete(prev[0]);
    const h = line.new(i - length, p, i, p, "bar_index", "right", col, "dotted");
    if (prev[1])
      line.delete(prev[1]);
    return [v, h];
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    let barsSincePh = 0;
    let barsSincePl = 0;
    let rchangePh = 0;
    let rchangePl = 0;
    const p = ph[i] ?? NaN;
    const q = pl[i] ?? NaN;
    if (isTrue(p))
      [barsSincePh, rchangePh] = pivot(i, p, phX2[i], phY2[i], true);
    if (isTrue(q))
      [barsSincePl, rchangePl] = pivot(i, q, plX2[i], plY2[i], false);
    sumBarsPh += addNz(barsSincePh);
    sumBarsPl += addNz(barsSincePl);
    cntBarsPh += addNz(Math.sign(barsSincePh));
    cntBarsPl += addNz(Math.sign(barsSincePl));
    sumChgPh += addNz(rchangePh);
    sumChgPl += addNz(rchangePl);
    cntChgPh += addNz(Math.abs(Math.sign(rchangePh)));
    cntChgPl += addNz(Math.abs(Math.sign(rchangePl)));
    avgBarsPh = sumBarsPh / cntBarsPh;
    avgBarsPl = sumBarsPl / cntBarsPl;
    avgChgPh = sumChgPh / cntChgPh;
    avgChgPl = sumChgPl / cntChgPl;
    if (cfg.showFcast && isTrue(p))
      phFcast = forecast(i, p, avgBarsPh, phFcast, RED);
    if (isTrue(q))
      plFcast = forecast(i, q, avgBarsPl, plFcast, GREEN);
  }
  setDrawingBar(null);
  const position = cfg.dashLoc === "Top Left" ? "top_left" : cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right";
  const textSize = cfg.textSize === "Tiny" ? "tiny" : cfg.textSize === "Small" ? "small" : cfg.textSize === "Normal" ? "normal" : "large";
  const tables = [];
  if (n > 0) {
    const cell = (column, row, text) => ({ column, row, text, textColor: cfg.txtCol, textSize });
    tables.push({
      position,
      columns: 3,
      rows: 3,
      borderColor: cfg.txtCol,
      borderWidth: 1,
      frameColor: cfg.txtCol,
      frameWidth: 1,
      cells: [
        cell(0, 1, "Pivot High"),
        cell(0, 2, "Pivot Low"),
        cell(1, 0, "E[\u0394t]"),
        cell(2, 0, "E[\u0394%]"),
        cell(1, 1, str.tostring(avgBarsPh, "#.##")),
        cell(1, 2, str.tostring(avgBarsPl, "#.##")),
        cell(2, 1, str.tostring(avgChgPh, "#.##")),
        cell(2, 2, str.tostring(avgChgPl, "#.##"))
      ]
    });
  }
  const shifted = (values) => bars.map((b, j) => {
    const v = j + length < n ? values[j + length] : NaN;
    return { time: b.time, value: v ?? NaN };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: shifted(ph), plot1: shifted(pl) },
    ...drawingOutputs(bars),
    tables
  };
}
var PivotHighLowAnalysisForecast = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  PivotHighLowAnalysisForecast,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
