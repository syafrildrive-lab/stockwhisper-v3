import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/sweep-institutional.ts
import {
  ta,
  callsite,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  cooldownPeriod: 10,
  showSwing: true,
  swingClr: "#363A45",
  bullWidth: 1,
  bullStyle: "Dashed",
  bullColor: "#00897B",
  bearWidth: 1,
  bearStyle: "Dashed",
  bearColor: "#880E4F"
};
var STYLES = ["Solid", "Dotted", "Dashed"];
var inputConfig = [
  { id: "cooldownPeriod", type: "int", title: "Cooldown Period", defval: 10, min: 0, group: "Settings" },
  { id: "showSwing", type: "bool", title: "Show Swings?", defval: true, inline: "s_1", group: "Swing Detaction" },
  { id: "swingClr", type: "color", title: "", defval: "#363A45", inline: "s_1", group: "Swing Detaction" },
  { id: "bullWidth", type: "int", title: "Line Width:", defval: 1, group: "Bullish Sweep" },
  { id: "bullStyle", type: "string", title: "Line Style:", defval: "Dashed", options: STYLES, group: "Bullish Sweep" },
  { id: "bullColor", type: "color", title: "Bullish Color:", defval: "#00897B", group: "Bullish Sweep" },
  { id: "bearWidth", type: "int", title: "Line Width:", defval: 1, group: "Bearish Sweep" },
  { id: "bearStyle", type: "string", title: "Line Style:", defval: "Dashed", options: STYLES, group: "Bearish Sweep" },
  { id: "bearColor", type: "color", title: "Bearish Color:", defval: "#880E4F", group: "Bearish Sweep" }
];
var plotConfig = [];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Shapes", style: "xcross", location: "belowbar", color: "#00897B" },
  { id: "shape1", kind: "shape", title: "Shapes", style: "xcross", location: "abovebar", color: "#880E4F" }
];
var alertConditions = [
  { id: "alert0", title: "Bullish Sweep", message: "{{ticker}} Bullish Sweep, Price:{{close}}" },
  { id: "alert1", title: "Bearish Sweep", message: "{{ticker}} Bearish Sweep, Price:{{close}}" }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Sweep institutional",
  shortTitle: "Sweep institutional",
  overlay: true
};
var MAX_OBJECTS = 500;
var LB_LEFT = 20;
var LB_RIGHT = 20;
var SHAPE_OFFSET = -3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !lt(a, b);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var lineStyle = (s) => s === "Solid" ? "solid" : s === "Dotted" ? "dotted" : "dashed";
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const cooldown = Math.trunc(cfg.cooldownPeriod);
  const { showSwing, swingClr, bullColor, bearColor } = cfg;
  const bullWidth = Math.trunc(cfg.bullWidth);
  const bearWidth = Math.trunc(cfg.bearWidth);
  const bullStyle = lineStyle(cfg.bullStyle);
  const bearStyle = lineStyle(cfg.bearStyle);
  const high = new Series(bars, (b) => b.high);
  const low = new Series(bars, (b) => b.low);
  const close = new Series(bars, (b) => b.close);
  const pLow = ta.pivotlow(low, LB_LEFT, LB_RIGHT).toArray();
  const pHigh = ta.pivothigh(high, LB_LEFT, LB_RIGHT).toArray();
  const lp = ta.lowest(low, LB_LEFT).toArray();
  const hp = ta.highest(high, LB_LEFT).toArray();
  const highestClose = ta.highest(close, LB_LEFT).toArray();
  const lowestClose = ta.lowest(close, LB_LEFT).toArray();
  const pLowVal = new Array(n).fill(NaN);
  const pHighVal = new Array(n).fill(NaN);
  const prevLowIndex = new Array(n).fill(NaN);
  const prevHighIndex = new Array(n).fill(NaN);
  const bullishSFP = new Array(n).fill(false);
  const bearishSFP = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    const isPl = !isNaN(pLow[i] ?? NaN);
    const isPh = !isNaN(pHigh[i] ?? NaN);
    pLowVal[i] = isPl ? bars[i - LB_RIGHT].low : i > 0 ? pLowVal[i - 1] : NaN;
    prevLowIndex[i] = isPl ? i - LB_RIGHT : i > 0 ? prevLowIndex[i - 1] : NaN;
    pHighVal[i] = isPh ? bars[i - LB_RIGHT].high : i > 0 ? pHighVal[i - 1] : NaN;
    prevHighIndex[i] = isPh ? i - LB_RIGHT : i > 0 ? prevHighIndex[i - 1] : NaN;
    const b = bars[i];
    const pl = pLowVal[i];
    const ph = pHighVal[i];
    bullishSFP[i] = lt(b.low, pl) && gt(b.close, pl) && gt(b.open, pl) && eq(b.low, lp[i]) && ge(lowestClose[i], pl);
    bearishSFP[i] = gt(b.high, ph) && lt(b.close, ph) && lt(b.open, ph) && eq(b.high, hp[i]) && ge(ph, highestClose[i]);
  }
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const bullLine = varDrawing();
  const bearLine = varDrawing();
  const highLine = varDrawing();
  const lowLine = varDrawing();
  const swingHighLbl = varDrawing();
  const swingLowLbl = varDrawing();
  const swingHighLblTxt = varDrawing();
  const swingLowLblTxt = varDrawing();
  const swingHighArr = [];
  const swingHighTextArr = [];
  const swingLowArr = [];
  const swingLowTextArr = [];
  let bullSignalIndex = 0;
  let bearSignalIndex = 0;
  let swingLowVal = NaN;
  let swingHighVal = NaN;
  let swingLowCounter = 0;
  let swingHighCounter = 0;
  let isSwingLowCheck = false;
  let isSwingHighCheck = false;
  let stopPrintingLow = false;
  let stopPrintingHigh = false;
  const lowCross = callsite.crossunder();
  const highCross = callsite.crossover();
  const markers = [];
  const bullCondFlags = new Array(n).fill(false);
  const bearCondFlags = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const closeAbove = (k) => i - k >= 0 && gt(bars[i - k].close, pLowVal[i - k]);
    const closeBelow = (k) => i - k >= 0 && lt(bars[i - k].close, pHighVal[i - k]);
    const bullCond = i >= 3 && bullishSFP[i - 3] && closeAbove(0) && closeAbove(1) && closeAbove(2) && i >= bullSignalIndex + cooldown;
    const bearCond = i >= 3 && bearishSFP[i - 3] && closeBelow(0) && closeBelow(1) && closeBelow(2) && i >= bearSignalIndex + cooldown;
    bullCondFlags[i] = bullCond;
    bearCondFlags[i] = bearCond;
    if (lt(b.high, swingLowVal) && isSwingLowCheck)
      swingLowCounter += 1;
    if (gt(b.low, swingHighVal) && isSwingHighCheck)
      swingHighCounter += 1;
    if (lowCross(b.close, swingLowVal) && !isSwingLowCheck) {
      isSwingLowCheck = true;
      swingLowCounter = 1;
    }
    if (highCross(b.close, swingHighVal) && !isSwingHighCheck) {
      isSwingHighCheck = true;
      swingHighCounter = 1;
    }
    if (swingLowCounter === 5 && isSwingLowCheck) {
      stopPrintingLow = true;
      isSwingLowCheck = false;
      if (lowLine.value)
        line.set_x2(lowLine.value, i - 4);
    }
    if (swingHighCounter === 5 && isSwingHighCheck) {
      stopPrintingHigh = true;
      isSwingHighCheck = false;
      if (highLine.value)
        line.set_x2(highLine.value, i - 4);
    }
    if (bullCond) {
      bullSignalIndex = i;
      bullLine.value = line.new(prevLowIndex[i], pLowVal[i], i - 3, pLowVal[i], "bar_index", "none", bullColor, bullStyle, bullWidth);
    }
    if (bearCond) {
      bearSignalIndex = i;
      bearLine.value = line.new(prevHighIndex[i], pHighVal[i], i - 3, pHighVal[i], "bar_index", "none", bearColor, bearStyle, bearWidth);
    }
    if (swingHighArr.length >= 3) {
      label.delete(swingHighArr.shift());
      label.delete(swingHighTextArr.shift());
    }
    if (swingLowArr.length >= 3) {
      label.delete(swingLowArr.shift());
      label.delete(swingLowTextArr.shift());
    }
    if (showSwing) {
      if (!stopPrintingHigh && highLine.value)
        line.set_x2(highLine.value, i + 5);
      if (!stopPrintingLow && lowLine.value)
        line.set_x2(lowLine.value, i + 5);
    }
    if (showSwing && !isNaN(pHigh[i] ?? NaN) && !bearishSFP[i - LB_RIGHT]) {
      const p = bars[i - LB_RIGHT].high;
      stopPrintingHigh = false;
      swingHighVal = p;
      if (highLine.value)
        line.delete(highLine.value);
      highLine.value = line.new(i - LB_RIGHT, p, i + 10, p, "bar_index", "none", swingClr, "solid", 2);
      swingHighLbl.value = label.new(i - LB_RIGHT, p, "", "bar_index", "abovebar", swingClr, "triangledown", swingClr, "auto");
      swingHighLblTxt.value = label.new(i - LB_RIGHT, p, "Swing\nH", "bar_index", "abovebar", swingClr, "none", swingClr, "small");
      swingHighArr.push(swingHighLbl.value);
      swingHighTextArr.push(swingHighLblTxt.value);
    }
    if (showSwing && !isNaN(pLow[i] ?? NaN) && !bullishSFP[i - LB_RIGHT]) {
      const p = bars[i - LB_RIGHT].low;
      stopPrintingLow = false;
      swingLowVal = p;
      if (lowLine.value)
        line.delete(lowLine.value);
      lowLine.value = line.new(i - LB_RIGHT, p, i + 10, p, "bar_index", "none", swingClr, "solid", 2);
      swingLowLbl.value = label.new(i - LB_RIGHT, p, "", "bar_index", "belowbar", swingClr, "triangleup", swingClr, "auto");
      swingLowLblTxt.value = label.new(i - LB_RIGHT, p, "Swing\nL", "bar_index", "belowbar", swingClr, "none", swingClr, "small");
      swingLowArr.push(swingLowLbl.value);
      swingLowTextArr.push(swingLowLblTxt.value);
    }
    if (i + SHAPE_OFFSET >= 0) {
      const time = bars[i + SHAPE_OFFSET].time;
      if (bullCond) {
        markers.push({ id: "shape0", time, position: "belowBar", shape: "xcross", color: bullColor, text: "Sweep", textColor: bullColor });
      }
      if (bearCond) {
        markers.push({ id: "shape1", time, position: "aboveBar", shape: "xcross", color: bearColor, text: "Sweep", textColor: bearColor });
      }
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const css = (c) => c === void 0 || c === null ? "transparent" : String(c);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines: line.all().map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: css(l.color),
      width: l.width ?? 1,
      ...l.style && l.style !== "solid" ? { style: l.style } : {}
    })),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      yloc: l.yloc,
      text: l.text ?? "",
      color: css(l.color),
      textColor: css(l.textcolor),
      style: l.style,
      size: l.size ?? "normal"
    })),
    alerts: alertStates(alertConditions, bars, [bullishSFP, bearishSFP])
  };
}
var SweepInstitutional = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  alertConditions,
  drawingKinds
};
export {
  SweepInstitutional,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
