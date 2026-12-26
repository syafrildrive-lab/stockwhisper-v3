import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/retest-support-resistance-signals.ts
import {
  taCore,
  color,
  compare,
  line,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  levelMethod: "Wick",
  leftBars: 20,
  rightBars: 20,
  retestLogic: false,
  definitionOfDelete: "Stop Updating Level",
  flipsUntilDeletion: 1,
  ageUntilDeletion: 300,
  supportColor: "rgba(76, 175, 79, 0.5)",
  resistanceColor: "rgba(255, 82, 82, 0.5)",
  uniqueDeleteColor: "rgba(120, 123, 134, 0.5)",
  changeColorMethod: "Price Above/Below",
  lineWidth: 10
};
var MAIN_GROUP = "Main Settings";
var DELETE_GROUP = "Deletion Settings";
var COSMETIC_GROUP = "Cosmetic Settings";
var inputConfig = [
  { id: "levelMethod", type: "string", title: "Detection Method", defval: "Wick", options: ["Wick", "Body"], group: MAIN_GROUP },
  { id: "leftBars", type: "int", title: "Left Bars", defval: 20, group: MAIN_GROUP, inline: "pivot" },
  { id: "rightBars", type: "int", title: "Right Bars", defval: 20, group: MAIN_GROUP, inline: "pivot" },
  {
    id: "retestLogic",
    type: "bool",
    title: "Retest Weaker",
    defval: false,
    group: MAIN_GROUP,
    tooltip: "Retest makes level weaker vs retest makes level stronger"
  },
  {
    id: "definitionOfDelete",
    type: "string",
    title: "Delete Definition",
    defval: "Stop Updating Level",
    options: ["Stop Updating Level", "Completely Delete Level", "Stop Updating Level & Turn Level Unique Color"],
    group: DELETE_GROUP
  },
  { id: "flipsUntilDeletion", type: "int", title: "Breakouts Until Level Deletes", defval: 1, group: DELETE_GROUP },
  { id: "ageUntilDeletion", type: "int", title: "Bars Until Level Deletes", defval: 300, group: DELETE_GROUP },
  { id: "supportColor", type: "color", title: "Initial Support Re-Test Color", defval: "rgba(76, 175, 79, 0.5)", group: COSMETIC_GROUP },
  { id: "resistanceColor", type: "color", title: "Initial Resistance Re-Test Color", defval: "rgba(255, 82, 82, 0.5)", group: COSMETIC_GROUP },
  { id: "uniqueDeleteColor", type: "color", title: "Unique Deletion Color", defval: "rgba(120, 123, 134, 0.5)", group: COSMETIC_GROUP },
  {
    id: "changeColorMethod",
    type: "string",
    title: "Change Color Method",
    defval: "Price Above/Below",
    options: ["Price Above/Below", "Fade Out Based On Age"],
    group: COSMETIC_GROUP
  },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 10, group: COSMETIC_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Support/Resistance Re-test Finder [ChartPrime]",
  shortTitle: "Support/Resistance Re-test Finder [ChartPrime]",
  overlay: true
};
var MAX_LINES = 500;
var SHOW_LAST = 2e4;
var GREEN = "#4CAF50";
var RED = "#FF5252";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { gt, lt, le, ge } = compare;
  const wick = cfg.levelMethod === "Wick";
  const highSrc = bars.map((b) => wick ? b.high : gt(b.close, b.open) ? b.close : b.open);
  const lowSrc = bars.map((b) => wick ? b.low : lt(b.close, b.open) ? b.close : b.open);
  const pivotHigh = taCore.pivothigh(highSrc, cfg.leftBars, cfg.rightBars);
  const pivotLow = taCore.pivotlow(lowSrc, cfg.leftBars, cfg.rightBars);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const firstPhaseHigh = [];
  const firstPhaseLow = [];
  const secondPhaseHigh = [];
  const secondPhaseLow = [];
  const flips = [];
  const markers = [];
  const flags = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new Array(n).fill(false));
  resetDrawings({ line: MAX_LINES });
  for (let bi = 0; bi < n; bi++) {
    setDrawingBar(bi, bi === n - 1);
    if (bi === n - 1 && !lastConfirmed)
      continue;
    const { high, low, close, open } = bars[bi];
    let newTestedSupport = false;
    let newTestedResistance = false;
    let supportBrokeDownside = false;
    let supportBrokeUpside = false;
    let resistanceBrokeDownside = false;
    let resistanceBrokeUpside = false;
    if (!Number.isNaN(pivotHigh[bi]))
      firstPhaseHigh.push({ price: pivotHigh[bi], index: bi - cfg.rightBars });
    if (!Number.isNaN(pivotLow[bi]))
      firstPhaseLow.push({ price: pivotLow[bi], index: bi - cfg.rightBars });
    for (let i = secondPhaseHigh.length - 1; i >= 0; i--) {
      const { price, index } = secondPhaseHigh[i];
      if (le(low, price) && gt(close, price) && gt(close, open)) {
        const newLine = line.new(index, price, bi, price, "bar_index", "none", cfg.supportColor, void 0, cfg.lineWidth);
        flips.push({ line: newLine, variation: "Support", age: 0, flips: 0, phase: 1 });
        secondPhaseHigh.splice(i, 1);
        newTestedSupport = true;
      } else if (bi - index > 1e3 || lt(close, price)) {
        secondPhaseHigh.splice(i, 1);
      }
    }
    for (let i = secondPhaseLow.length - 1; i >= 0; i--) {
      const { price, index } = secondPhaseLow[i];
      if (ge(high, price) && lt(close, price) && lt(close, open)) {
        const newLine = line.new(index, price, bi, price, "bar_index", "none", cfg.resistanceColor, void 0, cfg.lineWidth);
        flips.push({ line: newLine, variation: "Resistance", age: 0, flips: 0, phase: -1 });
        secondPhaseLow.splice(i, 1);
        newTestedResistance = true;
      } else if (bi - index > 1e3 || gt(close, price)) {
        secondPhaseLow.splice(i, 1);
      }
    }
    for (let i = firstPhaseHigh.length - 1; i >= 0; i--) {
      const level = firstPhaseHigh[i];
      if (gt(low, level.price)) {
        secondPhaseHigh.push(level);
        firstPhaseHigh.splice(i, 1);
      } else if (bi - level.index > 1e3) {
        firstPhaseHigh.splice(i, 1);
      }
    }
    for (let i = firstPhaseLow.length - 1; i >= 0; i--) {
      const level = firstPhaseLow[i];
      if (lt(high, level.price)) {
        secondPhaseLow.push(level);
        firstPhaseLow.splice(i, 1);
      } else if (bi - level.index > 1e3) {
        firstPhaseLow.splice(i, 1);
      }
    }
    for (let i = flips.length - 1; i >= 0; i--) {
      const lv = flips[i];
      const lineAge = lv.age;
      const linePrice = line.get_y1(lv.line);
      line.set_x2(lv.line, bi + 1);
      const lineColor = lv.variation === "Support" ? cfg.supportColor : cfg.resistanceColor;
      const newLineColor = cfg.changeColorMethod === "Fade Out Based On Age" ? color.from_gradient(lineAge, 0, cfg.ageUntilDeletion, lineColor, String(color.new(lineColor, 100))) : gt(close, linePrice) ? cfg.supportColor : cfg.resistanceColor;
      line.set_color(lv.line, newLineColor);
      lv.age = lineAge + 1;
      if (lv.variation === "Support") {
        if (lv.phase === 1 && lt(close, linePrice)) {
          lv.flips += 1;
          lv.phase = -1;
          supportBrokeDownside = true;
        } else if (lv.phase === -1 && gt(close, linePrice)) {
          lv.flips += 1;
          lv.phase = 1;
          supportBrokeUpside = true;
        }
      }
      if (lv.variation === "Resistance") {
        if (lv.phase === -1 && gt(close, linePrice)) {
          lv.flips += 1;
          lv.phase = 1;
          resistanceBrokeUpside = true;
        } else if (lv.phase === 1 && lt(close, linePrice)) {
          lv.flips += 1;
          lv.phase = -1;
          resistanceBrokeDownside = true;
        }
      }
      if (lv.flips >= cfg.flipsUntilDeletion || lineAge >= cfg.ageUntilDeletion) {
        if (cfg.definitionOfDelete === "Completely Delete Level")
          line.delete(lv.line);
        else if (cfg.definitionOfDelete === "Stop Updating Level & Turn Level Unique Color") {
          line.set_color(lv.line, cfg.uniqueDeleteColor);
        }
        flips.splice(i, 1);
      }
    }
    flags[0][bi] = newTestedSupport;
    flags[1][bi] = newTestedResistance;
    flags[2][bi] = supportBrokeDownside;
    flags[3][bi] = supportBrokeUpside;
    flags[4][bi] = resistanceBrokeDownside;
    flags[5][bi] = resistanceBrokeUpside;
    flags[6][bi] = supportBrokeDownside || resistanceBrokeDownside;
    flags[7][bi] = supportBrokeUpside || resistanceBrokeUpside;
    if (bi >= n - SHOW_LAST) {
      const t = bars[bi].time;
      if (newTestedSupport) {
        markers.push(cfg.retestLogic ? { time: t, position: "aboveBar", shape: "labelDown", color: RED, text: "R", textColor: "#FFFFFF", size: "tiny" } : { time: t, position: "belowBar", shape: "labelUp", color: GREEN, text: "R", textColor: "#FFFFFF", size: "tiny" });
      }
      if (newTestedResistance) {
        markers.push(cfg.retestLogic ? { time: t, position: "belowBar", shape: "labelUp", color: GREEN, text: "R", textColor: "#FFFFFF", size: "tiny" } : { time: t, position: "aboveBar", shape: "labelDown", color: RED, text: "R", textColor: "#FFFFFF", size: "tiny" });
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    ...drawingOutputs(bars),
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "New Support Re-Test", message: "Alert Fired!" },
  { id: "alert1", title: "New Resistance Re-Test", message: "Alert Fired!" },
  { id: "alert2", title: "Support Re-Test Downside Break", message: "Alert Fired!" },
  { id: "alert3", title: "Support Re-Test Upside Break", message: "Alert Fired!" },
  { id: "alert4", title: "Resistance Re-Test Downside Break", message: "Alert Fired!" },
  { id: "alert5", title: "Resistance Re-Test Upside Break", message: "Alert Fired!" },
  { id: "alert6", title: "Any Downside Break", message: "Alert Fired!" },
  { id: "alert7", title: "Any Upside Break", message: "Alert Fired!" }
];
var RetestSupportResistanceSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RetestSupportResistanceSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
