import {
  backgroundColorOf,
  foregroundColorOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/cisd-with-alerts.ts
import {
  line,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  bullishBreakColor: "#363A45",
  bearishBreakColor: "#363A45",
  bullStr: "+CISD",
  bearStr: "-CISD",
  bullishAlerts: false,
  bearishAlerts: false,
  lineWidth: 1,
  lookAheadBars: 5,
  styleOption: "Solid (\u2500)",
  keepLevels: false,
  showTable: false,
  tablePosition: "Top Right"
};
var TEXT_TIP = "Text to be displayed next to the CISD level.";
var inputConfig = [
  { id: "bullishBreakColor", type: "color", title: "Bull CISD", defval: "#363A45", inline: "bup" },
  { id: "bearishBreakColor", type: "color", title: "Bear CISD", defval: "#363A45", inline: "bep" },
  { id: "bullStr", type: "string", title: " ", defval: "+CISD", tooltip: TEXT_TIP, inline: "bup" },
  { id: "bearStr", type: "string", title: " ", defval: "-CISD", tooltip: TEXT_TIP, inline: "bep" },
  {
    id: "bullishAlerts",
    type: "bool",
    title: "Alert?",
    defval: false,
    inline: "bup",
    tooltip: "When set up through alerts, the script will send an alert when price closes ABOVE the current '+CISD' level."
  },
  {
    id: "bearishAlerts",
    type: "bool",
    title: "Alert?",
    defval: false,
    inline: "bep",
    tooltip: "When set up through alerts, the script will send an alert when price closes ABOVE the current '-CISD' level."
  },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 1, min: 1, max: 5 },
  { id: "lookAheadBars", type: "int", title: "Line Extension Bars", defval: 5, min: 1, max: 5 },
  { id: "styleOption", type: "string", title: "Line Style", defval: "Solid (\u2500)", options: ["Solid (\u2500)", "Dotted (\u2508)", "Dashed (\u254C)"] },
  { id: "keepLevels", type: "bool", title: "Keep old CISD levels", defval: false },
  { id: "showTable", type: "bool", title: "Enable stat table", defval: false, group: "Table" },
  {
    id: "tablePosition",
    type: "string",
    title: "Table Position",
    defval: "Top Right",
    group: "Table",
    options: ["Top Right", "Bottom Right", "Middle Right", "Bottom Center", "Middle Left"],
    active: { input: "showTable" }
  }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "table"];
var hasAlertFunction = true;
var metadata = {
  title: "CISD with Alerts [neo|]",
  shortTitle: "CISD neo|",
  overlay: true
};
var LABEL_BG = "rgba(255, 255, 255, 0)";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var TABLE_POS = {
  "Top Right": "top_right",
  "Bottom Right": "bottom_right",
  "Middle Right": "middle_right",
  "Bottom Center": "bottom_center",
  "Middle Left": "bottom_left"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const look = cfg.lookAheadBars;
  const style = cfg.styleOption === "Dotted (\u2508)" ? "dotted" : cfg.styleOption === "Dashed (\u254C)" ? "dashed" : "solid";
  const high = (k) => k >= 0 && k < n ? bars[k].high : NaN;
  resetDrawings({ line: 50, label: 50 });
  const alertCalls = [];
  const structure = { topPrice: 0, bottomPrice: 0, isBullish: false };
  const cisdLevelsBu = [];
  const cisdLevelsBe = [];
  let isBullishPullback = false;
  let isBearishPullback = false;
  let potentialTopPrice = NaN;
  let potentialBottomPrice = NaN;
  let bullishBreakIndex = NaN;
  let bearishBreakIndex = NaN;
  let currentState = false;
  const newBear = (i, font) => ({
    level: line.new(
      bullishBreakIndex,
      potentialTopPrice,
      i + look,
      potentialTopPrice,
      "bar_index",
      "none",
      cfg.bullishBreakColor,
      style,
      cfg.lineWidth
    ),
    txt: label.new(
      i + look,
      potentialTopPrice,
      cfg.bullStr,
      "bar_index",
      "price",
      LABEL_BG,
      "label_left",
      cfg.bullishBreakColor,
      "small",
      "center",
      void 0,
      font,
      void 0,
      2
    ),
    completed: false
  });
  const newBull = (i, font) => ({
    level: line.new(
      bearishBreakIndex,
      potentialBottomPrice,
      i + look,
      potentialBottomPrice,
      "bar_index",
      "none",
      cfg.bearishBreakColor,
      style,
      cfg.lineWidth
    ),
    txt: label.new(
      i + look,
      potentialBottomPrice,
      cfg.bearStr,
      "bar_index",
      "price",
      LABEL_BG,
      "label_left",
      cfg.bearishBreakColor,
      "small",
      "center",
      void 0,
      font,
      void 0,
      2
    ),
    completed: false
  });
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const p = i > 0 ? bars[i - 1] : void 0;
    const prevUp = p !== void 0 && gt(p.close, p.open);
    const prevDown = p !== void 0 && lt(p.close, p.open);
    if (prevUp && !isBearishPullback) {
      isBearishPullback = true;
      potentialTopPrice = p.open;
      bullishBreakIndex = i - 1;
    }
    if (prevDown && !isBullishPullback) {
      isBullishPullback = true;
      potentialBottomPrice = p.open;
      bearishBreakIndex = i - 1;
    }
    if (isBullishPullback) {
      if (lt(b.open, potentialBottomPrice)) {
        potentialBottomPrice = b.open;
        bearishBreakIndex = i;
      }
      if (lt(b.close, b.open) && gt(b.open, potentialBottomPrice)) {
        potentialBottomPrice = b.open;
        bearishBreakIndex = i;
      }
    }
    if (isBearishPullback) {
      if (gt(b.open, potentialTopPrice)) {
        potentialTopPrice = b.open;
        bullishBreakIndex = i;
      }
      if (gt(b.close, b.open) && lt(b.open, potentialTopPrice)) {
        potentialTopPrice = b.open;
        bullishBreakIndex = i;
      }
    }
    if (lt(b.low, structure.bottomPrice)) {
      structure.bottomPrice = b.low;
      structure.isBullish = false;
      if (isBearishPullback && i - bullishBreakIndex !== 0 && !isNaN(bullishBreakIndex)) {
        structure.topPrice = Math.max(high(bullishBreakIndex), high(bullishBreakIndex - 1));
        isBearishPullback = false;
        cisdLevelsBe.push(newBear(i, "default"));
      } else if (prevUp && lt(b.close, b.open)) {
        structure.topPrice = p.high;
        isBearishPullback = false;
        cisdLevelsBe.push(newBear(i, "default"));
      }
    }
    if (gt(b.high, structure.topPrice)) {
      structure.isBullish = true;
      structure.topPrice = b.high;
      if (isBullishPullback && i - bearishBreakIndex !== 0 && !isNaN(bearishBreakIndex)) {
        structure.bottomPrice = Math.min(bars[bearishBreakIndex]?.low ?? NaN, bars[bearishBreakIndex - 1]?.low ?? NaN);
        isBullishPullback = false;
        cisdLevelsBu.push(newBull(i, "default"));
      } else if (prevDown && gt(b.close, b.open)) {
        structure.bottomPrice = p.low;
        isBullishPullback = false;
        cisdLevelsBu.push(newBull(i, "default"));
      }
    }
    if (cisdLevelsBu.length > 1 && !cfg.keepLevels) {
      const oldest = cisdLevelsBu.shift();
      line.delete(oldest.level);
      label.delete(oldest.txt);
    }
    if (cisdLevelsBe.length > 1 && !cfg.keepLevels) {
      const oldest = cisdLevelsBe.shift();
      line.delete(oldest.level);
      label.delete(oldest.txt);
    }
    if (cisdLevelsBu.length >= 1) {
      const latest = cisdLevelsBu[0];
      const y2 = line.get_y2(latest.level);
      if (!lt(b.close, y2) && !latest.completed) {
        line.set_x2(latest.level, i + look);
        label.set_x(latest.txt, i + look);
      }
      if (lt(b.close, y2) && !latest.completed) {
        latest.completed = true;
        alertCalls.push({ time: b.time, message: "Bearish CISD Formed", freq: "once_per_bar" });
        cisdLevelsBe.push(newBear(i, "monospace"));
        currentState = false;
      }
    }
    if (cisdLevelsBe.length >= 1 && !cfg.keepLevels) {
      const latest = cisdLevelsBe[0];
      const y2 = line.get_y2(latest.level);
      if (!gt(b.close, y2) && !latest.completed) {
        line.set_x2(latest.level, i + look);
        label.set_x(latest.txt, i + look);
      }
      if (gt(b.close, y2) && !latest.completed) {
        latest.completed = true;
        alertCalls.push({ time: b.time, message: "Bullish CISD Formed", freq: "once_per_bar" });
        cisdLevelsBu.push(newBull(i, "monospace"));
        currentState = true;
      }
    }
    if (cfg.showTable && i === n - 1) {
      const fg = foregroundColorOf(chart);
      const bg = backgroundColorOf(chart);
      const tbl = table.new(TABLE_POS[cfg.tablePosition] ?? "top_right", 4, 4, bg, fg, 1, fg, 1);
      table.cell(
        tbl,
        0,
        0,
        `${tickerOf(chart)}, ${chartTimeframe(bars, chart)} neo|`,
        0,
        0,
        fg,
        void 0,
        void 0,
        "tiny",
        void 0,
        void 0,
        "monospace"
      );
      table.cell(tbl, 0, 1, "Current State", 0, 0, bg, void 0, void 0, "small", fg, void 0, "monospace", 1);
      table.cell(
        tbl,
        0,
        2,
        currentState ? "Bullish" : "Bearish",
        0,
        0,
        fg,
        void 0,
        void 0,
        "small",
        void 0,
        void 0,
        "monospace",
        1
      );
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alertCalls
  };
}
var CisdWithAlerts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  hasAlertFunction
};
export {
  CisdWithAlerts,
  calculate,
  defaultInputs,
  drawingKinds,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
