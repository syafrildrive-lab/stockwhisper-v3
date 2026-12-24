import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/swing-high-low.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  line,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  len: 100,
  hideHL: true,
  brokenLevels: false,
  historyLevels: false,
  shadow: true,
  shadowWidth: 8,
  upperCol: "#C424E0",
  lowerCol: "#24E075"
};
var inputConfig = [
  { id: "len", type: "int", title: "Swing Length", defval: 100 },
  { id: "hideHL", type: "bool", title: "Levels", defval: true, inline: "lvl", group: "Levels" },
  { id: "brokenLevels", type: "bool", title: "Broken Levels", defval: false, inline: "lvl", group: "Levels" },
  { id: "historyLevels", type: "bool", title: "History Levels", defval: false, inline: "lvl", group: "Levels" },
  { id: "shadow", type: "bool", title: "Shadow", defval: true, inline: "s", group: "Levels" },
  { id: "shadowWidth", type: "int", title: "", defval: 8, inline: "s", group: "Levels" },
  { id: "upperCol", type: "color", title: "\u25BD", defval: "#C424E0", inline: "cc" },
  { id: "lowerCol", type: "color", title: "\u25B3", defval: "#24E075", inline: "cc" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#2962FF", lineWidth: 1 }
];
var drawingKinds = ["line", "label", "table"];
var metadata = {
  title: "Swing High/Low (ZigZag) [ChartPrime]",
  shortTitle: "Swing High/Low (ZigZag) [ChartPrime]",
  overlay: true
};
var EPS = 1e-10;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var lt = (a, b) => b - a > EPS;
var NA_COLOR = "transparent";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = Math.trunc(cfg.len);
  const upperCol = cfg.upperCol;
  const lowerCol = cfg.lowerCol;
  const fg = foregroundColorOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const upper = ta.highest(new Series(bars, (b) => b.high), len).toArray().map((v) => v ?? NaN);
  const lower = ta.lowest(new Series(bars, (b) => b.low), len).toArray().map((v) => v ?? NaN);
  resetDrawings({ line: 50, label: 500, box: 50 });
  const lineH = varDrawing();
  const lineH1 = varDrawing();
  const lineL = varDrawing();
  const lineL1 = varDrawing();
  const lineZ = varDrawing();
  const lineUp = varDrawing();
  const lineDn = varDrawing();
  const lblH = varDrawing();
  const lblL = varDrawing();
  let indexH = 0;
  let indexL = 0;
  let trend = false;
  const crossOver = callsite.crossover();
  const crossUnder = callsite.crossunder();
  const y1 = (l) => l ? line.get_y1(l) : NaN;
  const x1 = (l) => l ? line.get_x1(l) : NaN;
  const y2 = (l) => l ? line.get_y2(l) : NaN;
  const del = (l) => {
    if (l)
      line.delete(l);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const time = b.time * 1e3;
    const prevTrend = trend;
    const prevH = lineH.value;
    const prevH1 = lineH1.value;
    const prevL = lineL.value;
    const prevL1 = lineL1.value;
    const upperTrigger = i > 0 && eq(bars[i - 1].high, upper[i - 1]) && lt(b.high, upper[i]);
    const lowerTrigger = i > 0 && eq(bars[i - 1].low, lower[i - 1]) && lt(lower[i], b.low);
    if (upperTrigger)
      indexH = bars[i - 1].time * 1e3;
    if (lowerTrigger)
      indexL = bars[i - 1].time * 1e3;
    if (eq(b.high, upper[i]))
      trend = true;
    if (eq(b.low, lower[i]))
      trend = false;
    if (!trend && prevTrend) {
      lineH.value = line.new(
        indexH,
        upper[i],
        time,
        upper[i],
        "bar_time",
        void 0,
        cfg.hideHL ? upperCol : NA_COLOR,
        void 0,
        2
      );
      if (cfg.shadow) {
        lineH1.value = line.new(
          indexH,
          upper[i],
          line.get_x2(lineH.value),
          upper[i],
          "bar_time",
          void 0,
          cfg.hideHL ? String(color.new(upperCol, 70)) : NA_COLOR,
          void 0,
          cfg.shadowWidth
        );
      }
      lineZ.value = line.new(indexL, y1(lineL.value), line.get_x1(lineH.value), upper[i], "bar_time", void 0, lowerCol);
      if (!cfg.historyLevels) {
        del(prevH);
        del(prevH1);
      }
    }
    if (trend && !prevTrend) {
      lineL.value = line.new(
        indexL,
        lower[i],
        time,
        lower[i],
        "bar_time",
        void 0,
        cfg.hideHL ? lowerCol : NA_COLOR,
        void 0,
        2
      );
      if (cfg.shadow) {
        lineL1.value = line.new(
          indexL,
          lower[i],
          time,
          lower[i],
          "bar_time",
          void 0,
          cfg.hideHL ? String(color.new(lowerCol, 70)) : NA_COLOR,
          void 0,
          cfg.shadowWidth
        );
      }
      lineZ.value = line.new(indexH, y1(lineH.value), line.get_x1(lineL.value), lower[i], "bar_time", void 0, upperCol);
      if (!cfg.historyLevels) {
        del(prevL);
        del(prevL1);
      }
    }
    if (lineZ.value)
      line.set_style(lineZ.value, "dashed");
    for (const l of [lineL.value, lineL1.value, lineH.value, lineH1.value])
      if (l)
        line.set_x2(l, time);
    const crossOverNow = crossOver(b.low, y1(lineH.value));
    const crossUnderNow = crossUnder(b.high, y1(lineL.value));
    const confirmed = i < n - 1 || lastConfirmed;
    if (trend === prevTrend && cfg.brokenLevels) {
      if (crossOverNow && lineH.value) {
        line.set_style(lineH.value, "dashed");
        line.set_width(lineH.value, 1);
      }
      if (crossUnderNow && confirmed && lineL.value) {
        line.set_style(lineL.value, "dashed");
        line.set_width(lineL.value, 1);
      }
    }
    if (i === n - 1) {
      if (trend === prevTrend) {
        if (trend) {
          lineUp.value = line.new(indexL, y1(lineL.value), indexH, upper[i], "bar_time", void 0, lowerCol, "dashed");
        } else {
          lineDn.value = line.new(indexH, y1(lineH.value), indexL, lower[i], "bar_time", void 0, upperCol, "dashed");
        }
      }
      if (cfg.hideHL) {
        const h = y1(lineH.value);
        const l = y1(lineL.value);
        lblH.value = label.new(
          i,
          h,
          str.tostring(h, "Swing H  (#,###.####)"),
          void 0,
          void 0,
          String(color.new(upperCol, 50)),
          "label_left",
          fg
        );
        lblL.value = label.new(
          i,
          l,
          str.tostring(l, "Swing L  (#,###.####)"),
          void 0,
          void 0,
          String(color.new(lowerCol, 50)),
          "label_left",
          fg
        );
      }
      const tbl = table.new("top_right", 10, 10);
      table.cell(tbl, 0, 0, "Swing Direction: ", void 0, void 0, fg);
      table.cell(
        tbl,
        1,
        0,
        trend ? "\u2B08" : "\u2B0A",
        void 0,
        void 0,
        trend ? lowerCol : upperCol,
        void 0,
        void 0,
        "huge"
      );
    }
    if (!cfg.hideHL) {
      label.new(x1(lineH.value), y2(lineH.value), "", "bar_time", void 0, upperCol);
      label.new(x1(lineL.value), y2(lineL.value), "", "bar_time", void 0, lowerCol, "label_up");
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: bars.map((b) => ({ time: b.time, value: NaN })) },
    ...drawingOutputs(bars)
  };
}
var SwingHighLow = { calculate, metadata, defaultInputs, inputConfig, plotConfig, drawingKinds };
export {
  SwingHighLow,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
