import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityOther,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  lastBarConfirmedOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/standard/technicals.ts
import {
  ta,
  Series,
  color,
  array,
  math,
  timeframe,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  timeframe: "",
  ratingSignal: "All",
  plotConfirmed: false,
  useMtf1: false,
  mtf1: "60",
  useMtf2: false,
  mtf2: "240",
  useMtf3: true,
  mtf3: "1D",
  useMtf4: true,
  mtf4: "1W",
  useMtf5: true,
  mtf5: "1M",
  tableSizeInput: "small",
  tableYPosInput: "middle",
  tableXPosInput: "right",
  colText: "#ffffff",
  colBuy: "#5b9cf6",
  colStrongBuy: "#2962ff",
  colNeutral: "#a8adbc",
  colSell: "#ef9a9a",
  colStrongSell: "#f44336",
  tableTitleColor: "#295b79"
};
var PC_TT = "If enabled and the indicator's timeframe is higher than the chart's, the plotted rating and alert conditions update only after a bar on that timeframe is confirmed. Otherwise, they also update during open bars on the timeframe. Does not affect the table display.";
var GRP1 = "Show MTF";
var GRP2 = "Table Settings";
var inputConfig = [
  { id: "timeframe", type: "timeframe", title: "Indicator Timeframe", defval: "" },
  { id: "ratingSignal", type: "string", title: "Rating is based on", defval: "All", options: ["MAs", "Oscillators", "All"] },
  { id: "plotConfirmed", type: "bool", title: "Plot confirmed ratings only", defval: false, tooltip: PC_TT, display: "none" },
  { id: "useMtf1", type: "bool", title: "", defval: false, inline: "mtf1", group: GRP1, display: "none" },
  { id: "mtf1", type: "timeframe", title: "", defval: "60", inline: "mtf1", group: GRP1, active: "useMtf1" },
  { id: "useMtf2", type: "bool", title: "", defval: false, inline: "mtf2", group: GRP1, display: "none" },
  { id: "mtf2", type: "timeframe", title: "", defval: "240", inline: "mtf2", group: GRP1, active: "useMtf2" },
  { id: "useMtf3", type: "bool", title: "", defval: true, inline: "mtf3", group: GRP1, display: "none" },
  { id: "mtf3", type: "timeframe", title: "", defval: "1D", inline: "mtf3", group: GRP1, active: "useMtf3" },
  { id: "useMtf4", type: "bool", title: "", defval: true, inline: "mtf4", group: GRP1, display: "none" },
  { id: "mtf4", type: "timeframe", title: "", defval: "1W", inline: "mtf4", group: GRP1, active: "useMtf4" },
  { id: "useMtf5", type: "bool", title: "", defval: true, inline: "mtf5", group: GRP1, display: "none" },
  { id: "mtf5", type: "timeframe", title: "", defval: "1M", inline: "mtf5", group: GRP1, active: "useMtf5" },
  { id: "tableSizeInput", type: "string", title: "Size\u2003\u2006\u2006\u2006\u2006\u2006", defval: "small", options: ["tiny", "small", "normal", "large", "huge", "auto"], inline: "Table Size", group: GRP2 },
  { id: "tableYPosInput", type: "string", title: "Position\u2006", defval: "middle", options: ["top", "middle", "bottom"], inline: "Table Pos", group: GRP2 },
  { id: "tableXPosInput", type: "string", title: "", defval: "right", options: ["left", "center", "right"], inline: "Table Pos", group: GRP2 },
  { id: "colText", type: "color", title: "Text\u2003\u2006\u2006\u2006\u2006", defval: "#ffffff", inline: "Text Color", group: GRP2 },
  { id: "colBuy", type: "color", title: "Buy\u2003\u2003", defval: "#5b9cf6", inline: "Buy Colors", group: GRP2 },
  { id: "colStrongBuy", type: "color", title: "", defval: "#2962ff", inline: "Buy Colors", group: GRP2 },
  { id: "colNeutral", type: "color", title: "Neutral\u2006\u2006", defval: "#a8adbc", inline: "Neutral", group: GRP2 },
  { id: "colSell", type: "color", title: "Sell\u2003\u2003", defval: "#ef9a9a", inline: "Sell Colors", group: GRP2 },
  { id: "colStrongSell", type: "color", title: "", defval: "#f44336", inline: "Sell Colors", group: GRP2 },
  { id: "tableTitleColor", type: "color", title: "Headers", defval: "#295b79", inline: "Headers", group: GRP2 }
];
var plotConfig = [
  { id: "plot0", title: "Rating (indicator timeframe)", color: "#2962ff", lineWidth: 1, style: "columns", histbase: 0 }
];
var hlineConfig = [
  { id: "hline_1", price: 1, title: "Level", color: "#5B9CF680", linestyle: "solid", linewidth: 1 },
  { id: "hline_05", price: 0.5, title: "Level", color: "#5B9CF680", linestyle: "dashed", linewidth: 1 },
  { id: "hline_m1", price: -1, title: "Level", color: "#EF9A9A80", linestyle: "solid", linewidth: 1 },
  { id: "hline_m05", price: -0.5, title: "Level", color: "#EF9A9A80", linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Technical Ratings",
  shortTitle: "Technicals",
  overlay: false
};
var LEVEL_STRONG = 0.5;
var LEVEL_WEAK = 0.1;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var isNa = (v) => !Number.isFinite(v);
var nz = (v) => isNa(v) ? 0 : v;
var back = (arr, i, k) => i - k >= 0 ? arr[i - k] : NaN;
function calcRatingAll(bars) {
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = new Series(bars, (b) => b.close);
  const high = new Series(bars, (b) => b.high);
  const low = new Series(bars, (b) => b.low);
  const closeArr = bars.map((b) => b.close);
  const midpoint = (len) => {
    const hh = A(ta.highest(high, len));
    const ll = A(ta.lowest(low, len));
    return hh.map((h, i) => (h + ll[i]) / 2);
  };
  const con = midpoint(9);
  const base = midpoint(26);
  const lead1 = con.map((c, i) => (c + base[i]) / 2);
  const lead2 = midpoint(52);
  const kStoch = A(ta.sma(ta.stoch(close, high, low, 14), 3));
  const dStoch = A(ta.sma(Series.fromArray(bars, kStoch), 3));
  const rsiS = ta.rsi(close, 14);
  const kStochRsi = A(ta.sma(ta.stoch(rsiS, rsiS, rsiS, 14), 3));
  const dStochRsi = A(ta.sma(Series.fromArray(bars, kStochRsi), 3));
  const [diPS, diNS, adxS] = ta.dmi(bars, 14, 14);
  const diP = A(diPS);
  const diN = A(diNS);
  const adx = A(adxS);
  const [macdS, signalS] = ta.macd(close, 12, 26, 9);
  const macd = A(macdS);
  const signal = A(signalS);
  const ema13 = A(ta.ema(close, 13));
  const bullPower = bars.map((b, i) => b.high - ema13[i]);
  const bearPower = bars.map((b, i) => b.low - ema13[i]);
  const rsi = A(rsiS);
  const cci = A(ta.cci(close, 20));
  const mom = A(ta.mom(close, 10));
  const priceAvg = A(ta.ema(close, 50));
  const tMin = bars.map((b, i) => Math.min(b.low, back(closeArr, i, 1)));
  const tMax = bars.map((b, i) => Math.max(b.high, back(closeArr, i, 1)));
  const trS = Series.fromArray(bars, tMax.map((v, i) => v - tMin[i]));
  const bpS = Series.fromArray(bars, closeArr.map((c, i) => c - tMin[i]));
  const uoAverage = (len) => {
    const bp = A(math.sum(bpS, len));
    const tr = A(math.sum(trS, len));
    return bp.map((v, i) => v / tr[i]);
  };
  const avg1 = uoAverage(7);
  const avg2 = uoAverage(14);
  const avg3 = uoAverage(28);
  const uo = avg1.map((v, i) => 100 * (4 * v + 2 * avg2[i] + avg3[i]) / 7);
  const wr = A(ta.wpr(bars, 14));
  const hl2 = new Series(bars, (b) => (b.high + b.low) / 2);
  const aoSlow = A(ta.sma(hl2, 34));
  const ao = A(ta.sma(hl2, 5)).map((v, i) => v - aoSlow[i]);
  const aoS = Series.fromArray(bars, ao);
  const aoCrossUp = ta.crossover(aoS, 0).toArray();
  const aoCrossDn = ta.crossunder(aoS, 0).toArray();
  const maSeries = [10, 20, 30, 50, 100, 200].map((len) => A(ta.sma(close, len))).concat([10, 20, 30, 50, 100, 200].map((len) => A(ta.ema(close, len)))).concat([A(ta.hma(close, 9)), A(ta.vwma(close, 20, new Series(bars, (b) => b.volume ?? NaN)))]);
  const calcRating = (src, bull, bear) => isNa(src) ? NaN : bull ? 1 : bear ? -1 : 0;
  const total = [];
  const other = [];
  const ma = [];
  const indRatings = array.new_float(0);
  for (let i = 0; i < n; i++) {
    const c = closeArr[i];
    array.clear(indRatings);
    for (const s of maSeries)
      array.push(indRatings, Math.sign(c - s[i]));
    const l1 = back(lead1, i, 26);
    const l2 = back(lead2, i, 26);
    array.push(indRatings, calcRating(
      lead2[i],
      gt(l1, l2) && gt(base[i], l1) && gt(con[i], base[i]) && gt(c, con[i]),
      lt(l1, l2) && lt(base[i], l1) && lt(con[i], base[i]) && lt(c, con[i])
    ));
    const ratingMA = array.avg(indRatings);
    array.clear(indRatings);
    const rsi1 = back(rsi, i, 1);
    array.push(indRatings, calcRating(rsi1, lt(rsi[i], 30) && lt(rsi1, rsi[i]), gt(rsi[i], 70) && gt(rsi1, rsi[i])));
    array.push(indRatings, calcRating(
      back(dStoch, i, 1),
      lt(kStoch[i], 20) && lt(dStoch[i], 20) && gt(kStoch[i], dStoch[i]),
      gt(kStoch[i], 80) && gt(dStoch[i], 80) && lt(kStoch[i], dStoch[i])
    ));
    const cci1 = back(cci, i, 1);
    array.push(indRatings, calcRating(cci1, lt(cci[i], -100) && gt(cci[i], cci1), gt(cci[i], 100) && lt(cci[i], cci1)));
    const adx1 = back(adx, i, 1);
    array.push(indRatings, calcRating(
      adx[i],
      gt(adx[i], 20) && gt(adx[i], adx1) && gt(diP[i], diN[i]),
      gt(adx[i], 20) && gt(adx[i], adx1) && lt(diP[i], diN[i])
    ));
    const ao0 = ao[i];
    const ao1 = back(ao, i, 1);
    const ao2 = back(ao, i, 2);
    array.push(indRatings, calcRating(
      ao1,
      !!aoCrossUp[i] || gt(ao0, 0) && gt(ao1, 0) && gt(ao0, ao1) && gt(ao2, ao1),
      !!aoCrossDn[i] || lt(ao0, 0) && lt(ao1, 0) && lt(ao0, ao1) && lt(ao2, ao1)
    ));
    const mom1 = back(mom, i, 1);
    array.push(indRatings, calcRating(mom1, gt(mom[i], mom1), lt(mom[i], mom1)));
    array.push(indRatings, calcRating(signal[i], gt(macd[i], signal[i]), lt(macd[i], signal[i])));
    const downTrend = lt(c, priceAvg[i]);
    const upTrend = gt(c, priceAvg[i]);
    array.push(indRatings, calcRating(
      priceAvg[i],
      downTrend && lt(kStochRsi[i], 20) && lt(dStochRsi[i], 20) && gt(kStochRsi[i], dStochRsi[i]),
      upTrend && gt(kStochRsi[i], 80) && gt(dStochRsi[i], 80) && lt(kStochRsi[i], dStochRsi[i])
    ));
    const wr1 = back(wr, i, 1);
    array.push(indRatings, calcRating(wr1, lt(wr[i], -80) && gt(wr[i], wr1), gt(wr[i], -20) && lt(wr[i], wr1)));
    array.push(indRatings, calcRating(
      priceAvg[i],
      upTrend && lt(bearPower[i], 0) && gt(bearPower[i], back(bearPower, i, 1)),
      downTrend && gt(bullPower[i], 0) && lt(bullPower[i], back(bullPower, i, 1))
    ));
    array.push(indRatings, calcRating(uo[i], gt(uo[i], 70), lt(uo[i], 30)));
    const ratingOther = array.avg(indRatings);
    const sum = nz(ratingMA) + nz(ratingOther);
    total.push(!isNa(ratingMA) && !isNa(ratingOther) ? sum / 2 : !isNa(ratingMA) || !isNa(ratingOther) ? sum : NaN);
    other.push(ratingOther);
    ma.push(ratingMA);
  }
  return { total, other, ma };
}
function ratingStatus(v) {
  if (isNa(v))
    return "-";
  if (lt(v, -LEVEL_STRONG))
    return "Strong\nSell";
  if (lt(v, -LEVEL_WEAK))
    return "Sell";
  if (gt(v, LEVEL_STRONG))
    return "Strong\nBuy ";
  if (gt(v, LEVEL_WEAK))
    return "Buy";
  return "Neutral";
}
function countRising() {
  let result = 0;
  let prev = NaN;
  return (plot) => {
    const v = Math.abs(plot);
    result = eq(v, 0) ? 0 : ge(v, prev) ? Math.min(5, result + 1) : lt(v, prev) ? Math.max(1, result - 1) : NaN;
    prev = v;
    return result;
  };
}
var tfKey = (tf) => tf.trim() === "" ? "" : timeframe.info(tf).period;
function tableTimeframes(cfg, currentTf) {
  const timeframes = ["TF", currentTf, cfg.mtf1, cfg.mtf2, cfg.mtf3, cfg.mtf4, cfg.mtf5];
  const enabled = [true, true, cfg.useMtf1, cfg.useMtf2, cfg.useMtf3, cfg.useMtf4, cfg.useMtf5];
  for (let i = 1; i < enabled.length; i++) {
    if (!enabled[i])
      continue;
    for (let j = 0; j < i; j++) {
      if (!enabled[j])
        continue;
      if (timeframes[j] === timeframes[i]) {
        enabled[i] = false;
        break;
      }
    }
  }
  return { timeframes, enabled };
}
function tableTimeframesBy(cfg, currentTf, chartTf, lower) {
  if (chartTf === "")
    return [];
  const chartSeconds = timeframe.in_seconds(chartTf);
  const { timeframes, enabled } = tableTimeframes(cfg, currentTf);
  const out = [];
  for (let i = 1; i < timeframes.length; i++) {
    const tf = timeframes[i];
    if (!enabled[i] || tf.trim() === "")
      continue;
    const seconds = timeframe.in_seconds(tf);
    if (lower ? seconds >= chartSeconds : seconds <= chartSeconds)
      continue;
    if (!out.some((t) => tfKey(t) === tfKey(tf)))
      out.push(tf);
  }
  return out;
}
function lowerTimeframes(cfg, currentTf, chartTf) {
  return tableTimeframesBy(cfg, currentTf, chartTf, true);
}
function higherTimeframes(cfg, currentTf, chartTf) {
  return tableTimeframesBy(cfg, currentTf, chartTf, false);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chart?.timeframe ? timeframe.info(chart.timeframe).period : "";
  const currentTf = cfg.timeframe.trim() === "" ? chartTf : cfg.timeframe;
  const symbol = tickeridOf(chart);
  const higher = symbol === "" ? [] : higherTimeframes(cfg, currentTf, chartTf);
  return [...higher, ...lowerTimeframes(cfg, currentTf, chartTf)].map((tf) => ({ symbol, timeframe: tf }));
}
var alertConditions = [
  { id: "alert0", title: "Sell", message: 'Ratings changed to "Sell"' },
  { id: "alert1", title: "Buy", message: 'Ratings changed to "Buy"' },
  { id: "alert2", title: "Strong Sell", message: 'Ratings changed to "Strong Sell"' },
  { id: "alert3", title: "Strong Buy", message: 'Ratings changed to "Strong Buy"' }
];
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const live = !lastBarConfirmedOf(chart);
  const chartTf = chartTimeframe(bars, chart);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const currentTf = cfg.timeframe.trim() === "" ? chartTf : cfg.timeframe;
  const currentSeconds = currentTf === "" ? chartSeconds : timeframe.in_seconds(currentTf);
  if (n > 0 && currentSeconds < chartSeconds) {
    throw new Error(`Cannot plot ratings for all bars from the '${currentTf}' timeframe on the current chart. Select a higher timeframe.`);
  }
  const chartRatings = calcRatingAll(bars);
  const symbol = tickeridOf(chart);
  const calendar = chart?.symbolInfo?.(symbol) ?? (chart?.timezone ? { timezone: chart.timezone, session: chart.session } : void 0);
  const higher = /* @__PURE__ */ new Map();
  const higherOf = (tf) => {
    const key = tfKey(tf);
    let h = higher.get(key);
    if (!h) {
      const host = symbol === "" ? void 0 : chart?.bars?.(symbol, tf);
      if (host && host.length > 0) {
        h = { r: calcRatingAll(host), host, group: [], latest: [] };
      } else {
        const sec = higherTimeframeBars(bars, tf, chart);
        h = { r: calcRatingAll(sec.htf), group: sec.group, latest: sec.latest };
      }
      higher.set(key, h);
    }
    return h;
  };
  const shownOf = (tf, h, lookahead) => securityOther(bars, h.host, tf, otherSymbolChart(bars, chart), { lookahead, other: calendar });
  const isChartTf = (tf) => tf.trim() === "" || tfKey(tf) === tfKey(chartTf) || timeframe.in_seconds(tf) === chartSeconds;
  let plotTotal;
  let plotOsc;
  let plotMA;
  if (isChartTf(currentTf) || n === 0) {
    ({ total: plotTotal, other: plotOsc, ma: plotMA } = chartRatings);
  } else {
    const h = higherOf(currentTf);
    const { r, group, latest } = h;
    const confirmed = cfg.plotConfirmed && currentSeconds > chartSeconds;
    const shown = h.host ? shownOf(currentTf, h, confirmed) : null;
    const toChart = (values) => {
      if (shown)
        return shown.map((k) => confirmed ? k > 0 ? values[k - 1] : NaN : k >= 0 ? values[k] : NaN);
      if (confirmed)
        return mapToChart(values.map((_v, g) => g > 0 ? values[g - 1] : NaN), group, latest, true, false);
      const out = mapToChart(values, group, latest, false, false);
      if (live)
        out[n - 1] = values[group[n - 1]];
      return out;
    };
    plotTotal = toChart(r.total);
    plotOsc = toChart(r.other);
    plotMA = toChart(r.ma);
  }
  const userRating = cfg.ratingSignal === "MAs" ? plotMA : cfg.ratingSignal === "Oscillators" ? plotOsc : plotTotal;
  const risingBuys = countRising();
  const fallingSells = countRising();
  const plot0 = [];
  for (let i = 0; i < n; i++) {
    const u = userRating[i];
    const condBuy = gt(u, LEVEL_WEAK);
    const condSell = lt(u, -LEVEL_WEAK);
    const rb = risingBuys(condBuy ? u : 0);
    const fs = fallingSells(condSell ? u : 0);
    const gradientLvl = condBuy ? rb : condSell ? fs : 0;
    const buyColor = color.from_gradient(u, 0, 0.2, cfg.colNeutral, cfg.colStrongBuy);
    const sellColor = color.from_gradient(u, -0.2, 0, cfg.colStrongSell, cfg.colNeutral);
    const gradColor = color.from_gradient(u, -0.2, 0.2, sellColor, buyColor);
    plot0.push({
      time: bars[i].time,
      value: Number.isFinite(u) ? u : NaN,
      color: String(color.new(gradColor, 50 - gradientLvl * 10))
    });
  }
  const tables = [];
  if (n > 0) {
    const { timeframes, enabled } = tableTimeframes(cfg, currentTf);
    const last = n - 1;
    const lower = lowerTimeframes(cfg, currentTf, chartTf);
    const lowerBars = lower.length ? symbolBarsOf(lower.map((tf) => ({ symbol: tickeridOf(chart), timeframe: tf })), chart) : [];
    const statusesOf = (tf) => {
      const st = (r, k) => k < 0 ? null : [ratingStatus(r.total[k]), ratingStatus(r.other[k]), ratingStatus(r.ma[k])];
      let res;
      const li = lower.findIndex((t) => tfKey(t) === tfKey(tf));
      if (li >= 0) {
        const lb = lowerBars[li];
        const r = calcRatingAll(lb);
        const idx = securityOtherValues(
          bars,
          lb,
          tf,
          lb.map((_b, k) => k),
          otherSymbolChart(bars, chart),
          { other: chart?.timezone ? { timezone: chart.timezone, session: chart.session } : void 0 }
        );
        res = st(r, Number.isNaN(idx[last]) ? -1 : idx[last]);
      } else if (isChartTf(tf)) {
        res = st(chartRatings, last);
      } else {
        const h = higherOf(tf);
        res = st(h.r, h.host ? shownOf(tf, h, false)[last] : live ? h.group[last] : h.latest[last]);
      }
      return res ? [res[0], res[1], res[2]] : ["", "", ""];
    };
    const bg = (status) => {
      switch (status) {
        case "Sell":
          return cfg.colSell;
        case "Strong\nSell":
          return cfg.colStrongSell;
        case "Buy":
          return cfg.colBuy;
        case "Strong\nBuy ":
          return cfg.colStrongBuy;
        case "Neutral":
          return cfg.colNeutral;
        case "-":
          return cfg.colNeutral;
        default:
          return cfg.tableTitleColor;
      }
    };
    const align = (text) => text === "MAs" || text === "Osc" || text === "All" || text === "-" ? "center" : "left";
    const textSize = cfg.tableSizeInput;
    const cells = [];
    const addCell = (column, row2, text) => {
      cells.push({
        column,
        row: row2,
        text,
        textColor: cfg.colText,
        textHAlign: align(text),
        textVAlign: "center",
        bgColor: bg(text),
        textSize
      });
    };
    let row = 0;
    for (let i = 0; i < enabled.length; i++) {
      if (!enabled[i])
        continue;
      const [all, osc, mas] = i === 0 ? ["All", "Osc", "MAs"] : statusesOf(timeframes[i]);
      addCell(0, row, timeframes[i]);
      if (cfg.ratingSignal === "All") {
        addCell(1, row, mas);
        addCell(2, row, osc);
        addCell(3, row, all);
      } else if (cfg.ratingSignal === "Oscillators") {
        addCell(1, row, osc);
      } else if (cfg.ratingSignal === "MAs") {
        addCell(1, row, mas);
      }
      row += 1;
    }
    tables.push({
      position: `${cfg.tableYPosInput}_${cfg.tableXPosInput}`,
      columns: 4,
      rows: 7,
      cells,
      frameColor: "#ffffff",
      frameWidth: 2,
      borderColor: "#ffffff",
      borderWidth: 1
    });
  }
  const hlines = [
    { value: 1, options: { title: "Level", color: String(color.new(cfg.colBuy, 50)), linestyle: "solid", linewidth: 1 } },
    { value: 0.5, options: { title: "Level", color: String(color.new(cfg.colBuy, 50)), linestyle: "dashed", linewidth: 1 } },
    { value: -1, options: { title: "Level", color: String(color.new(cfg.colSell, 50)), linestyle: "solid", linewidth: 1 } },
    { value: -0.5, options: { title: "Level", color: String(color.new(cfg.colSell, 50)), linestyle: "dashed", linewidth: 1 } }
  ];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    hlines,
    tables,
    alerts: alertStates(alertConditions, bars, [
      crossedUnder(userRating, -LEVEL_WEAK),
      crossedOver(userRating, LEVEL_WEAK),
      crossedUnder(userRating, -LEVEL_STRONG),
      crossedOver(userRating, LEVEL_STRONG)
    ])
  };
}
var TechnicalRatingsStandard = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  requiredSymbols,
  alertConditions
};
export {
  TechnicalRatingsStandard,
  alertConditions,
  calculate,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
