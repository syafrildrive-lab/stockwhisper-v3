import {
  tickerOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";

// src/community/ag-fx-watermark.ts
import {
  time as pineTime,
  timeframe,
  barInterval,
  periodClose,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  title: "AG FX TRADING",
  subtitle: "PATIENCE  |  DISCIPLINE  |  FEARLESS",
  symInfoCheck: true,
  textVPosition: "top",
  textHPosition: "center",
  symVPosition: "bottom",
  symHPosition: "center",
  width: 0,
  height: 0,
  titleColor: "#363A45",
  titleSize: "large",
  titleAlign: "center",
  subtitleColor: "rgba(54, 58, 69, 0.7)",
  subtitleSize: "normal",
  subtitleAlign: "center",
  symInfoColor: "rgba(54, 58, 69, 0.7)",
  symInfoSize: "normal",
  symInfoAlign: "center",
  bgColor: "rgba(33, 150, 243, 0)"
};
var SIZES = ["tiny", "small", "normal", "large", "huge", "auto"];
var ALIGNS = ["center", "left", "right"];
var CELL_TIP = (what) => `The ${what} of the cell as a % of the indicator's visual space. Optional. By default, auto-adjusts the ${what} based on the text inside${what === "height" ? " of" : ""} the cell. Value 0 has the same effect.`;
var inputConfig = [
  { id: "title", type: "string", title: "Tittle", defval: defaultInputs.title, group: "text" },
  { id: "subtitle", type: "string", title: "Subtitle", defval: defaultInputs.subtitle, group: "text" },
  { id: "symInfoCheck", type: "bool", title: "Show Symbol Info", defval: true, group: "watermark position" },
  { id: "textVPosition", type: "string", title: "Vertical Position", defval: "top", options: ["top", "middle", "bottom"], group: "watermark position" },
  { id: "textHPosition", type: "string", title: "Horizontal Position", defval: "center", options: ["left", "center", "right"], group: "watermark position" },
  { id: "symVPosition", type: "string", title: "Vertical Position", defval: "bottom", options: ["top", "middle", "bottom"], group: "symbol position" },
  { id: "symHPosition", type: "string", title: "Horizontal Position", defval: "center", options: ["left", "center", "right"], group: "symbol position" },
  { id: "width", type: "int", title: "Width", defval: 0, min: 0, max: 100, tooltip: CELL_TIP("width"), group: "cell size" },
  { id: "height", type: "int", title: "Height", defval: 0, min: 0, max: 100, tooltip: CELL_TIP("height"), group: "cell size" },
  { id: "titleColor", type: "color", title: "Title Color", defval: defaultInputs.titleColor, group: "title settings" },
  { id: "titleSize", type: "string", title: "Title Size", defval: "large", options: SIZES, group: "title settings" },
  { id: "titleAlign", type: "string", title: "Title Alignment", defval: "center", options: ALIGNS, group: "title settings" },
  { id: "subtitleColor", type: "color", title: "Subitle Color", defval: defaultInputs.subtitleColor, group: "subtitle settings" },
  { id: "subtitleSize", type: "string", title: "Subtitle Size", defval: "normal", options: SIZES, group: "subtitle settings" },
  { id: "subtitleAlign", type: "string", title: "Subtitle Alignment", defval: "center", options: ALIGNS, group: "subtitle settings" },
  { id: "symInfoColor", type: "color", title: "Subitle Color", defval: defaultInputs.symInfoColor, group: "symbol settings" },
  { id: "symInfoSize", type: "string", title: "Subtitle Size", defval: "normal", options: SIZES, group: "symbol settings" },
  { id: "symInfoAlign", type: "string", title: "Subtitle Alignment", defval: "center", options: ALIGNS, group: "symbol settings" },
  { id: "bgColor", type: "color", title: "Background", defval: defaultInputs.bgColor, group: "background" }
];
var plotConfig = [];
var metadata = {
  title: "AG FX - Watermark",
  shortTitle: "AG FX - Watermark",
  overlay: true
};
function lastCloseTime(bars, chartTf, chart) {
  const last = bars[bars.length - 1];
  const unit = last.time >= 1e12 ? 1 : 1e3;
  const fallback = last.time * unit + barInterval(bars) * unit;
  if (!chart || !hasCalendar(chart) || chartTf === "")
    return fallback;
  const context = {
    timeframe: chartTf,
    timezone: chart.timezone,
    session: chart.session,
    regularSession: chart.regularSession,
    timeUnit: unit === 1 ? "ms" : "s"
  };
  const v = periodClose(last.time, chartTf, context);
  return Number.isFinite(v) ? v : fallback;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  const n = bars.length;
  if (n === 0)
    return result;
  resetDrawings();
  setDrawingBar(n - 1, true, n - 1);
  const cell = (id, column, row, text, textColor, size, align) => table.cell(id, column, row, text, cfg.width, cfg.height, textColor, align, void 0, size, cfg.bgColor);
  const textWatermark = table.new(`${cfg.textVPosition}_${cfg.textHPosition}`, 1, 3);
  cell(textWatermark, 0, 0, cfg.title, cfg.titleColor, cfg.titleSize, cfg.titleAlign);
  cell(textWatermark, 0, 1, cfg.subtitle, cfg.subtitleColor, cfg.subtitleSize, cfg.subtitleAlign);
  const symWatermark = table.new(`${cfg.symVPosition}_${cfg.symHPosition}`, 5, 5);
  if (cfg.symInfoCheck) {
    const tf = chartTimeframe(bars, chart);
    const period = tf.replace(/^1([DWM])$/, "$1");
    const minutes = tf !== "" && timeframe.info(tf).isminutes;
    const symInfo = `${tickerOf(chart)} | ${period}${minutes ? "M" : ""}`;
    const close = lastCloseTime(bars, tf, chart);
    const tz = timezoneOf(chart);
    const date = `${pineTime.dayofmonth(close, tz)}/${pineTime.month(close, tz)}/${pineTime.year(close, tz)}`;
    cell(symWatermark, 0, 1, symInfo, cfg.symInfoColor, cfg.symInfoSize, cfg.symInfoAlign);
    cell(symWatermark, 0, 0, date, cfg.symInfoColor, cfg.symInfoSize, cfg.symInfoAlign);
  }
  setDrawingBar(null);
  return { ...result, ...drawingOutputs(bars) };
}
var AgFxWatermark = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AgFxWatermark,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
