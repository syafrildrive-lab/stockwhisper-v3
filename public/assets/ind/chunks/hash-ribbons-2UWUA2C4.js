import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  lastBarConfirmedOf,
  symbolBarsOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/hash-ribbons.ts
import {
  ta,
  Series,
  timeframe,
  time as pineTime
} from "oakscriptjs";
var defaultInputs = {
  type: "Ribbons",
  lenS: 30,
  lenL: 60,
  signals: true,
  plotHalvings: true,
  raw: false,
  source: "INTOTHEBLOCK:BTC_HASHRATE"
};
var inputConfig = [
  { id: "type", type: "string", title: "Plot Type", defval: "Ribbons", options: ["Ribbons", "Oscillator"] },
  { id: "lenS", type: "int", title: "Hash Rate Short SMA (days).", defval: 30 },
  { id: "lenL", type: "int", title: "Hash Rate Long SMA (days).", defval: 60 },
  { id: "signals", type: "bool", title: "Plot Signals", defval: true },
  { id: "plotHalvings", type: "bool", title: "Plot Halvings", defval: true },
  { id: "raw", type: "bool", title: "Plot Raw Hash Rate", defval: false },
  {
    id: "source",
    type: "string",
    title: "Source Hash Rate",
    defval: "INTOTHEBLOCK:BTC_HASHRATE",
    options: ["QUANDL:BCHAIN/HRATE", "INTOTHEBLOCK:BTC_HASHRATE"]
  }
];
var RED = "#FF5252";
var LIME = "#00E676";
var GREEN = "#4CAF50";
var GRAY = "#787B86";
var BLUE = "#2962FF";
var FILL_RED = "#FF5252B3";
var HALVING_BG = "#FF5252CC";
var plotConfig = [
  { id: "plot0", title: "HR Raw", color: GREEN, lineWidth: 1 },
  { id: "plot1", title: "HR SMA Long", color: GRAY, lineWidth: 2 },
  { id: "plot2", title: "HR SMA Short", color: LIME, lineWidth: 2 },
  { id: "plot3", title: "Oscillator", color: BLUE, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Hash Ribbons (Capriole Investments)",
  shortTitle: "Hash Ribbons (Capriole Investments)",
  overlay: false
};
function requiredSymbols(inputs = {}) {
  return [{ symbol: { ...defaultInputs, ...inputs }.source, timeframe: "D" }];
}
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const { type, lenS, lenL, signals, plotHalvings, raw, source } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const [hr] = symbolBarsOf(requiredSymbols({ source }), chart);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : Number(v));
  const realtime = !lastBarConfirmedOf(chart);
  const hrClose = hr.map((b) => b.close);
  const hrShort = A(ta.sma(Series.fromArray(hr, hrClose), lenS));
  const hrLong = A(ta.sma(Series.fromArray(hr, hrClose), lenL));
  const sec = (values, lookahead) => securityOtherValues(bars, hr, "D", values, otherSymbolChart(bars, chart), { lookahead, other: chart?.symbolInfo?.(source) });
  const live = { raw: sec(hrClose, true), short: sec(hrShort, true), long: sec(hrLong, true) };
  const hist = { raw: sec(hrClose, false), short: sec(hrShort, false), long: sec(hrLong, false) };
  const tf = chartTimeframe(bars, chart);
  const dailySma = (len) => {
    if (tf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds("D")) {
      return A(ta.sma(Series.fromArray(bars, bars.map((b) => b.close)), len));
    }
    if (timeframe.in_seconds(tf) > timeframe.in_seconds("D")) {
      throw new Error(`The daily SMAs need a chart timeframe of 1 day or lower (chart: ${tf})`);
    }
    const res = higherTimeframeBars(bars, "D", chart);
    const sma = A(ta.sma(Series.fromArray(res.htf, res.htf.map((b) => b.close)), len));
    return res.latest.map((g) => g < 0 ? NaN : sma[g]);
  };
  const dailyS10 = dailySma(10);
  const dailyS20 = dailySma(20);
  const newDay = periodChanges(bars, "D", chart);
  const sinceNewBar = A(ta.barssince(Series.fromArray(bars, newDay.map((x) => x ? 1 : 0))));
  const dTotalBars = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const prevSince = i > 0 ? sinceNewBar[i - 1] : NaN;
    dTotalBars[i] = sinceNewBar[i] === 0 ? prevSince : i > 0 ? dTotalBars[i - 1] : NaN;
  }
  const isRt = (i) => realtime && i === n - 1;
  const hrShortS = new Array(n);
  const hrLongS = new Array(n);
  const hrRawS = new Array(n);
  const s10 = new Array(n);
  const s20 = new Array(n);
  for (let i = 0; i < n; i++) {
    const rt = isRt(i);
    hrShortS[i] = rt ? live.short[i] : hist.short[i];
    hrLongS[i] = rt ? live.long[i] : hist.long[i];
    hrRawS[i] = rt ? live.raw[i] : hist.raw[i];
    const sameBar = sinceNewBar[i] === dTotalBars[i];
    s10[i] = rt ? sameBar ? dailyS10[i] : i > 0 ? s10[i - 1] : NaN : dailyS10[i];
    s20[i] = rt ? sameBar ? dailyS20[i] : i > 0 ? s20[i - 1] : NaN : dailyS20[i];
  }
  const S = (arr) => Series.fromArray(bars, arr);
  const capitulation = A(ta.crossunder(S(hrShortS), S(hrLongS))).map((x) => x === 1);
  const recovered = A(ta.crossover(S(hrShortS), S(hrLongS))).map((x) => x === 1);
  const s10Up = A(ta.crossover(S(s10), S(s20))).map((x) => x === 1);
  const s10Down = A(ta.crossunder(S(s10), S(s20)));
  const sinceRecovered = A(ta.barssince(S(recovered.map((x) => x ? 1 : 0))));
  const sinceS10Down = A(ta.barssince(S(s10Down)));
  const sinceCapitulation = A(ta.barssince(S(capitulation.map((x) => x ? 1 : 0))));
  const lt = (a, b) => gt(b, a);
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const fillColors = [];
  const markers = [];
  const bgColors = [];
  const buyFlags = [];
  const tz = timezoneOf(chart);
  const unit = chart?.timeUnit === "ms" || chart?.timeUnit === void 0 && n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const band = 2 * 24 * 60 * 60 * 1e3;
  const halvings = [[2012, 11, 28], [2016, 7, 9], [2020, 5, 12]].map(([y, m, d]) => pineTime.timestamp(tz, y, m, d, 0, 0));
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const short = hrShortS[i];
    const long = hrLongS[i];
    const below = lt(short, long);
    const minerCapitulation = below;
    const recovering = gt(short, i >= 1 ? hrShortS[i - 1] : NaN) && gt(short, i >= 2 ? hrShortS[i - 2] : NaN) && gt(short, i >= 3 ? hrShortS[i - 3] : NaN) && minerCapitulation;
    const buy = s10Up[i] && lt(sinceRecovered[i], sinceS10Down[i]) && lt(sinceRecovered[i], sinceCapitulation[i]) || gt(s10[i], s20[i]) && recovered[i];
    const diff = (short - long) / short * 100;
    buyFlags.push(buy);
    const num = (v) => Number.isFinite(v) ? v : NaN;
    plot0.push({ time: t, value: raw ? num(hrRawS[i]) : NaN });
    plot1.push({ time: t, value: type === "Ribbons" ? num(long) : NaN });
    plot2.push({ time: t, value: type === "Ribbons" ? num(short) : NaN, color: below ? RED : LIME });
    plot3.push({ time: t, value: type === "Oscillator" ? num(diff) : NaN, color: lt(diff, 0) ? RED : BLUE });
    fillColors.push(below ? FILL_RED : "transparent");
    if (signals) {
      if (capitulation[i]) {
        markers.push({ time: t, position: "top", shape: "circle", color: "#787B8680", size: "normal", text: "Capitulation", textColor: "#363A4580", id: "shape0" });
      }
      if (minerCapitulation)
        markers.push({ time: t, position: "top", shape: "circle", color: "#4CAF501A", size: "normal", id: "shape1" });
      if (recovering)
        markers.push({ time: t, position: "top", shape: "circle", color: "#4CAF5080", size: "normal", id: "shape2" });
      if (recovered[i])
        markers.push({ time: t, position: "top", shape: "circle", color: LIME, size: "normal", textColor: "#FFFFFF", id: "shape3" });
      if (buy)
        markers.push({ time: t, position: "top", shape: "circle", color: BLUE, size: "normal", text: "Buy", textColor: BLUE, id: "shape4" });
    }
    const ms = t * unit;
    halvings.forEach((h, k) => {
      if (plotHalvings && ms >= h - band && ms <= h + band)
        bgColors.push({ time: t, color: HALVING_BG, id: `bgcolor${k}` });
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3 },
    fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Plots Background", color: FILL_RED }, colors: fillColors }],
    markers,
    bgColors,
    tables: n > 0 ? [{
      position: "bottom_left",
      columns: 1,
      rows: 1,
      bgColor: "#FFFFFF",
      borderWidth: 1,
      cells: [{
        column: 0,
        row: 0,
        text: "Source: Capriole Investments Limited",
        bgColor: "#FFFFFF",
        textColor: "#363A45",
        width: 20,
        height: 7,
        textSize: "normal",
        textHAlign: "left"
      }]
    }] : [],
    // alertcondition(capitulation) / alertcondition(recovered) / alertcondition(buy and not buy[1])
    alerts: alertStates(alertConditions, bars, [capitulation, recovered, buyFlags.map((b, i) => b && !(i > 0 && buyFlags[i - 1]))])
  };
}
var alertConditions = [
  { id: "alert0", title: "Alert - Capitulation", message: "Alert Fired!" },
  { id: "alert1", title: "Alert - Recovered", message: "Alert Fired!" },
  { id: "alert2", title: "Alert - Buy", message: "Alert Fired!" }
];
var HashRibbons = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols,
  alertConditions
};
export {
  HashRibbons,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
