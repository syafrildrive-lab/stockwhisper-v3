import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/smc-structures-and-fvg.ts
import { str, color, callsite } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  isFvgToShow: true,
  bullishFvgColor: "rgba(76, 175, 80, 0.5)",
  bearishFvgColor: "rgba(255, 82, 82, 0.5)",
  mitigatedFvgColor: "rgba(120, 123, 134, 0.5)",
  fvgHistoryNbr: 5,
  isMitigatedFvgToReduce: false,
  isStructBodyCandleBreak: true,
  isCurrentStructToShow: true,
  bullishBosColor: "#B2B5BE",
  bearishBosColor: "#B2B5BE",
  bosLineStyleOption: "\u2500",
  bosLineWidth: 1,
  bullishChochColor: "#FFEB3B",
  bearishChochColor: "#FFEB3B",
  chochLineStyleOption: "\u2500",
  chochLineWidth: 1,
  currentStructColor: "#2962FF",
  currentStructLineStyleOption: "\u2500",
  currentStructLineWidth: 1,
  structHistoryNbr: 10,
  isFibo1ToShow: true,
  fibo1Value: 0.786,
  fibo1Color: "#64B5F6",
  fibo1StyleOption: "\u2500",
  fibo1LineWidth: 1,
  isFibo2ToShow: true,
  fibo2Value: 0.705,
  fibo2Color: "#F23645",
  fibo2StyleOption: "\u2500",
  fibo2LineWidth: 1,
  isFibo3ToShow: true,
  fibo3Value: 0.618,
  fibo3Color: "#089981",
  fibo3StyleOption: "\u2500",
  fibo3LineWidth: 1,
  isFibo4ToShow: true,
  fibo4Value: 0.5,
  fibo4Color: "#4CAF50",
  fibo4StyleOption: "\u2500",
  fibo4LineWidth: 1,
  isFibo5ToShow: true,
  fibo5Value: 0.382,
  fibo5Color: "#81C784",
  fibo5StyleOption: "\u2500",
  fibo5LineWidth: 1
};
var LINE_OPTIONS = ["\u2500", "\u2508", "\u254C"];
var FVG_GROUP = "Fear Value Gap";
var STRUCT_GROUP = "Structures";
var FIBO_GROUP = "Structure Fibonacci";
var fiboInputs = (k) => [
  { id: `isFibo${k}ToShow`, type: "bool", title: "", defval: defaultInputs[`isFibo${k}ToShow`], group: FIBO_GROUP, inline: `Fibo${k}` },
  { id: `fibo${k}Value`, type: "float", title: "", defval: defaultInputs[`fibo${k}Value`], group: FIBO_GROUP, inline: `Fibo${k}` },
  { id: `fibo${k}Color`, type: "color", title: "", defval: defaultInputs[`fibo${k}Color`], group: FIBO_GROUP, inline: `Fibo${k}` },
  {
    id: `fibo${k}StyleOption`,
    type: "string",
    title: "",
    defval: defaultInputs[`fibo${k}StyleOption`],
    options: LINE_OPTIONS,
    group: FIBO_GROUP,
    inline: `Fibo${k}`
  },
  {
    id: `fibo${k}LineWidth`,
    type: "int",
    title: "",
    defval: defaultInputs[`fibo${k}LineWidth`],
    min: 1,
    max: 5,
    group: FIBO_GROUP,
    inline: `Fibo${k}`
  }
];
var inputConfig = [
  { id: "isFvgToShow", type: "bool", title: "Display FVG", defval: true, group: FVG_GROUP },
  { id: "bullishFvgColor", type: "color", title: "Bullish FVG Color", defval: "rgba(76, 175, 80, 0.5)", group: FVG_GROUP },
  { id: "bearishFvgColor", type: "color", title: "Bearish FVG Color", defval: "rgba(255, 82, 82, 0.5)", group: FVG_GROUP },
  { id: "mitigatedFvgColor", type: "color", title: "Mitigated FVG Color", defval: "rgba(120, 123, 134, 0.5)", group: FVG_GROUP },
  { id: "fvgHistoryNbr", type: "int", title: "Number of FVG to show", defval: 5, min: 1, max: 50 },
  { id: "isMitigatedFvgToReduce", type: "bool", title: "Reduce mitigated FVG", defval: false, group: FVG_GROUP },
  { id: "isStructBodyCandleBreak", type: "bool", title: "Break with candle's body", defval: true, group: STRUCT_GROUP },
  { id: "isCurrentStructToShow", type: "bool", title: "Display current structure", defval: true, group: STRUCT_GROUP },
  { id: "bullishBosColor", type: "color", title: "Bullish BOS Color", defval: "#B2B5BE", group: STRUCT_GROUP },
  { id: "bearishBosColor", type: "color", title: "Bearish BOS Color", defval: "#B2B5BE", group: STRUCT_GROUP },
  { id: "bosLineStyleOption", type: "string", title: "BOS Style", defval: "\u2500", options: LINE_OPTIONS, group: STRUCT_GROUP },
  { id: "bosLineWidth", type: "int", title: "BOS Width", defval: 1, min: 1, max: 5, group: STRUCT_GROUP },
  { id: "bullishChochColor", type: "color", title: "Bullish CHoCH Color", defval: "#FFEB3B", group: STRUCT_GROUP },
  { id: "bearishChochColor", type: "color", title: "Bearish CHoCH Color", defval: "#FFEB3B", group: STRUCT_GROUP },
  { id: "chochLineStyleOption", type: "string", title: "CHoCH Style", defval: "\u2500", options: LINE_OPTIONS, group: STRUCT_GROUP },
  { id: "chochLineWidth", type: "int", title: "MSB Width", defval: 1, min: 1, max: 5, group: STRUCT_GROUP },
  { id: "currentStructColor", type: "color", title: "Current structure Color", defval: "#2962FF", group: STRUCT_GROUP },
  {
    id: "currentStructLineStyleOption",
    type: "string",
    title: "Current structure Style",
    defval: "\u2500",
    options: LINE_OPTIONS,
    group: STRUCT_GROUP
  },
  { id: "currentStructLineWidth", type: "int", title: "Current structure Width", defval: 1, min: 1, max: 5, group: STRUCT_GROUP },
  { id: "structHistoryNbr", type: "int", title: "Number of break to show", defval: 10, min: 1, max: 50 },
  ...fiboInputs(1),
  ...fiboInputs(2),
  ...fiboInputs(3),
  ...fiboInputs(4),
  ...fiboInputs(5)
];
var plotConfig = [{ id: "plot0", title: "Plot", color: "#2962FF", lineWidth: 1 }];
var metadata = {
  title: "SMC Structures and FVG",
  shortTitle: "SMC Structures and FVG",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var LOOKBACK = 10;
var lineStyle = (option) => option === "\u2508" ? "dotted" : option === "\u254C" ? "dashed" : "solid";
var MAX_OBJECTS = 50;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fvgHistoryNbr = Math.trunc(cfg.fvgHistoryNbr);
  const structHistoryNbr = Math.trunc(cfg.structHistoryNbr);
  const body = cfg.isStructBodyCandleBreak;
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const breakHigh = (i) => i >= 0 ? body ? bars[i].close : bars[i].high : NaN;
  const breakLow = (i) => i >= 0 ? body ? bars[i].close : bars[i].low : NaN;
  const extremeBars = (source, site) => {
    const fixed = site();
    const growing = site();
    return source.map((v, i) => i > LOOKBACK ? fixed(i, v, LOOKBACK) : growing(i, v, i + 1));
  };
  const maxBarArr = extremeBars(bars.map((b) => b.high), callsite.highestbars);
  const minBarArr = extremeBars(bars.map((b) => b.low), callsite.lowestbars);
  const held = /* @__PURE__ */ new Set();
  const registry = () => {
    const list = [];
    const add = (o) => {
      list.push(o);
      if (list.length > MAX_OBJECTS + 5) {
        for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
          if (held.has(list[k]))
            k++;
          else
            list.splice(k, 1)[0].deleted = true;
        }
      }
      return o;
    };
    const addHeld = (o) => {
      add(o);
      held.add(o);
      return o;
    };
    const remove = (o) => {
      if (!o)
        return;
      held.delete(o);
      if (o.deleted)
        return;
      o.deleted = true;
      list.splice(list.indexOf(o), 1);
    };
    return { list, add, addHeld, remove };
  };
  const lines = registry();
  const labels = registry();
  const fvgs = [];
  const newFvg = (i, bullish, top, bottom) => {
    const left = i - 2;
    const right = i - 1;
    fvgs.push({
      bullish,
      left,
      right,
      top,
      bottom,
      mitigated: false,
      bg: bullish ? cfg.bullishFvgColor : cfg.bearishFvgColor,
      border: String(color.new(bullish ? "#4CAF50" : "#FF5252", 100)),
      label: labels.add({
        x: Math.ceil((left + right) / 2),
        y: top - (top - bottom) / 2,
        text: "FVG",
        textColor: "#FFFFFF",
        deleted: false
      })
    });
    if (fvgs.length > fvgHistoryNbr + 1)
      labels.remove(fvgs.shift().label);
  };
  const structLines = [];
  const structLabels = [];
  let structureHigh = 0;
  let structureLow = 0;
  let structureHighStartIndex = 0;
  let structureLowStartIndex = 0;
  let structureDirection = 0;
  let idxHigh = 0;
  let idxLow = 0;
  const addBreak = (i, start, level, isBos, bullish) => {
    if (structLines.length >= structHistoryNbr) {
      lines.remove(structLines.shift());
      labels.remove(structLabels.shift());
    }
    const css = isBos ? bullish ? cfg.bullishBosColor : cfg.bearishBosColor : bullish ? cfg.bullishChochColor : cfg.bearishChochColor;
    structLines.push(lines.add({
      x1: start,
      x2: i,
      y: level,
      color: css,
      style: lineStyle(isBos ? cfg.bosLineStyleOption : cfg.chochLineStyleOption),
      width: isBos ? cfg.bosLineWidth : cfg.chochLineWidth,
      deleted: false
    }));
    structLabels.push(labels.add({ x: (i + start) / 2, y: level, text: isBos ? "BOS" : "CHoCH", textColor: css, deleted: false }));
  };
  const structStyle = lineStyle(cfg.currentStructLineStyleOption);
  let structureHighLine = null;
  let structureLowLine = null;
  const fibos = [
    { show: cfg.isFibo1ToShow, value: cfg.fibo1Value, css: cfg.fibo1Color, style: lineStyle(cfg.fibo1StyleOption), width: cfg.fibo1LineWidth },
    { show: cfg.isFibo2ToShow, value: cfg.fibo2Value, css: cfg.fibo2Color, style: lineStyle(cfg.fibo2StyleOption), width: cfg.fibo2LineWidth },
    { show: cfg.isFibo3ToShow, value: cfg.fibo3Value, css: cfg.fibo3Color, style: lineStyle(cfg.fibo3StyleOption), width: cfg.fibo3LineWidth },
    { show: cfg.isFibo4ToShow, value: cfg.fibo4Value, css: cfg.fibo4Color, style: lineStyle(cfg.fibo4StyleOption), width: cfg.fibo4LineWidth },
    { show: cfg.isFibo5ToShow, value: cfg.fibo5Value, css: cfg.fibo5Color, style: lineStyle(cfg.fibo5StyleOption), width: cfg.fibo5LineWidth }
  ].map((f) => ({ ...f, line: null, label: null }));
  let isBOSAlert = false;
  let isCHOCHAlert = false;
  const bosFlags = [];
  const chochFlags = [];
  const alertCalls = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (cfg.isFvgToShow) {
      if (lt(H(i - 3), L(i - 1)))
        newFvg(i, true, L(i - 1), H(i - 3));
      if (gt(L(i - 3), H(i - 1)))
        newFvg(i, false, L(i - 3), H(i - 1));
    }
    for (let index = 0; index < fvgs.length; index++) {
      const f = fvgs[index];
      if (f.bullish ? le(b.low, f.bottom) : ge(b.high, f.top)) {
        labels.remove(f.label);
        fvgs.splice(index, 1);
        continue;
      }
      if (f.bullish ? lt(b.low, f.top) : gt(b.high, f.bottom)) {
        f.bg = cfg.mitigatedFvgColor;
        if (!f.mitigated) {
          alertCalls.push({ time: b.time, message: "FVG has been mitigated", freq: "once_per_bar" });
          f.mitigated = true;
        }
        if (cfg.isMitigatedFvgToReduce) {
          if (f.bullish)
            f.top = b.low;
          else
            f.bottom = b.high;
        }
      }
      f.right = i;
      if (!f.label.deleted) {
        f.label.x = (f.left + f.right) / 2;
        f.label.y = f.top - (f.top - f.bottom) / 2;
      }
    }
    if (i === 0) {
      structureHighStartIndex = 0;
      structureLowStartIndex = 0;
      structureHigh = b.high;
      structureLow = b.low;
    }
    const maxBar = maxBarArr[i];
    for (let k = 0; k < LOOKBACK; k++) {
      if (gt(H(i - k - 1), H(i - k - 2)) && le(H(i - k), H(i - k - 1)) && -(k + 1) >= maxBar)
        idxHigh = -(k + 1);
    }
    idxHigh = idxHigh === 0 ? maxBar : idxHigh;
    const structureMaxBar = i + idxHigh;
    const minBar = minBarArr[i];
    for (let k = 0; k < LOOKBACK; k++) {
      if (lt(L(i - k - 1), L(i - k - 2)) && ge(L(i - k), L(i - k - 1)) && -(k + 1) >= minBar)
        idxLow = -(k + 1);
    }
    idxLow = idxLow === 0 ? minBar : idxLow;
    const structureMinBar = i + idxLow;
    const oldLow = i >= 3 && i - 3 > structureLowStartIndex;
    const oldHigh = i >= 3 && i - 3 > structureHighStartIndex;
    const lowBroken = lt(breakLow(i), structureLow) && ge(breakLow(i - 1), structureLow) && ge(breakLow(i - 2), structureLow) && ge(breakLow(i - 3), structureLow) && oldLow || structureDirection === 2 && lt(breakLow(i), structureLow);
    const highBroken = gt(breakHigh(i), structureHigh) && le(breakHigh(i - 1), structureHigh) && le(breakHigh(i - 2), structureHigh) && le(breakHigh(i - 3), structureHigh) && oldHigh || structureDirection === 1 && gt(breakHigh(i), structureHigh);
    if (lowBroken) {
      if (structureDirection === 1)
        isBOSAlert = true;
      else
        isCHOCHAlert = true;
      addBreak(i, structureLowStartIndex, structureLow, structureDirection === 1, false);
      structureDirection = 1;
      structureHighStartIndex = structureMaxBar;
      structureLowStartIndex = i;
      structureHigh = H(structureHighStartIndex);
      structureLow = b.low;
    } else if (highBroken) {
      if (structureDirection === 2)
        isBOSAlert = true;
      else
        isCHOCHAlert = true;
      addBreak(i, structureHighStartIndex, structureHigh, structureDirection === 2, true);
      structureDirection = 2;
      structureHighStartIndex = i;
      structureLowStartIndex = structureMinBar;
      structureHigh = b.high;
      structureLow = L(structureLowStartIndex);
    } else {
      isBOSAlert = false;
      isCHOCHAlert = false;
      if (gt(b.high, structureHigh) && (structureDirection === 0 || structureDirection === 2)) {
        if (!body || !oldHigh) {
          structureHigh = b.high;
          structureHighStartIndex = i;
        }
      } else if (lt(b.low, structureLow) && (structureDirection === 0 || structureDirection === 1)) {
        if (!body || !oldLow) {
          structureLow = b.low;
          structureLowStartIndex = i;
        }
      }
    }
    bosFlags.push(isBOSAlert);
    chochFlags.push(isCHOCHAlert);
    if (cfg.isCurrentStructToShow) {
      const structureRange = Math.abs(structureHigh - structureLow);
      lines.remove(structureHighLine);
      lines.remove(structureLowLine);
      structureHighLine = lines.addHeld({
        x1: structureHighStartIndex,
        x2: i,
        y: structureHigh,
        color: cfg.currentStructColor,
        style: structStyle,
        width: cfg.currentStructLineWidth,
        deleted: false
      });
      structureLowLine = lines.addHeld({
        x1: structureLowStartIndex,
        x2: i,
        y: structureLow,
        color: cfg.currentStructColor,
        style: structStyle,
        width: cfg.currentStructLineWidth,
        deleted: false
      });
      for (const f of fibos) {
        if (!f.show)
          continue;
        lines.remove(f.line);
        labels.remove(f.label);
        const price = structureDirection === 1 ? structureHigh - (structureRange - structureRange * f.value) : structureLow + (structureRange - structureRange * f.value);
        const start = structureDirection === 1 ? structureHighStartIndex : structureLowStartIndex;
        f.line = lines.addHeld({ x1: start, x2: i, y: price, color: f.css, style: f.style, width: f.width, deleted: false });
        f.label = labels.addHeld({
          x: i + 20,
          y: price,
          text: `${str.tostring(f.value)}(${str.tostring(price)})`,
          textColor: f.css,
          deleted: false
        });
      }
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: bars.map((b) => ({ time: b.time, value: NaN })) },
    lines: lines.list.filter((l) => !isNaN(l.y)).map((l) => ({
      time1: T(l.x1),
      price1: l.y,
      time2: T(l.x2),
      price2: l.y,
      color: l.color,
      ...l.style !== "solid" ? { style: l.style } : {},
      ...l.width !== 1 ? { width: l.width } : {}
    })),
    boxes: fvgs.map((f) => ({
      time1: T(f.left),
      price1: f.top,
      time2: T(f.right),
      price2: f.bottom,
      bgColor: f.bg,
      borderColor: f.border
    })),
    // a label x between two bars is drawn on the bar before
    labels: labels.list.map((l) => ({
      time: T(Math.trunc(l.x)),
      price: l.y,
      text: l.text,
      textColor: l.textColor,
      style: "none"
    })),
    // alertcondition(isBOSAlert, "BOS") / alertcondition(isCHOCHAlert, "CHOCH")
    alerts: alertStates(alertConditions, bars, [bosFlags, chochFlags]),
    alertCalls
  };
}
var alertConditions = [
  { id: "alert0", title: "BOS", message: "BOS" },
  { id: "alert1", title: "CHOCH", message: "CHOCH" }
];
var SmcStructuresAndFvg = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  SmcStructuresAndFvg,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
