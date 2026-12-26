import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/standard/multi-time-period-charts.ts
import {
  box,
  timeframe as scriptTimeframe,
  heikinAshi,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  autoTF: true,
  tf: "1M",
  calcType: "High/Low Range",
  useHa: false,
  useDaily: false,
  upBorderColor: "#009688",
  upBodyColor: "rgba(0, 150, 136, 0.3)",
  dnBorderColor: "#F44336",
  dnBodyColor: "rgba(244, 67, 54, 0.3)"
};
var TT_AT = "If selected, the indicator automatically chooses the timeframe of the displayed bars. The chosen higher timeframe is:\n\n \u2022 '2 hours' if the chart timeframe is a seconds-based timeframe.\n \u2022 '1 day' if the chart timeframe is lower than one day and not a seconds-based timeframe.\n \u2022 '1 week' if the chart timeframe is higher than one day and lower than one week.\n \u2022 '1 month' if the chart timeframe is higher than one week and lower than one month.\n \u2022 '3 months' if the chart timeframe is higher than one month and lower than three months.\n \u2022 '12 months' if the chart timeframe is higher than three months. \n\nIf not selected, it uses the timeframe specified in the 'Timeframe' input.";
var TT_UC = "When this option is unchecked, MTPC will use intraday data while calculating on intraday charts. If Extended Hours are displayed on the chart, they will be taken into account during the calculation. If intraday OHLC values are different from daily-based values (normal for stocks), the MTPC will also differ.";
var GRP01 = "Border and fill colors";
var inputConfig = [
  { id: "autoTF", type: "bool", title: "Auto-timeframe", defval: true, tooltip: TT_AT, display: "none" },
  { id: "tf", type: "timeframe", title: "Timeframe", defval: "1M", active: { not: "autoTF" } },
  { id: "calcType", type: "string", title: "Calculation", defval: "High/Low Range", options: ["High/Low Range", "Open/Close Range", "OHLC", "True Range"] },
  { id: "useHa", type: "bool", title: "Display Heikin Ashi values", defval: false, display: "none" },
  { id: "useDaily", type: "bool", title: "Use daily-based values", defval: false, tooltip: TT_UC, display: "none" },
  { id: "upBorderColor", type: "color", title: "Up bars\u2007\u2007", defval: "#009688", inline: "10", group: GRP01 },
  { id: "upBodyColor", type: "color", title: "", defval: "rgba(0, 150, 136, 0.3)", inline: "10", group: GRP01 },
  { id: "dnBorderColor", type: "color", title: "Down bars", defval: "#F44336", inline: "11", group: GRP01 },
  { id: "dnBodyColor", type: "color", title: "", defval: "rgba(244, 67, 54, 0.3)", inline: "11", group: GRP01 }
];
var plotConfig = [];
var metadata = {
  title: "Multi-Time Period Charts",
  shortTitle: "MTPC",
  overlay: true
};
var MAX_BOXES = 500;
var NA_OHLC = { o: NaN, h: NaN, l: NaN, c: NaN, prevC: NaN };
var lt = (a, b) => b - a > 1e-10;
function selectAutoTimeframe(chartTf) {
  const info = scriptTimeframe.info(chartTf);
  const secondsInTF = scriptTimeframe.in_seconds(chartTf);
  if (info.isseconds)
    return "120";
  if (secondsInTF < 86400)
    return "1440";
  if (secondsInTF < 604800)
    return "1W";
  if (secondsInTF < 2628003)
    return "1M";
  if (secondsInTF < 7884009)
    return "3M";
  return "12M";
}
function chartOHLC(bars, change, useHA) {
  let htfOpen = NaN;
  let htfHigh = NaN;
  let htfLow = NaN;
  let prevClose = NaN;
  let haClose = NaN;
  let haOpen = NaN;
  let prevHaC = NaN;
  let prevHaO = NaN;
  return bars.map((b, i) => {
    if (change[i]) {
      htfOpen = b.open;
      htfHigh = b.high;
      htfLow = b.low;
      prevClose = i > 0 ? bars[i - 1].close : NaN;
      prevHaO = haOpen;
      prevHaC = haClose;
    }
    htfHigh = Math.max(b.high, htfHigh);
    htfLow = Math.min(b.low, htfLow);
    if (useHA) {
      const haC = (htfOpen + htfHigh + htfLow + b.close) / 4;
      const haO = Number.isNaN(prevHaO) || Number.isNaN(prevHaC) ? (htfOpen + b.close) / 2 : (prevHaO + prevHaC) / 2;
      const haH = Math.max(htfHigh, haO, haC);
      const haL = Math.min(htfLow, haO, haC);
      haOpen = haO;
      haClose = haC;
      return { o: haO, h: haH, l: haL, c: haC, prevC: prevHaC };
    }
    return { o: htfOpen, h: htfHigh, l: htfLow, c: b.close, prevC: prevClose };
  });
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  if (n === 0)
    return result;
  const unit = bars[0].time >= 1e12 ? "ms" : "s";
  const chartTf = chartTimeframe(bars, chart);
  let tf;
  if (cfg.autoTF) {
    tf = chartTf === "" ? "1440" : selectAutoTimeframe(chartTf);
  } else {
    tf = chart?.sessionType === "extended" && cfg.tf === "1D" ? "1440" : cfg.tf;
  }
  const isNewPeriod = periodChanges(bars, tf, chart);
  let bar0;
  let bar1;
  if (!cfg.useDaily) {
    bar0 = chartOHLC(bars, isNewPeriod, cfg.useHa);
    bar1 = bar0.map((_, i) => i > 0 ? bar0[i - 1] : null);
  } else {
    let htf;
    let group;
    const tfSeconds = scriptTimeframe.in_seconds(tf.trim() === "" ? chartTf : tf);
    const chartSeconds = chartTf === "" ? tfSeconds : scriptTimeframe.in_seconds(chartTf);
    if (tfSeconds === chartSeconds) {
      htf = bars;
      group = bars.map((_, i) => i);
    } else if (tfSeconds < chartSeconds) {
      throw new Error(`Multi-Time Period Charts: "Use daily-based values" with the timeframe "${tf}", below the chart timeframe, needs lower-timeframe bars, which the chart bars do not have.`);
    } else {
      const s = higherTimeframeBars(bars, tf, chart);
      htf = s.htf;
      group = s.group;
    }
    if (cfg.useHa)
      htf = heikinAshi(htf);
    const makeOHLC = (g) => g < 0 ? NA_OHLC : {
      o: htf[g].open,
      h: htf[g].high,
      l: htf[g].low,
      c: htf[g].close,
      prevC: g > 0 ? htf[g - 1].close : NaN
    };
    bar0 = group.map((g) => makeOHLC(g));
    bar1 = group.map((g) => makeOHLC(g - 1));
  }
  const isOhlc = cfg.calcType === "OHLC";
  const setBox = (bx, cond, left, right, top, bottom, diff) => {
    const bodyColor = lt(diff, 0) ? cfg.dnBodyColor : cfg.upBodyColor;
    const borderColor = lt(diff, 0) ? cfg.dnBorderColor : cfg.upBorderColor;
    if (cond) {
      box.set_bgcolor(bx, "transparent");
      box.set_border_color(bx, "transparent");
    } else {
      box.set_left(bx, left);
      box.set_right(bx, right);
      box.set_top(bx, top);
      box.set_bottom(bx, bottom);
      box.set_bgcolor(bx, bodyColor);
      box.set_border_color(bx, borderColor);
    }
  };
  resetDrawings({ box: MAX_BOXES });
  const rtBox = varDrawing();
  const rtBody = varDrawing();
  let prevBarIndex = 0;
  const last = n - 1;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === last);
    const isLast = i === last;
    const drawCurrent = isLast && !isNewPeriod[i];
    const bar = (drawCurrent ? bar0[i] : bar1[i]) ?? NA_OHLC;
    const diff = bar.c - bar.o;
    const left = prevBarIndex;
    const right = drawCurrent ? i : i - 1;
    let top;
    let bottom;
    if (cfg.calcType === "Open/Close Range") {
      top = bar.c;
      bottom = bar.o;
    } else if (cfg.calcType === "True Range") {
      top = Math.max(bar.h, bar.prevC);
      bottom = Math.min(bar.l, bar.prevC);
    } else {
      top = bar.h;
      bottom = bar.l;
    }
    if (isNewPeriod[i]) {
      prevBarIndex = i;
      const htBar = box.new(NaN, NaN, NaN, NaN);
      setBox(htBar, false, left, right, top, bottom, diff);
      if (isOhlc) {
        const htBody = box.new(NaN, NaN, NaN, NaN);
        setBox(htBody, false, left, right, bar.o, bar.c, diff);
      }
    }
    if (isLast) {
      if (!rtBox.value)
        rtBox.value = box.new(NaN, NaN, NaN, NaN);
      setBox(rtBox.value, isNewPeriod[i], left, right, top, bottom, diff);
      if (isOhlc) {
        if (!rtBody.value)
          rtBody.value = box.new(NaN, NaN, NaN, NaN);
        setBox(rtBody.value, isNewPeriod[i], left, right, bar.o, bar.c, diff);
      }
    }
  }
  setDrawingBar(null);
  return { ...result, ...drawingOutputs(bars, unit) };
}
var MultiTimePeriodCharts = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MultiTimePeriodCharts,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
