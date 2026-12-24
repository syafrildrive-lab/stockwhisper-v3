import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  foregroundColorOf,
  symbolBarsOf,
  tickerOf,
  tickeridOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/standard/performance.ts
import { str, time as scriptTime, timeframe as scriptTimeframe, color, array as scriptArray } from "oakscriptjs";
var defaultInputs = {
  includeCurrentSymbol: true,
  symbolList: "AAPL, NASDAQ:AMZN, EURUSD, ES1!, BTCUSD",
  tfList: "1W, 1M, 3M, 6M, 12M, YTD, 5Y",
  posColor: "#089981",
  negColor: "#F23745",
  cutoffPercent: 10,
  tableXPosition: "center",
  tableYPosition: "middle",
  tableWidth: 100,
  tableHeight: 95
};
var TT_SL = "A list of symbols or ticker IDs, separated by commas and optional spaces.";
var TT_LT = "A list of timeframe strings, separated by commas and optional spaces. A valid timeframe string contains a number followed by 'D', 'W', 'M', or 'Y'. Additionally, 'YTD' is supported.";
var TT_PC = "The base color for table cells that show positive values.";
var TT_NC = "The base color for table cells that show negative values.";
var TT_CP = "The change percentage cutoff for maximum color intensity. Absolute percentages at or above this level correspond to the same color intensity.";
var TT_WT = "The table width, expressed as a percentage. If the value is 0, the width automatically adapts to the table's contents. Note that using a large list of timeframe strings can cause the table's width to exceed the width of the chart pane.";
var TT_HG = "The table height, expressed as a percentage. If the value is 0, the height automatically adapts to the table's contents. Note that using a large list of symbols or ticker IDs can cause the table's height to exceed the height of the chart pane.";
var COLOR_GRP = "Color settings";
var TABLE_GRP = "Table settings";
var inputConfig = [
  { id: "includeCurrentSymbol", type: "bool", title: "Include chart symbol", defval: true, display: "none" },
  { id: "symbolList", type: "string", title: "Symbol list", defval: defaultInputs.symbolList, tooltip: TT_SL, display: "none" },
  { id: "tfList", type: "string", title: "Timeframe list", defval: defaultInputs.tfList, tooltip: TT_LT, display: "none" },
  { id: "posColor", type: "color", title: "Positive Color", defval: "#089981", tooltip: TT_PC, group: COLOR_GRP, display: "none" },
  { id: "negColor", type: "color", title: "Negative Color", defval: "#F23745", tooltip: TT_NC, group: COLOR_GRP, display: "none" },
  { id: "cutoffPercent", type: "int", title: "Color intensity cutoff (%)", defval: 10, tooltip: TT_CP, group: COLOR_GRP, display: "none" },
  {
    id: "tableXPosition",
    type: "string",
    title: "Table position",
    defval: "center",
    options: ["left", "center", "right"],
    inline: "31",
    group: TABLE_GRP,
    display: "none"
  },
  {
    id: "tableYPosition",
    type: "string",
    title: "",
    defval: "middle",
    options: ["top", "middle", "bottom"],
    inline: "31",
    group: TABLE_GRP,
    display: "none"
  },
  { id: "tableWidth", type: "float", title: "Table width (%)", defval: 100, min: 0, max: 100, step: 1, tooltip: TT_WT, group: TABLE_GRP, display: "none" },
  { id: "tableHeight", type: "float", title: "Table height (%)", defval: 95, min: 0, max: 100, step: 1, tooltip: TT_HG, group: TABLE_GRP, display: "none" }
];
var plotConfig = [];
var metadata = {
  title: "Performance",
  shortTitle: "Performance",
  overlay: false
};
var HEAVY_TRANSP = 70;
var LOW_TRANSP = 90;
var NEUTRAL = color.new_color("#787B86", 80);
var DAILY = "1D";
function arrayFromString(text) {
  const result = text.split(",");
  for (let i = 0; i < result.length; i++) {
    const trimmed = result[i].trim();
    if (trimmed === "") {
      result.splice(i, 1);
      continue;
    }
    result[i] = trimmed;
  }
  return result;
}
function symbolsOf(cfg, chart) {
  const symbols = arrayFromString(cfg.symbolList.toUpperCase());
  const chartRow = cfg.includeCurrentSymbol && !symbols.includes(tickerOf(chart));
  if (chartRow)
    symbols.unshift(tickeridOf(chart));
  return { symbols, chartRow };
}
function isDaily(tf) {
  return tf !== "" && scriptTimeframe.in_seconds(tf) === 86400;
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { symbols, chartRow } = symbolsOf(cfg, chart);
  const daily = isDaily(chart?.timeframe ? chartTimeframe([], chart) : "");
  const list = symbols.filter((_, k) => !(chartRow && k === 0 && daily));
  return [...new Set(list)].map((symbol) => ({ symbol, timeframe: DAILY }));
}
function tfMult(period) {
  const n = str.tonumber(period.substring(0, period.length - 1));
  const v = n === null || n === void 0 || Number.isNaN(n) ? NaN : Math.trunc(n);
  return Number.isNaN(v) ? 1 : v;
}
function periodToTimestamp(period, referenceTime, tz) {
  const refYear = scriptTime.year(referenceTime, tz);
  const refMonth = scriptTime.month(referenceTime, tz);
  const refDay = scriptTime.dayofmonth(referenceTime, tz);
  const refHour = scriptTime.hour(referenceTime, tz);
  const refMin = scriptTime.minute(referenceTime, tz);
  if (period === "YTD")
    return scriptTime.timestamp(tz, refYear, 1, 1, 0, 0);
  if (period.endsWith("Y"))
    return scriptTime.timestamp(tz, refYear - tfMult(period), refMonth, refDay, refHour, refMin);
  if (period.endsWith("M")) {
    const totalMonths = refYear * 12 + refMonth - tfMult(period);
    let pastYear = Math.trunc(totalMonths / 12);
    let pastMonth = totalMonths % 12;
    if (pastMonth === 0) {
      pastYear -= 1;
      pastMonth = 12;
    }
    return scriptTime.timestamp(tz, pastYear, pastMonth, refDay, refHour, refMin);
  }
  if (period.endsWith("W") || period.endsWith("D") && !period.includes("YTD")) {
    return referenceTime - scriptTimeframe.in_seconds(period) * 1e3;
  }
  throw new Error(
    `Invalid period: '${period}'. The period must use one of the following units: 'Y', 'M', 'W', 'D', 'YTD'. All options except for 'YTD' can include a multiplier prefix (e.g., '3D').`
  );
}
function dataAtPeriodOffsets(daily, j, periods, tz, toMs) {
  const times = new Array(j + 1);
  const closes = new Array(j + 1);
  for (let k = 0; k <= j; k++) {
    times[k] = daily[k].time * toMs;
    closes[k] = daily[k].close;
  }
  const lastBarTime = daily[daily.length - 1].time * toMs;
  const values = [];
  const found = [];
  for (const period of periods) {
    const index = scriptArray.binary_search_leftmost(times, periodToTimestamp(period, lastBarTime, tz));
    values.push(scriptArray.get(closes, index));
    found.push(scriptArray.get(times, index));
  }
  return { values, times: found, close: closes[j] };
}
function descriptionOf(symbol, chart) {
  const info = chart?.symbolInfo?.(symbol);
  return info?.description ?? symbol;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const timeframes = arrayFromString(cfg.tfList.toUpperCase());
  const { symbols, chartRow } = symbolsOf(cfg, chart);
  const daily = isDaily(chartTimeframe(bars, chart));
  const useChartBars = (k) => chartRow && k === 0 && daily;
  const requests = [...new Set(symbols.filter((_, k) => !useChartBars(k)))].map((symbol) => ({ symbol, timeframe: DAILY }));
  const loaded = symbolBarsOf(requests, chart);
  const barsOf = new Map(requests.map((r, k) => [r.symbol, loaded[k]]));
  const posColor = color.new_color(cfg.posColor, 0);
  const negColor = color.new_color(cfg.negColor, 0);
  const fg = foregroundColorOf(chart);
  const chartTz = timezoneOf(chart);
  const toMs = chart?.timeUnit === "ms" || chart?.timeUnit === void 0 && n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const position = `${cfg.tableYPosition}_${cfg.tableXPosition}`;
  const table = { position, columns: timeframes.length + 1, rows: symbols.length + 1, borderWidth: 3, cells: [] };
  if (n > 0) {
    const width = cfg.tableWidth / (timeframes.length + 1);
    const height = cfg.tableHeight / (symbols.length + 1);
    const cell = (column, row, text, extra) => {
      table.cells.push({ column, row, text, width, height, textSize: "auto", ...extra });
    };
    timeframes.forEach((tf, i) => cell(i + 1, 0, tf, { bgColor: NEUTRAL, textColor: fg }));
    const mergeChart = otherSymbolChart(bars, chart);
    symbols.forEach((symbol, i) => {
      const own = useChartBars(i);
      const symbolBars = own ? bars : barsOf.get(symbol);
      if (symbolBars.length === 0)
        throw new Error(`Invalid symbol: ${symbol}`);
      const isChartSymbol = chartRow && i === 0;
      const info = chart?.symbolInfo?.(symbol) ?? (isChartSymbol ? { timezone: chart?.timezone, session: chart?.session } : void 0);
      const j = own ? n - 1 : securityOther(bars, symbolBars, DAILY, mergeChart, { lookahead: true, other: info })[n - 1];
      if (j < 0) {
        cell(0, i + 1, "", { bgColor: NEUTRAL, textColor: fg });
        return;
      }
      const tz = isChartSymbol ? chartTz : info?.timezone ?? "Etc/UTC";
      const data = dataAtPeriodOffsets(symbolBars, j, timeframes, tz, toMs);
      const description = descriptionOf(symbol, chart);
      cell(0, i + 1, description, { tooltip: description, bgColor: NEUTRAL, textColor: fg });
      data.values.forEach((value, k) => {
        const change = (data.close - value) / value * 100;
        let base = !(0 - change > 1e-10) && !Number.isNaN(change) ? posColor : negColor;
        let bg = color.from_gradient(Math.abs(change), 0, cfg.cutoffPercent, color.new_color(base, LOW_TRANSP), color.new_color(base, HEAVY_TRANSP));
        let text = str.tostring(change, "percent");
        let tooltip = str.format_time(data.times[k], "dd MMM yyyy", chartTz);
        if (!Number.isFinite(change)) {
          base = fg;
          bg = color.new_color(NEUTRAL, LOW_TRANSP);
          text = "No data";
          tooltip = void 0;
        }
        cell(k + 1, i + 1, text, { ...tooltip === void 0 ? {} : { tooltip }, bgColor: bg, textColor: base });
      });
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    tables: [table]
  };
}
var Performance = { calculate, metadata, defaultInputs, inputConfig, plotConfig, requiredSymbols };
export {
  Performance,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
