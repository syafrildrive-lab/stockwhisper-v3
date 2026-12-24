import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  foregroundColorOf,
  tickeridOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/standard/seasonality.ts
import {
  array,
  box,
  color,
  str,
  table,
  math,
  time as ptime,
  timeframe,
  periodClose,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  startYear: 2015,
  posColor: "#089981",
  negColor: "#F23745",
  cutoffPercent: 10,
  tablePosition: "Center",
  tableWidth: 100,
  tableHeight: 95,
  showAvg: true,
  showStDev: true,
  showPos: true,
  skippedMonths: "YYYY-MM, YYYY-MM"
};
var TT_SY = "The year to start seasonality calculations. Box drawings start one year after this value.";
var TT_PC = "The base color for boxes and table cells that show positive values.";
var TT_NC = "The base color for boxes and table cells that show negative values.";
var TT_CP = "The cutoff for maximum color intensity. Absolute values at or above this level have the same color.";
var TT_WT = "The table width as a percentage of the pane where the table is located. If this value is 0, the width fits the contents of the table, and the table can be wider than the pane.";
var TT_HG = "The table height as a percentage of the pane where the table is located. If this value is 0, the height fits the contents of the table, and the table can be taller than the pane.";
var TT_SA = "Toggles the 'Avgs' row, which shows average change percentages for each month.";
var TT_SD = "Toggles the 'StDev' row, which shows the standard deviation of each month's percentages.";
var TT_SP = "Toggles the 'Pos%' row, which shows the percentage of positive changes in each month's column.";
var TT_SM = "Specifies months to skip. Write months in the 'YYYY-MM' format, separated by commas and spaces.";
var COLOR_GRP = "Color settings";
var HEATMAP_GRP = "Heatmap settings";
var ADD_GRP = "Additional settings";
var inputConfig = [
  { id: "startYear", type: "int", title: "Starting year", defval: 2015, min: 1800, tooltip: TT_SY, display: "data_window" },
  { id: "posColor", type: "color", title: "Positive Color", defval: "#089981", group: COLOR_GRP, tooltip: TT_PC },
  { id: "negColor", type: "color", title: "Negative Color", defval: "#F23745", group: COLOR_GRP, tooltip: TT_NC },
  { id: "cutoffPercent", type: "int", title: "Color intensity cutoff (%)", defval: 10, group: COLOR_GRP, tooltip: TT_CP, display: "none" },
  { id: "tablePosition", type: "string", title: "Table Position", defval: "Center", options: ["Left", "Center", "Right"], group: HEATMAP_GRP, display: "none" },
  { id: "tableWidth", type: "float", title: "Table Width (%)", defval: 100, min: 0, max: 100, group: HEATMAP_GRP, tooltip: TT_WT, display: "none" },
  { id: "tableHeight", type: "float", title: "Table Height (%)", defval: 95, min: 0, max: 100, group: HEATMAP_GRP, tooltip: TT_HG, display: "none" },
  { id: "showAvg", type: "bool", title: "Show Averages", defval: true, group: HEATMAP_GRP, tooltip: TT_SA, display: "none" },
  { id: "showStDev", type: "bool", title: "Show Standard Deviation", defval: true, group: HEATMAP_GRP, tooltip: TT_SD, display: "none" },
  { id: "showPos", type: "bool", title: "Show Percent Positive", defval: true, group: HEATMAP_GRP, tooltip: TT_SP, display: "none" },
  // input.text_area: a multi-line text input
  { id: "skippedMonths", type: "string", title: "Ignored months", defval: "YYYY-MM, YYYY-MM", group: ADD_GRP, tooltip: TT_SM, display: "none" }
];
var GRAY = "#787B86";
var PLOT_BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Expected price for current month", color: GRAY, lineWidth: 1, display: "status_line" },
  { id: "plot1", title: "Historical average for current month", color: GRAY, lineWidth: 1, display: "status_line" },
  { id: "plot2", title: "Historical standard deviation for current month", color: GRAY, lineWidth: 1, display: "status_line" },
  { id: "plot3", title: "No. of months used in the current average", color: PLOT_BLUE, lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "Seasonality",
  shortTitle: "Seasonality",
  overlay: false
};
var MAX_BOXES = 500;
var MONTH_NAMES = ["Year", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function hostRequest(chartTf, chart) {
  const symbol = tickeridOf(chart);
  if (symbol === "" || chartTf === "" || timeframe.in_seconds(chartTf) === timeframe.in_seconds("1M"))
    return null;
  return { symbol, timeframe: "1M" };
}
function requiredSymbols(_inputs = {}, chart) {
  const req = hostRequest(chart?.timeframe ? timeframe.info(chart.timeframe).period : "", chart);
  return req ? [req] : [];
}
var ge0 = (x) => x >= -1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const meta = { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay };
  if (n === 0)
    return { metadata: meta, plots: {}, boxes: [], tables: [] };
  const tz = timezoneOf(chart);
  const msUnit = bars[0].time >= 1e12;
  const ms = (t) => msUnit ? t : t * 1e3;
  const chartTf = chartTimeframe(bars, chart);
  const sessionOf = (tf) => {
    if (!chart || !hasCalendar(chart) || tf === "")
      return null;
    const s = { timeframe: tf, timezone: chart.timezone, session: chart.session, regularSession: chart.regularSession, timeUnit: msUnit ? "ms" : "s" };
    try {
      periodClose(bars[0].time, "1M", s);
      return s;
    } catch {
      return null;
    }
  };
  const session = sessionOf(chartTf);
  const monthlySession = sessionOf("1M");
  const nextMonthUtc = (t) => {
    const d = new Date(t);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  };
  const monthClose = (barTime) => session ? periodClose(barTime, "1M", session) : nextMonthUtc(ms(barTime));
  const monthlyBarClose = (barTime) => monthlySession ? periodClose(barTime, "1M", monthlySession) : nextMonthUtc(ms(barTime));
  const barCloseMinus1 = (barTime) => {
    if (session) {
      const c = periodClose(barTime, chartTf, session);
      if (!Number.isNaN(c))
        return c - 1;
    }
    return ms(barTime);
  };
  const posColorInput = color.new(cfg.posColor, 0);
  const negColorInput = color.new(cfg.negColor, 0);
  const calcColor = (value, topTranspValue = NaN) => {
    const heavyColor = color.new(ge0(value) ? posColorInput : negColorInput, 50);
    const lightColor = color.new(ge0(value) ? posColorInput : negColorInput, 90);
    const baseColor = Number.isNaN(value) ? GRAY : ge0(value) ? posColorInput : negColorInput;
    if (Number.isNaN(topTranspValue))
      return baseColor;
    return color.from_gradient(Math.abs(value), 0, topTranspValue, lightColor, heavyColor);
  };
  const css = (c) => /^rgba\(\s*0,\s*0,\s*0,\s*0\s*\)$/.test(c) ? "transparent" : c;
  const ignoredMonthsArray = [];
  for (const item of str.split(str.replace_all(cfg.skippedMonths, " ", ""), ",")) {
    const num = str.tonumber(str.replace_all(item, "-", ""));
    ignoredMonthsArray.push(num === null || num === void 0 ? NaN : math.round(num));
  }
  const monthSeconds = timeframe.in_seconds("1M");
  const chartSeconds = chartTf === "" ? monthSeconds : timeframe.in_seconds(chartTf);
  const request = hostRequest(chartTf, chart);
  const hostBars = request ? chart?.bars?.(request.symbol, request.timeframe) : void 0;
  const fromHost = !!hostBars && hostBars.length > 0;
  if (chartSeconds > monthSeconds && !fromHost) {
    throw new Error(`Seasonality: the chart timeframe (${chartTf}) is higher than one month; the monthly changes need lower timeframe data.`);
  }
  let htf;
  let first = [];
  let group = [];
  let latest = [];
  let shown = [];
  if (fromHost) {
    htf = hostBars;
    const other = chart?.symbolInfo?.(request.symbol) ?? { timezone: chart?.timezone, session: chart?.session };
    shown = securityOther(bars, htf, "1M", otherSymbolChart(bars, chart), { lookahead: true, other });
  } else if (chartSeconds === monthSeconds) {
    htf = bars;
    group = bars.map((_, i) => i);
    first = group;
    latest = group;
  } else {
    const sec = higherTimeframeBars(bars, "1M", chart);
    htf = sec.htf;
    first = sec.first;
    group = sec.group;
    latest = sec.latest;
  }
  const yearsAt = [];
  const matrixAt = [];
  {
    const dataMatrix = [];
    const yearIndexArray = [];
    let prevYearHist = NaN;
    htf.forEach((_b, k) => {
      const prevTimeClose = k > 0 ? monthlyBarClose(fromHost ? htf[k - 1].time : bars[first[k - 1]].time) - 1 : NaN;
      const prevBarYear = ptime.year(prevTimeClose, tz);
      const prevBarMonth = ptime.month(prevTimeClose, tz);
      const c1 = k >= 1 ? htf[k - 1].close : NaN;
      const c2 = k >= 2 ? htf[k - 2].close : NaN;
      const prevChangePercent = 100 * (c1 - c2) / c2;
      if (prevBarYear >= cfg.startYear && !array.includes(ignoredMonthsArray, prevBarYear * 100 + prevBarMonth)) {
        if (!Number.isNaN(prevYearHist) && prevBarYear !== prevYearHist || dataMatrix.length === 0) {
          dataMatrix.push(new Array(13).fill(NaN));
          yearIndexArray.push(prevBarYear);
        }
        dataMatrix[dataMatrix.length - 1][prevBarMonth] = prevChangePercent;
      }
      prevYearHist = prevBarYear;
      yearsAt.push(yearIndexArray.slice());
      matrixAt.push(dataMatrix.map((r) => r.slice()));
    });
  }
  const htfIndex = fromHost ? shown.map((k) => k < 0 ? NaN : k) : mapToChart(htf.map((_, k) => k), group, latest, true, false);
  const colOf = (m, c) => m.map((r) => r[c]);
  const nonNA = (a) => a.filter((x) => !Number.isNaN(x)).length;
  resetDrawings({ box: MAX_BOXES });
  const textColor = foregroundColorOf(chart);
  const boxTextColor = color.new(textColor, 60);
  const monthChange = periodChanges(bars, "1M", chart);
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  let currMonthAverage = NaN;
  let currMonthStDev = NaN;
  let currAvgNumberOfMonths = NaN;
  let currMonthExpectedPrice = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const k = htfIndex[i];
    const changesMatrix = Number.isNaN(k) ? null : matrixAt[k];
    if (monthChange[i] && changesMatrix) {
      const currMonth = ptime.month(barCloseMinus1(b.time), tz);
      const column = colOf(changesMatrix, currMonth);
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      currMonthAverage = array.avg(column);
      currMonthStDev = array.stdev(column, false);
      currAvgNumberOfMonths = nonNA(column);
      currMonthExpectedPrice = prevClose + prevClose * currMonthAverage / 100;
      box.new(
        ms(b.time),
        currMonthExpectedPrice,
        monthClose(b.time),
        prevClose,
        calcColor(currMonthAverage),
        void 0,
        "dashed",
        void 0,
        "bar_time",
        calcColor(currMonthAverage, cfg.cutoffPercent),
        str.tostring(currMonthAverage, "percent"),
        void 0,
        boxTextColor,
        void 0,
        void 0,
        void 0,
        void 0,
        true
      );
    }
    const lineColor = calcColor(currMonthAverage);
    plot0.push({ time: b.time, value: currMonthExpectedPrice, color: lineColor });
    plot1.push({ time: b.time, value: currMonthAverage, color: lineColor });
    plot2.push({ time: b.time, value: currMonthStDev, color: GRAY });
    plot3.push({ time: b.time, value: currAvgNumberOfMonths });
  }
  const kLast = htfIndex[n - 1];
  if (!Number.isNaN(kLast)) {
    const changesMatrix = matrixAt[kLast];
    const yearIndexArray = yearsAt[kLast];
    const rows = changesMatrix.length;
    const showMetrics = cfg.showAvg || cfg.showStDev || cfg.showPos;
    const position = cfg.tablePosition === "Left" ? "bottom_left" : cfg.tablePosition === "Center" ? "bottom_center" : "bottom_right";
    const dataTable = table.new(position, 13, rows + 5);
    const informerCellBgcolor = color.new(GRAY, 80);
    let totalRowCount = 1 + rows;
    if (showMetrics)
      totalRowCount += 1 + (cfg.showAvg ? 1 : 0) + (cfg.showStDev ? 1 : 0) + (cfg.showPos ? 1 : 0);
    const cellHeight = cfg.tableHeight / totalRowCount;
    const cellWidth = cfg.tableWidth / 13;
    const cell = (c, r, text, bg, tc = textColor, size) => table.cell(dataTable, c, r, text, cellWidth, cellHeight, tc, void 0, void 0, size, bg);
    MONTH_NAMES.forEach((item, index) => cell(index, 0, item, informerCellBgcolor));
    changesMatrix.forEach((arr, arrIndex) => {
      const thisYear = yearIndexArray[arrIndex];
      arr.forEach((item, itemIndex) => {
        if (itemIndex === 0) {
          cell(itemIndex, arrIndex + 1, str.tostring(thisYear), informerCellBgcolor);
        } else {
          const isSkipped = array.includes(ignoredMonthsArray, Math.trunc(thisYear * 100 + itemIndex));
          const cellText = isSkipped ? "SKIP" : str.tostring(item, "percent");
          const cellColor = isSkipped ? color.new(GRAY, 50) : css(calcColor(item, cfg.cutoffPercent));
          cell(itemIndex, arrIndex + 1, cellText, cellColor);
        }
      });
    });
    if (showMetrics) {
      const dividerRow = rows + 1;
      cell(0, dividerRow, "", informerCellBgcolor, "transparent", "tiny");
      table.merge_cells(dataTable, 0, dividerRow, 12, dividerRow);
      if (cfg.showAvg) {
        const avgsRow = rows + 2;
        cell(0, avgsRow, "Avgs:", informerCellBgcolor);
        for (let c = 1; c <= 12; c++) {
          const avgValue = array.avg(colOf(changesMatrix, c));
          cell(c, avgsRow, str.tostring(avgValue, "percent"), css(calcColor(avgValue, cfg.cutoffPercent)));
        }
      }
      if (cfg.showStDev) {
        const stDevRow = rows + 3;
        cell(0, stDevRow, "StDev:", informerCellBgcolor);
        for (let c = 1; c <= 12; c++) {
          const stdevValue = array.stdev(colOf(changesMatrix, c), false);
          cell(c, stDevRow, str.tostring(stdevValue, "##.##"), color.new(GRAY, 80));
        }
      }
      if (cfg.showPos) {
        const ratioRow = rows + 4;
        cell(0, ratioRow, "Pos%:", informerCellBgcolor);
        for (let c = 1; c <= 12; c++) {
          const column = colOf(changesMatrix, c);
          const nn = nonNA(column);
          const pos = column.filter((x) => !Number.isNaN(x) && ge0(x)).length;
          const ratioValue = 100 * pos / nn;
          cell(c, ratioRow, str.tostring(ratioValue, "#") + "%", css(calcColor(ratioValue - 50, 50)));
        }
      }
    }
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, msUnit ? "ms" : "s");
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  return {
    metadata: meta,
    plots: {
      plot0: plot0.map((p) => ({ ...p, value: finite(p.value) })),
      plot1: plot1.map((p) => ({ ...p, value: finite(p.value) })),
      plot2: plot2.map((p) => ({ ...p, value: finite(p.value) })),
      plot3
    },
    boxes: out.boxes ?? [],
    tables: out.tables ?? []
  };
}
var Seasonality = { calculate, metadata, defaultInputs, inputConfig, plotConfig, requiredSymbols };
export {
  Seasonality,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
