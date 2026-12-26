import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  mintickOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/internal-candle-strength.ts
import {
  ta,
  str,
  color,
  math,
  timeframe,
  array,
  line,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  timeframeInput: "1",
  sizeInput: 20,
  autoInput: true
};
var inputConfig = [
  { id: "timeframeInput", type: "timeframe", title: "Timeframe", defval: "1" },
  { id: "sizeInput", type: "float", title: "Row Size", defval: 20, inline: "size" },
  { id: "autoInput", type: "bool", title: "Auto", defval: true, inline: "size" }
];
var plotConfig = [];
var plotCandleConfig = [{ id: "candle0", title: "PlotCandle" }];
var drawingKinds = ["line", "box", "table"];
var metadata = {
  title: "Internal Candle Strength [LuxAlgo]",
  shortTitle: "LuxAlgo - Internal Candle Strength",
  overlay: true
};
var RED = "#F23645";
var TEAL = "#089981";
var MAX_OBJECTS = 500;
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function lowerTimeframeRequested(ltf, chartTf) {
  return ltf !== "" && timeframe.in_seconds(ltf) !== timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = chartTimeframe([], chart);
  if (tf === "" || !lowerTimeframeRequested(cfg.timeframeInput, tf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: cfg.timeframeInput }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const ms = chart?.timeUnit === "ms" || n > 0 && bars[0].time >= 1e12;
  const chartTf = chartTimeframe(bars, chart) || "1D";
  const ltf = cfg.timeframeInput;
  if (ltf !== "" && timeframe.in_seconds(ltf) > timeframe.in_seconds(chartTf)) {
    throw new Error(`Internal Candle Strength: the timeframe "${ltf}" is above the chart timeframe "${chartTf}"`);
  }
  let ltfBars = bars;
  let ranges = bars.map((_b, i) => [i, i + 1]);
  if (n > 0 && lowerTimeframeRequested(ltf, chartTf)) {
    [ltfBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: ltf }], chart);
    ranges = securityLowerTf(
      bars,
      ltfBars,
      ltf,
      otherSymbolChart(bars, chart),
      { other: { timezone: chart?.timezone, session: chart?.session } }
    );
  }
  const atr = ta.atr(bars, 200).toArray().map((v) => v ?? NaN);
  const boxBg = String(color.new("#5d606b", 80));
  const tableText = String(color.new("#FFFFFF", 50));
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS });
  const tAble = table.new("bottom_right", 2, 2, "#1e222d", "#373a46", 1, "#373a46", 1);
  const candles = [];
  let parsedSize = NaN;
  let volatility = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    volatility = math.round_to_mintick(0.1 * atr[i], mintick);
    parsedSize = cfg.autoInput ? volatility : cfg.sizeInput;
    const rows = (b.high - b.low) / parsedSize;
    const idx = Number.isFinite(rows) ? Math.max(Math.round(rows), 1) : NaN;
    const [from, to] = ranges[i];
    let min = b.low;
    let max = b.low;
    let css = "transparent";
    for (let r = 0; r <= idx - 1; r++) {
      max += (b.high - b.low) / idx;
      const num = array.new_float();
      const den = array.new_float();
      for (let k = from; k < to; k++) {
        const ib = ltfBars[k];
        if (gt(ib.high, min) && lt(ib.low, max)) {
          const diff = ib.close - ib.open;
          array.push(num, diff);
          array.push(den, Math.abs(diff));
        }
      }
      const strength = 50 * (array.sum(num) / array.sum(den)) + 50;
      css = Number.isFinite(strength) ? String(color.from_gradient(strength, 0, 100, RED, TEAL)) : "transparent";
      box.new(
        i,
        max,
        i + 1,
        min,
        "transparent",
        1,
        "solid",
        "none",
        "bar_index",
        boxBg,
        str.tostring(strength, "percent"),
        "auto",
        css
      );
      line.new(i, min, i + 1, min, "bar_index", "none", css);
      min = max;
    }
    line.new(i, min, i + 1, min, "bar_index", "none", css);
    candles.push({
      time: b.time,
      open: b.open,
      high: Math.max(b.close, b.open),
      low: Math.min(b.close, b.open),
      close: b.open,
      color: "#00000000",
      borderColor: "#00000000",
      wickColor: gt(b.close, b.open) ? TEAL : RED
    });
  }
  if (n > 0) {
    table.cell(tAble, 0, 0, "Current Row Size", void 0, void 0, tableText, void 0, void 0, "auto");
    table.cell(tAble, 0, 1, "Optimal Row Size", void 0, void 0, tableText, void 0, void 0, "auto");
    table.cell(tAble, 1, 0, str.tostring(parsedSize), void 0, void 0, tableText, void 0, void 0, "auto");
    table.cell(tAble, 1, 1, str.tostring(volatility), void 0, void 0, tableText, void 0, void 0, "auto");
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars, ms ? "ms" : "s");
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    plotCandles: { candle0: candles },
    ...drawn
  };
}
var InternalCandleStrength = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  drawingKinds,
  requiredSymbols
};
export {
  InternalCandleStrength,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig,
  requiredSymbols
};
