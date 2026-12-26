import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/liquidity-levels-mtf-sonarlab.ts
import {
  ta,
  Series,
  color,
  timeframe,
  line,
  box,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  currentTF: true,
  htfBool: false,
  htfTF: "",
  leftBars: 15,
  rightBars: 5,
  removeMitigated: true,
  mitiOptions: "Show",
  candleType: "Close",
  displayStyle: "Lines",
  extentionOptions: "Current",
  displayLimit: 5,
  highLineStyle: "Solid",
  lowLineStyle: "Solid",
  lineWidth: 1,
  highLineColor: "#1f4ef5",
  lowLineColor: "#fd441c",
  highBoxBgColor: "rgba(31, 78, 245, 0.2)",
  highBoxBorderColor: "rgba(31, 78, 245, 0.2)",
  lowBoxBgColor: "rgba(253, 68, 28, 0.2)",
  lowBoxBorderColor: "rgba(253, 68, 28, 0.2)",
  highLineStyleHTF: "Solid",
  lowLineStyleHTF: "Solid",
  lineWidthHTF: 1,
  highLineColorHTF: "#4c9650",
  lowLineColorHTF: "#fd1c49",
  highBoxBgColorHTF: "rgba(76, 150, 80, 0.2)",
  highBoxBorderColorHTF: "rgba(76, 150, 80, 0.2)",
  lowBoxBgColorHTF: "rgba(253, 28, 73, 0.2)",
  lowBoxBorderColorHTF: "rgba(253, 28, 73, 0.2)",
  alertNewHigh: true,
  alertNewHighTxt: "Break out!",
  alertNewLow: true,
  alertNewLowTxt: "Break down!",
  alertNewHighHTF: true,
  alertNewHighHTFTxt: "Break out!",
  alertNewLowHTF: true,
  alertNewLowHTFTxt: "Break down!"
};
var TF_GROUP = "TimeFrame Settings";
var LEVELS_GROUP = "Liquidity Levels";
var REMOVE_GROUP = "Mitigation Settings";
var DISPLAY_GROUP = "Display Styles";
var STYLE_GROUP = "Line Styles and Colors";
var STYLE_GROUP_HTF = "Line Styles and Colors - Higher TimeFrame";
var STYLES = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  { id: "currentTF", type: "bool", title: "Liquidity Levels", defval: true, group: TF_GROUP },
  { id: "htfBool", type: "bool", title: "Higher Timeframe", defval: false, inline: "1", group: TF_GROUP },
  {
    id: "htfTF",
    type: "timeframe",
    title: "",
    defval: "",
    inline: "1",
    group: TF_GROUP,
    tooltip: "Display Liquidity Levels for a Higher Timeframe"
  },
  {
    id: "leftBars",
    type: "int",
    title: "Left Bars",
    defval: 15,
    group: LEVELS_GROUP,
    tooltip: "Set the lookback point for what determines a Liquidity Level"
  },
  {
    id: "rightBars",
    type: "int",
    title: "Right Bars",
    defval: 5,
    group: LEVELS_GROUP,
    tooltip: "Set the number of bars to confirm a Liquidity Level"
  },
  { id: "removeMitigated", type: "bool", title: "Mitigated", defval: true, inline: "1", group: REMOVE_GROUP },
  {
    id: "mitiOptions",
    type: "string",
    title: "\u2007\u2007\u2007\u2007",
    defval: "Show",
    options: ["Remove", "Show"],
    inline: "1",
    group: REMOVE_GROUP,
    tooltip: "Show: Liquidity Levels will stop printing when mitigated and remain on the chart.\nRemove: Liquidity Levels will be removed from the chart when mitigated."
  },
  {
    id: "candleType",
    type: "string",
    title: "Candle type",
    defval: "Close",
    options: ["Close", "Wick"],
    group: REMOVE_GROUP,
    tooltip: "Choose whether a candle close or a candles high/low is needed to determine a mitigated Liquidity Level"
  },
  {
    id: "displayStyle",
    type: "string",
    title: "Display Style",
    defval: "Lines",
    options: ["Lines", "Boxes"],
    group: DISPLAY_GROUP,
    tooltip: "Choose how Liquidity Levels are displayed on the chart"
  },
  {
    id: "extentionOptions",
    type: "string",
    title: "Extention Options",
    defval: "Current",
    options: ["Short", "Current", "Max"],
    group: DISPLAY_GROUP,
    tooltip: "Choose how Liquidity Levels are extended on the chart"
  },
  { id: "displayLimit", type: "int", title: "Display Limit", defval: 5, group: DISPLAY_GROUP },
  { id: "highLineStyle", type: "string", title: "High Line Style", defval: "Solid", options: STYLES, group: STYLE_GROUP },
  { id: "lowLineStyle", type: "string", title: "Low Line Style", defval: "Solid", options: STYLES, group: STYLE_GROUP },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 1, group: STYLE_GROUP },
  { id: "highLineColor", type: "color", title: "High Line\u2007\u2007\u2007", defval: "#1f4ef5", group: STYLE_GROUP, inline: "1" },
  { id: "lowLineColor", type: "color", title: "Low Line", defval: "#fd441c", group: STYLE_GROUP, inline: "1" },
  { id: "highBoxBgColor", type: "color", title: "High Box Bg\u2007", defval: "rgba(31, 78, 245, 0.2)", group: STYLE_GROUP, inline: "2" },
  { id: "highBoxBorderColor", type: "color", title: "Box Border", defval: "rgba(31, 78, 245, 0.2)", group: STYLE_GROUP, inline: "2" },
  { id: "lowBoxBgColor", type: "color", title: "Low Box Bg\u2007\u2007", defval: "rgba(253, 68, 28, 0.2)", group: STYLE_GROUP, inline: "3" },
  { id: "lowBoxBorderColor", type: "color", title: "Box Border", defval: "rgba(253, 68, 28, 0.2)", group: STYLE_GROUP, inline: "3" },
  { id: "highLineStyleHTF", type: "string", title: "High Line HTF", defval: "Solid", options: STYLES, group: STYLE_GROUP_HTF },
  { id: "lowLineStyleHTF", type: "string", title: "Low Line HTF", defval: "Solid", options: STYLES, group: STYLE_GROUP_HTF },
  { id: "lineWidthHTF", type: "int", title: "Line Width HTF", defval: 1, group: STYLE_GROUP_HTF },
  { id: "highLineColorHTF", type: "color", title: "High Line\u2007\u2007\u2007", defval: "#4c9650", group: STYLE_GROUP_HTF, inline: "1" },
  { id: "lowLineColorHTF", type: "color", title: "Low Line", defval: "#fd1c49", group: STYLE_GROUP_HTF, inline: "1" },
  { id: "highBoxBgColorHTF", type: "color", title: "High Box Bg\u2007", defval: "rgba(76, 150, 80, 0.2)", group: STYLE_GROUP_HTF, inline: "2" },
  { id: "highBoxBorderColorHTF", type: "color", title: "Box Border", defval: "rgba(76, 150, 80, 0.2)", group: STYLE_GROUP_HTF, inline: "2" },
  { id: "lowBoxBgColorHTF", type: "color", title: "Low Box Bg\u2007\u2007", defval: "rgba(253, 28, 73, 0.2)", group: STYLE_GROUP_HTF, inline: "3" },
  { id: "lowBoxBorderColorHTF", type: "color", title: "Box Border", defval: "rgba(253, 28, 73, 0.2)", group: STYLE_GROUP_HTF, inline: "3" },
  { id: "alertNewHigh", type: "bool", title: "New High", defval: true, inline: "1", group: "Alerts" },
  { id: "alertNewHighTxt", type: "string", title: "", defval: "Break out!", inline: "1", group: "Alerts" },
  { id: "alertNewLow", type: "bool", title: "New Low", defval: true, inline: "2", group: "Alerts" },
  { id: "alertNewLowTxt", type: "string", title: "", defval: "Break down!", inline: "2", group: "Alerts" },
  { id: "alertNewHighHTF", type: "bool", title: "New HTF High", defval: true, inline: "3", group: "Alerts" },
  { id: "alertNewHighHTFTxt", type: "string", title: "", defval: "Break out!", inline: "3", group: "Alerts" },
  { id: "alertNewLowHTF", type: "bool", title: "New HTF Low", defval: true, inline: "4", group: "Alerts" },
  { id: "alertNewLowHTFTxt", type: "string", title: "", defval: "Break down!", inline: "4", group: "Alerts" }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Levels - Sonarlab",
  shortTitle: "Liquidity Levels - Sonarlab",
  overlay: true
};
var MAX_COUNT = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
var dash = (name) => name === "Solid" ? "solid" : name === "Dashed" ? "dashed" : "dotted";
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Liquidity Levels: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const leftBars = Math.trunc(cfg.leftBars);
  const rightBars = Math.trunc(cfg.rightBars);
  const asLines = cfg.displayStyle === "Lines";
  const extentionMax = cfg.extentionOptions === "Max";
  const extentionCurrent = cfg.extentionOptions === "Current";
  const byClose = cfg.candleType === "Close";
  const show = cfg.mitiOptions === "Show";
  const limit = cfg.displayLimit / 2;
  const highStyle = dash(cfg.highLineStyle);
  const lowStyle = dash(cfg.lowLineStyle);
  resetDrawings({ line: MAX_COUNT, box: MAX_COUNT });
  const extend = extentionMax ? "right" : "none";
  const pivotHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), leftBars, rightBars));
  const pivotLow = A(ta.pivotlow(new Series(bars, (b) => b.low), leftBars, rightBars));
  let sec = [];
  let pivotHighHTF = [];
  let pivotLowHTF = [];
  let dis = 0;
  if (cfg.htfBool) {
    const { htf, latest } = timeframeBars(bars, cfg.htfTF, chart);
    sec = latest.map((k) => k >= 0 ? htf[k] : null);
    const chartTf = chartTimeframe(bars, chart);
    const multi = cfg.htfTF.trim() === "" || chartTf === "" ? 1 : timeframe.in_seconds(cfg.htfTF) / timeframe.in_seconds(chartTf);
    dis = Math.trunc(rightBars + multi);
    const left = Math.trunc(leftBars * multi);
    pivotHighHTF = A(ta.pivothigh(Series.fromArray(bars, sec.map((b) => b ? b.high : NaN)), left, dis));
    pivotLowHTF = A(ta.pivotlow(Series.fromArray(bars, sec.map((b) => b ? b.low : NaN)), left, dis));
  }
  const T = (i) => i >= 0 ? bars[i].time : NaN;
  const makeSide = (isHigh) => ({ isHigh, lineArray: [], boxArray: [] });
  const high = makeSide(true);
  const low = makeSide(false);
  const highHTF = makeSide(true);
  const lowHTF = makeSide(false);
  const removeMitigatedLines = (i, arr, isHigh) => {
    let m = false;
    if (arr.length > 0 && cfg.removeMitigated) {
      const b = bars[i];
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const hh = byClose ? prevClose : b.high;
      const ll = byClose ? prevClose : b.low;
      for (let k = arr.length - 1; k >= 0; k--) {
        const l = arr[k];
        const level = line.get_y1(l);
        if (isHigh ? gt(hh, level) : lt(ll, level)) {
          arr.splice(k, 1);
          if (show) {
            line.new(line.get_x1(l), level, b.time, level, "bar_time", "none", String(color.new(isHigh ? cfg.highLineColor : cfg.lowLineColor, 70)));
          }
          line.delete(l);
          m = true;
        }
      }
    }
    if (arr.length > limit)
      line.delete(arr.shift());
    return m;
  };
  const removeMitigatedBoxes = (i, arr, isHigh) => {
    let m = false;
    if (arr.length > 0 && cfg.removeMitigated) {
      const b = bars[i];
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const hh = byClose ? prevClose : b.high;
      const ll = byClose ? prevClose : b.low;
      for (let k = arr.length - 1; k >= 0; k--) {
        const l = arr[k];
        const level = box.get_top(l);
        if (isHigh ? gt(hh, level) : lt(ll, level)) {
          arr.splice(k, 1);
          if (show) {
            box.new(
              box.get_left(l),
              level,
              b.time,
              box.get_bottom(l),
              String(color.new(isHigh ? cfg.highBoxBorderColor : cfg.lowBoxBorderColor, 90)),
              1,
              isHigh ? highStyle : lowStyle,
              "none",
              "bar_time",
              String(color.new(isHigh ? cfg.highBoxBgColor : cfg.lowBoxBgColor, 90))
            );
          }
          box.delete(l);
          m = true;
        }
      }
    }
    if (arr.length > limit)
      box.delete(arr.shift());
    return m;
  };
  const extendLines = (i, arr) => {
    if (arr.length === 0)
      return;
    const timeExt = T(i) + (T(i - 1) - T(i - 2)) * 20;
    for (const o of arr)
      line.set_x2(o, timeExt);
  };
  const extendBoxes = (i, arr) => {
    if (arr.length === 0)
      return;
    const timeExt = T(i) + (T(i - 1) - T(i - 2)) * 20;
    for (const o of arr)
      box.set_right(o, timeExt);
  };
  const flags = [[], [], [], []];
  const alertCalls = [];
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      if (cfg.currentTF && i >= rightBars + 1) {
        const p = bars[i - rightBars - 1];
        if (truthy(i > 0 ? pivotHigh[i - 1] : NaN)) {
          if (asLines) {
            high.lineArray.push(line.new(p.time, p.high, T(i - 1), p.high, "bar_time", extend, cfg.highLineColor, highStyle, cfg.lineWidth));
          } else {
            high.boxArray.push(box.new(
              p.time,
              p.high,
              T(i - 1),
              Math.max(p.open, p.close),
              cfg.highBoxBorderColor,
              cfg.lineWidth,
              highStyle,
              extend,
              "bar_time",
              cfg.highBoxBgColor
            ));
          }
        }
        if (truthy(i > 0 ? pivotLow[i - 1] : NaN)) {
          if (asLines) {
            low.lineArray.push(line.new(p.time, p.low, T(i - 1), p.low, "bar_time", extend, cfg.lowLineColor, lowStyle, cfg.lineWidth));
          } else {
            low.boxArray.push(box.new(
              p.time,
              p.low,
              T(i - 1),
              Math.min(p.open, p.close),
              cfg.lowBoxBorderColor,
              cfg.lineWidth,
              lowStyle,
              extend,
              "bar_time",
              cfg.lowBoxBgColor
            ));
          }
        }
      }
      const highLineAlert = removeMitigatedLines(i, high.lineArray, true);
      const lowLineAlert = removeMitigatedLines(i, low.lineArray, false);
      const highBoxAlert = removeMitigatedBoxes(i, high.boxArray, true);
      const lowBoxAlert = removeMitigatedBoxes(i, low.boxArray, false);
      if (extentionCurrent) {
        extendLines(i, high.lineArray);
        extendLines(i, low.lineArray);
        extendBoxes(i, high.boxArray);
        extendBoxes(i, low.boxArray);
      }
      const newHigh = highLineAlert || highBoxAlert;
      const newLow = lowLineAlert || lowBoxAlert;
      flags[0].push(newHigh);
      flags[1].push(newLow);
      if (newHigh && cfg.alertNewHigh)
        alertCalls.push({ time: bars[i].time, message: cfg.alertNewHighTxt, freq: "once_per_bar" });
      if (newLow && cfg.alertNewLow)
        alertCalls.push({ time: bars[i].time, message: cfg.alertNewLowTxt, freq: "once_per_bar" });
      if (cfg.htfBool) {
        const p = i >= dis ? sec[i - dis] : null;
        const prev = i >= 1 ? sec[i - 1] : null;
        const time1 = p ? p.time : NaN;
        const time2 = prev ? prev.time : NaN;
        if (truthy(pivotHighHTF[i])) {
          const level = p ? p.high : NaN;
          if (asLines) {
            highHTF.lineArray.push(line.new(
              time1,
              level,
              time2,
              level,
              "bar_time",
              extend,
              cfg.highLineColorHTF,
              dash(cfg.highLineStyleHTF),
              cfg.lineWidthHTF
            ));
          } else {
            highHTF.boxArray.push(box.new(
              time1,
              level,
              time2,
              p ? Math.max(p.open, p.close) : NaN,
              cfg.highBoxBorderColorHTF,
              cfg.lineWidthHTF,
              dash(cfg.highLineStyleHTF),
              extend,
              "bar_time",
              cfg.highBoxBgColorHTF
            ));
          }
        }
        if (truthy(pivotLowHTF[i])) {
          const level = p ? p.low : NaN;
          if (asLines) {
            lowHTF.lineArray.push(line.new(
              time1,
              level,
              time2,
              level,
              "bar_time",
              extend,
              cfg.lowLineColorHTF,
              dash(cfg.lowLineStyleHTF),
              cfg.lineWidthHTF
            ));
          } else {
            lowHTF.boxArray.push(box.new(
              time1,
              level,
              time2,
              p ? Math.min(p.open, p.close) : NaN,
              cfg.lowBoxBorderColorHTF,
              cfg.lineWidthHTF,
              dash(cfg.lowLineStyleHTF),
              extend,
              "bar_time",
              cfg.lowBoxBgColorHTF
            ));
          }
        }
      }
      const highLineAlertHTF = removeMitigatedLines(i, highHTF.lineArray, true);
      const lowLineAlertHTF = removeMitigatedLines(i, lowHTF.lineArray, false);
      const highBoxAlertHTF = removeMitigatedBoxes(i, highHTF.boxArray, true);
      const lowBoxAlertHTF = removeMitigatedBoxes(i, lowHTF.boxArray, false);
      if (extentionCurrent) {
        extendLines(i, highHTF.lineArray);
        extendLines(i, lowHTF.lineArray);
        extendBoxes(i, highHTF.boxArray);
        extendBoxes(i, lowHTF.boxArray);
      }
      const newHighHTF = highLineAlertHTF || highBoxAlertHTF;
      const newLowHTF = lowLineAlertHTF || lowBoxAlertHTF;
      flags[2].push(newHighHTF);
      flags[3].push(newLowHTF);
      if (newHighHTF && cfg.alertNewHighHTF)
        alertCalls.push({ time: bars[i].time, message: cfg.alertNewHighHTFTxt, freq: "once_per_bar" });
      if (newLowHTF && cfg.alertNewLowHTF)
        alertCalls.push({ time: bars[i].time, message: cfg.alertNewLowHTFTxt, freq: "once_per_bar" });
    }
  } finally {
    setDrawingBar(null);
  }
  const drawn = (v) => !v.some((x) => isNaN(x));
  const lines = line.all().filter((l) => drawn([l.x1, l.y1, l.x2, l.y2])).map((l) => ({
    time1: l.x1,
    price1: l.y1,
    time2: l.x2,
    price2: l.y2,
    color: String(l.color),
    width: l.width,
    ...l.style !== "solid" ? { style: l.style } : {},
    ...l.extend === "right" ? { extend: "right" } : {}
  }));
  const boxes = box.all().filter((b) => drawn([b.left, b.top, b.right, b.bottom])).map((b) => ({
    time1: b.left,
    price1: b.top,
    time2: b.right,
    price2: b.bottom,
    bgColor: String(b.bgcolor),
    borderColor: String(b.border_color),
    borderWidth: b.border_width,
    ...b.border_style !== "solid" ? { borderStyle: b.border_style } : {},
    ...b.extend === "right" ? { extend: "right" } : {}
  }));
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    boxes,
    alerts: alertStates(alertConditions, bars, flags),
    alertCalls
  };
}
var alertConditions = [
  { id: "alert0", title: "New High", message: "Price is breaking out!" },
  { id: "alert1", title: "New Low", message: "Price is breaking down!" },
  { id: "alert2", title: "New HTF High", message: "Price is breaking out!" },
  { id: "alert3", title: "New HTF Low", message: "Price is breaking down!" }
];
var LiquidityLevelsMtfSonarlab = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  LiquidityLevelsMtfSonarlab,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
