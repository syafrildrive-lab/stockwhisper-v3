// src/community/breakaway-fair-value-gaps.ts
import {
  ta,
  str,
  array,
  line,
  label,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  Series
} from "oakscriptjs";
var defaultInputs = {
  length: 20,
  showMitigation: true,
  maxDuration: 60,
  bullBCss: "rgba(8, 153, 129, 0.6)",
  bullCss: "rgba(149, 152, 161, 0.6)",
  bearBCss: "rgba(242, 54, 69, 0.6)",
  bearCss: "rgba(67, 70, 81, 0.6)",
  showDash: true,
  use_med: false,
  dashLoc: "Bottom Right",
  textSize: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Trend Length", defval: 20, min: 1 },
  { id: "showMitigation", type: "bool", title: "Show Mitigation Levels", defval: true, group: "Mitigation Levels" },
  { id: "maxDuration", type: "int", title: "Maximum Duration", defval: 60, group: "Mitigation Levels" },
  { id: "bullBCss", type: "color", title: "Bullish BFVG", defval: "rgba(8, 153, 129, 0.6)", inline: "bull", group: "Style" },
  { id: "bullCss", type: "color", title: "FVG", defval: "rgba(149, 152, 161, 0.6)", inline: "bull", group: "Style" },
  { id: "bearBCss", type: "color", title: "Bearish BFVG", defval: "rgba(242, 54, 69, 0.6)", inline: "bear", group: "Style" },
  { id: "bearCss", type: "color", title: "FVG", defval: "rgba(67, 70, 81, 0.6)", inline: "bear", group: "Style" },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: "Dashboard" },
  { id: "use_med", type: "bool", title: "Use Median Duration", defval: false, group: "Dashboard", active: { input: "showDash" } },
  {
    id: "dashLoc",
    type: "string",
    title: "Location",
    defval: "Bottom Right",
    group: "Dashboard",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    active: { input: "showDash" }
  },
  { id: "textSize", type: "int", title: "Size", defval: 14, group: "Dashboard", active: { input: "showDash" } }
];
var plotConfig = [];
var drawingKinds = ["box", "line", "label", "table"];
var metadata = {
  title: "Breakaway Fair Value Gaps [LuxAlgo]",
  shortTitle: "LuxAlgo - Breakaway FVG",
  overlay: true
};
var MAX_OBJECTS = 500;
var WHITE = "#FFFFFF";
var LABEL_BG = "rgba(0, 0, 0, 0)";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const upper = A(ta.highest(new Series(bars, (b) => b.high), cfg.length));
  const lower = A(ta.lowest(new Series(bars, (b) => b.low), cfg.length));
  resetDrawings({ box: MAX_OBJECTS, line: MAX_OBJECTS, label: 50 });
  const bull = { lines: [], labels: [], count: 0, mitigated: 0, bars: [] };
  const bear = { lines: [], labels: [], count: 0, mitigated: 0, bars: [] };
  const position = cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right";
  const tb = table.new(position, 4, 3, "#1e222d", "#373a46", 1, "#373a46", 1);
  const size = cfg.textSize;
  const cell = (c, r, text, bold = false) => table.cell(tb, c, r, text, 0, 0, WHITE, void 0, void 0, size, void 0, void 0, void 0, bold ? 1 : void 0);
  const mitigation = (s, i, close, isBull) => {
    for (let k = s.lines.length - 1; k >= 0; k--) {
      const fvg = s.lines[k];
      const x1 = line.get_x1(fvg);
      line.set_x2(fvg, i);
      label.set_x(s.labels[k], i);
      label.set_text(s.labels[k], str.tostring(i - x1));
      const y1 = line.get_y1(fvg);
      if (isBull ? lt(close, y1) : gt(close, y1)) {
        s.lines.splice(k, 1);
        label.delete(s.labels.splice(k, 1)[0]);
        s.mitigated += 1;
        s.bars.push(i - x1);
      } else if (i - x1 === cfg.maxDuration) {
        line.delete(s.lines.splice(k, 1)[0]);
        label.delete(s.labels.splice(k, 1)[0]);
      }
    }
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const b1 = i >= 1 ? bars[i - 1] : void 0;
    const b2 = i >= 2 ? bars[i - 2] : void 0;
    const bullFvg = b1 !== void 0 && b2 !== void 0 && gt(b.low, b2.high) && gt(b1.close, b2.high);
    const bearFvg = b1 !== void 0 && b2 !== void 0 && lt(b.high, b2.low) && lt(b1.close, b2.low);
    if (b2 && gt(b.low, upper[i - 2]) && bullFvg) {
      box.new(i - 2, b2.high, i, b.low, NaN, void 0, void 0, void 0, void 0, cfg.bullBCss);
      bull.count += 1;
      if (cfg.showMitigation) {
        bull.lines.unshift(line.new(i - 2, b2.high, i, b2.high, "bar_index", "none", cfg.bullBCss));
        bull.labels.unshift(label.new(i, b2.high, "2", "bar_index", "price", LABEL_BG, "label_left", cfg.bullBCss));
      }
    }
    if (b2 && lt(b.high, lower[i - 2]) && bearFvg) {
      box.new(i - 2, b2.low, i, b.high, NaN, void 0, void 0, void 0, void 0, cfg.bearBCss);
      bear.count += 1;
      if (cfg.showMitigation) {
        bear.lines.unshift(line.new(i - 2, b2.low, i, b2.low, "bar_index", "none", cfg.bearBCss));
        bear.labels.unshift(label.new(i, b2.low, "2", "bar_index", "price", LABEL_BG, "label_left", cfg.bearBCss));
      }
    }
    if (bull.lines.length > 0)
      mitigation(bull, i, b.close, true);
    if (bear.lines.length > 0)
      mitigation(bear, i, b.close, false);
    if (i === 0 && cfg.showDash) {
      cell(0, 0, "Max " + str.tostring(cfg.maxDuration) + " \nBars", true);
      cell(1, 0, "Mitigation %");
      cell(2, 0, (cfg.use_med ? "Med." : "Avg.") + " Bars");
      cell(3, 0, "Total");
      cell(0, 1, "Bullish");
      cell(0, 2, "Bearish");
    }
    if (i === n - 1 && cfg.showDash) {
      const avg = (s) => Math.trunc(cfg.use_med ? array.median(s.bars) : array.avg(s.bars));
      cell(1, 1, str.tostring(bull.mitigated / bull.count * 100, "percent"));
      cell(2, 1, str.tostring(avg(bull)));
      cell(3, 1, str.tostring(bull.count));
      cell(1, 2, str.tostring(bear.mitigated / bear.count * 100, "percent"));
      cell(2, 2, str.tostring(avg(bear)));
      cell(3, 2, str.tostring(bear.count));
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var BreakawayFairValueGaps = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  BreakawayFairValueGaps,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
