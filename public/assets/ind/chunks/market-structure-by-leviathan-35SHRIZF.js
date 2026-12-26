import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-structure-by-leviathan.ts
var defaultInputs = {
  swingSize: 20,
  bosConfType: "Candle Close",
  choch: false,
  showSwing: true,
  showHalf: false,
  halfColor: "#2927B0",
  halfStyle: "Solid",
  halfWidth: 1,
  bosColor: "#707277",
  bosStyle: "Dashed",
  bosWidth: 1
};
var STYLES = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  { id: "swingSize", type: "int", title: "Swing Length", defval: 20 },
  { id: "bosConfType", type: "string", title: "BOS Confirmation", defval: "Candle Close", options: ["Candle Close", "Wicks"] },
  { id: "choch", type: "bool", title: "Show CHoCH", defval: false },
  { id: "showSwing", type: "bool", title: "Show Swing Points", defval: true },
  { id: "showHalf", type: "bool", title: "Show 0.5 Retracement Level", defval: false, group: "0.5 Retracement Level" },
  { id: "halfColor", type: "color", title: "Color", defval: "#2927B0", group: "0.5 Retracement Level" },
  { id: "halfStyle", type: "string", title: "Line Style", defval: "Solid", options: STYLES, group: "0.5 Retracement Level" },
  { id: "halfWidth", type: "int", title: "Width", defval: 1, min: 1, group: "0.5 Retracement Level" },
  { id: "bosColor", type: "color", title: "Color", defval: "#707277", group: "BOS Settings" },
  { id: "bosStyle", type: "string", title: "Line Style", defval: "Dashed", options: STYLES, group: "BOS Settings" },
  { id: "bosWidth", type: "int", title: "Width", defval: 1, min: 1, group: "BOS Settings" }
];
var plotConfig = [];
var metadata = {
  title: "Market Structure - By Leviathan",
  shortTitle: "Market Structure - By Leviathan",
  overlay: true
};
var MAX_OBJECTS = 500;
var CLEAR = "#00000000";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var lineStyle = (x) => x === "Dashed" ? "dashed" : x === "Dotted" ? "dotted" : "solid";
function kept(list) {
  const count = list.length;
  const keep = count <= MAX_OBJECTS + 5 ? count : MAX_OBJECTS + (count - MAX_OBJECTS - 6) % 6;
  return list.slice(count - keep);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const swingSize = Math.trunc(cfg.swingSize);
  const byClose = cfg.bosConfType === "Candle Close";
  let CHART_FG = "";
  return {
    init(_bars, chart) {
      CHART_FG = foregroundColorOf(chart);
      const pivHi = new PivotStep(swingSize, swingSize, true);
      const pivLo = new PivotStep(swingSize, swingSize, false);
      const s = {
        pivHi,
        pivLo,
        lines: [],
        labels: [],
        steps: [pivHi, pivLo],
        vars: {
          prevHigh: NaN,
          prevLow: NaN,
          prevHighIndex: NaN,
          prevLowIndex: NaN,
          highActive: false,
          lowActive: false,
          prevSwing: 0,
          prevBreakoutDir: 0
        },
        lists: [],
        series: []
      };
      s.lists = [s.lines, s.labels];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const T = (index) => barTime(bars, index);
      const newLine = (x1, x2, y, col, style, width) => {
        s.lines.push({ time1: T(x1), price1: y, time2: T(x2), price2: y, color: col, style: lineStyle(style), width });
      };
      const pivHi = s.pivHi.step(i, bar.high);
      const pivLo = s.pivLo.step(i, bar.low);
      const prevSwing1 = v.prevSwing;
      let hh = false;
      let lh = false;
      let hl = false;
      let ll = false;
      if (!isNaN(pivHi)) {
        if (ge(pivHi, v.prevHigh)) {
          hh = true;
          v.prevSwing = 2;
        } else {
          lh = true;
          v.prevSwing = 1;
        }
        v.prevHigh = pivHi;
        v.highActive = true;
        v.prevHighIndex = i - swingSize;
      }
      if (!isNaN(pivLo)) {
        if (ge(pivLo, v.prevLow)) {
          hl = true;
          v.prevSwing = -1;
        } else {
          ll = true;
          v.prevSwing = -2;
        }
        v.prevLow = pivLo;
        v.lowActive = true;
        v.prevLowIndex = i - swingSize;
      }
      let highBroken = false;
      let lowBroken = false;
      if (gt(byClose ? bar.close : bar.high, v.prevHigh) && v.highActive) {
        highBroken = true;
        v.highActive = false;
      }
      if (lt(byClose ? bar.close : bar.low, v.prevLow) && v.lowActive) {
        lowBroken = true;
        v.lowActive = false;
      }
      const swingLabel = (price, text, style) => {
        s.labels.push({ time: T(i - swingSize), price, text, color: CLEAR, textColor: CHART_FG, style });
      };
      if (hh && cfg.showSwing) {
        swingLabel(pivHi, "HH", "label_down");
        if (prevSwing1 === -1 && cfg.showHalf) {
          newLine(v.prevLowIndex, i - swingSize, (v.prevLow + pivHi) / 2, cfg.halfColor, cfg.halfStyle, cfg.halfWidth);
        }
      }
      if (lh && cfg.showSwing)
        swingLabel(pivHi, "LH", "label_down");
      if (hl && cfg.showSwing)
        swingLabel(pivLo, "HL", "label_up");
      if (ll && cfg.showSwing) {
        swingLabel(pivLo, "LL", "label_up");
        if (prevSwing1 === 1 && cfg.showHalf) {
          newLine(v.prevHighIndex, i - swingSize, (v.prevHigh + pivLo) / 2, cfg.halfColor, cfg.halfStyle, cfg.halfWidth);
        }
      }
      if (highBroken) {
        newLine(v.prevHighIndex, i, v.prevHigh, cfg.bosColor, cfg.bosStyle, cfg.bosWidth);
        s.labels.push({
          time: T(Math.floor(i - (i - v.prevHighIndex) / 2)),
          price: v.prevHigh,
          text: v.prevBreakoutDir === -1 && cfg.choch ? "CHoCH" : "BOS",
          color: CLEAR,
          textColor: cfg.bosColor,
          style: "label_down",
          size: "tiny"
        });
        v.prevBreakoutDir = 1;
      }
      if (lowBroken) {
        newLine(v.prevLowIndex, i, v.prevLow, cfg.bosColor, cfg.bosStyle, cfg.bosWidth);
        s.labels.push({
          time: T(Math.floor(i - (i - v.prevLowIndex) / 2)),
          price: v.prevLow,
          text: v.prevBreakoutDir === 1 && cfg.choch ? "CHoCH" : "BOS",
          color: CLEAR,
          textColor: cfg.bosColor,
          style: "label_up",
          size: "tiny"
        });
        v.prevBreakoutDir = -1;
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: kept(s.lines),
        labels: kept(s.labels)
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var MarketStructureByLeviathan = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketStructureByLeviathan,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
