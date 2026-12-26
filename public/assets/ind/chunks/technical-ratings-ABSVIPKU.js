import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/technical-ratings.ts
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
  tfInput: "",
  repaintInput: "On",
  calcsInput: "MAs and Oscillators",
  maInput: 50,
  styleInput: "Columns",
  widthInput: 1,
  colorInput1: "#00FF00",
  showColorInput1: true,
  colorInput2: "#CCCC00",
  showColorInput2: false,
  colorInput3: "#FFFFFF",
  showColorInput3: false,
  colorInput4: "#FF0080",
  showColorInput4: true,
  colorInput5: "#AA00FF",
  showColorInput5: false,
  colorInput6: "#013BCA",
  showColorInput6: false,
  neutColorInput: "#434650",
  dirInput: "None",
  altInput: "On",
  levelUpInput: 0.5,
  levelDnInput: -0.5,
  gradInput: 0,
  alertUpInput: "Long",
  alertDnInput: "Short"
};
var GRP1 = "Calculations";
var GRP2 = "Alert Markers (non-repainting)";
var C_TT = "Pick only one. These are preset colors, but you can modify anyone of them.";
var inputConfig = [
  { id: "tfInput", type: "timeframe", title: "Higher timeframe", defval: "", group: GRP1 },
  { id: "repaintInput", type: "string", title: "Repainting", defval: "On", options: ["On", "Off"], group: GRP1 },
  { id: "calcsInput", type: "string", title: "Rating uses", defval: "MAs and Oscillators", options: ["MAs", "Oscillators", "MAs and Oscillators"], group: GRP1 },
  { id: "maInput", type: "int", title: "Weight of MAs (%)", defval: 50, min: 0, max: 100, step: 10, group: GRP1 },
  { id: "styleInput", type: "string", title: "Plot style", defval: "Columns", options: ["Columns", "Histogram", "Area", "Line"], group: GRP1, inline: "01" },
  { id: "widthInput", type: "int", title: "", defval: 1, min: 1, max: 50, group: GRP1, inline: "01" },
  { id: "colorInput1", type: "color", title: "Bull  ", defval: "#00FF00", group: GRP1, inline: "02", tooltip: C_TT },
  { id: "showColorInput1", type: "bool", title: "", defval: true, group: GRP1, inline: "02" },
  { id: "colorInput2", type: "color", title: "", defval: "#CCCC00", group: GRP1, inline: "02" },
  { id: "showColorInput2", type: "bool", title: "", defval: false, group: GRP1, inline: "02" },
  { id: "colorInput3", type: "color", title: "", defval: "#FFFFFF", group: GRP1, inline: "02" },
  { id: "showColorInput3", type: "bool", title: "", defval: false, group: GRP1, inline: "02" },
  { id: "colorInput4", type: "color", title: "Bear   ", defval: "#FF0080", group: GRP1, inline: "03", tooltip: C_TT },
  { id: "showColorInput4", type: "bool", title: "", defval: true, group: GRP1, inline: "03" },
  { id: "colorInput5", type: "color", title: "", defval: "#AA00FF", group: GRP1, inline: "03" },
  { id: "showColorInput5", type: "bool", title: "", defval: false, group: GRP1, inline: "03" },
  { id: "colorInput6", type: "color", title: "", defval: "#013BCA", group: GRP1, inline: "03" },
  { id: "showColorInput6", type: "bool", title: "", defval: false, group: GRP1, inline: "03" },
  { id: "neutColorInput", type: "color", title: "Neutral", defval: "#434650", group: GRP1, inline: "04" },
  { id: "dirInput", type: "string", title: "Direction", defval: "None", options: ["None", "Longs", "Shorts", "Longs and Shorts"], group: GRP2 },
  { id: "altInput", type: "string", title: "Alternate Longs & Shorts", defval: "On", options: ["On", "Off"], group: GRP2 },
  { id: "levelUpInput", type: "float", title: "Longs Level", defval: 0.5, min: 0, max: 1, step: 0.05, group: GRP2 },
  { id: "levelDnInput", type: "float", title: "Shorts Level", defval: -0.5, min: -1, max: 0, step: 0.05, group: GRP2 },
  { id: "gradInput", type: "float", title: "Cumulative adv./decl.", defval: 0, min: 0, max: 5, step: 1, group: GRP2 },
  { id: "alertUpInput", type: "string", title: "Alert message: Long", defval: "Long", group: GRP2, inline: "11" },
  { id: "alertDnInput", type: "string", title: "Short", defval: "Short", group: GRP2, inline: "11" }
];
var plotConfig = [
  { id: "plot0", title: "Rating", color: "#434650", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "All", color: "#434650", display: "data_window" },
  { id: "plot2", title: "MAs", color: "#434650", display: "data_window" },
  { id: "plot3", title: "Oscillators", color: "#434650", display: "data_window" },
  { id: "plot4", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550", color: "#434650", display: "data_window" },
  { id: "plot5", title: "Advances/Declines", color: "#434650", display: "data_window" }
];
var hlineConfig = [
  { id: "hline_strong_buy", price: 0.5, title: "Strong Buy Level", color: "rgba(0, 255, 0, 0.5)", linestyle: "dashed", linewidth: 1 },
  { id: "hline_buy", price: 0.1, title: "Buy Level", color: "rgba(0, 255, 0, 0.35)", linestyle: "dashed", linewidth: 1 },
  { id: "hline_zero", price: 0, title: "0.0 Level", color: "rgba(120, 123, 134, 0.5)", linestyle: "dashed", linewidth: 1 },
  { id: "hline_sell", price: -0.1, title: "Sell Level", color: "rgba(255, 0, 128, 0.25)", linestyle: "dashed", linewidth: 1 },
  { id: "hline_strong_sell", price: -0.5, title: "Strong Sell Level", color: "rgba(255, 0, 128, 0.5)", linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Technical Ratings",
  shortTitle: "Ratings",
  overlay: false
};
var GRAY = "#787b86";
var SILVER = "#b2b5be";
var FORMAT1 = "\u2003\u2009";
var FORMAT2 = "\u2003\u2003\u2003\u2003\u2009\u2009";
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
    ma.push(array.avg(indRatings));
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
    other.push(array.avg(indRatings));
  }
  return { other, ma };
}
function colorFromRating(rating, bull, bear, neutral) {
  if (gt(rating, LEVEL_STRONG))
    return String(color.new(bull, 20));
  if (gt(rating, LEVEL_WEAK))
    return String(color.new(bull, 50));
  if (lt(rating, -LEVEL_STRONG))
    return String(color.new(bear, 20));
  if (lt(rating, -LEVEL_WEAK))
    return String(color.new(bear, 50));
  return neutral;
}
function textFromRating(rating) {
  if (gt(rating, LEVEL_STRONG))
    return "Strong Buy";
  if (gt(rating, LEVEL_WEAK))
    return "Buy";
  if (lt(rating, -LEVEL_STRONG))
    return "Strong Sell";
  if (lt(rating, -LEVEL_WEAK))
    return "Sell";
  return "Neutral";
}
function signalColor(gradient, bull, bear, neutral) {
  const col = gradient > 0 ? bull : gradient < 0 ? bear : neutral;
  let transp = 100 - Math.abs(gradient) * 20;
  transp = transp === 80 ? 75 : transp;
  return col.toLowerCase() === neutral.toLowerCase() ? col : String(color.new(col, transp));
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
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const repaint = cfg.repaintInput === "On";
  const maWeight = Math.trunc(cfg.maInput) / 100;
  const bullColor = cfg.showColorInput1 ? cfg.colorInput1 : cfg.showColorInput2 ? cfg.colorInput2 : cfg.showColorInput3 ? cfg.colorInput3 : cfg.colorInput1;
  const bearColor = cfg.showColorInput4 ? cfg.colorInput4 : cfg.showColorInput5 ? cfg.colorInput5 : cfg.showColorInput6 ? cfg.colorInput6 : cfg.colorInput4;
  const neutral = cfg.neutColorInput;
  const isBiDirectional = cfg.dirInput === "Longs and Shorts";
  const doLongs = cfg.dirInput === "Longs" || isBiDirectional;
  const doShorts = cfg.dirInput === "Shorts" || isBiDirectional;
  const altInput = cfg.altInput === "On" && isBiDirectional;
  const chartTf = chartTimeframe(bars, chart);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const tf = cfg.tfInput.trim();
  const tfSeconds = tf === "" ? chartSeconds : timeframe.in_seconds(tf);
  const htfUsed = tfSeconds > chartSeconds;
  if (n > 0 && chartSeconds > tfSeconds) {
    throw new Error(`The requested timeframe cannot be lower than the chart's timeframe ('${chartTf}').`);
  }
  const ratingsOf = (b) => {
    const { other, ma } = calcRatingAll(b);
    const tot = ma.map((m, i) => nz(m * maWeight) + nz(other[i] * (1 - maWeight)));
    return { tot, other, ma };
  };
  let ratingTot;
  let ratingOsc;
  let ratingMas;
  if (!htfUsed) {
    const r = ratingsOf(bars);
    ratingTot = r.tot;
    ratingOsc = r.other;
    ratingMas = r.ma;
  } else {
    const sec = higherTimeframeBars(bars, tf, chart);
    const r = ratingsOf(sec.htf);
    const toChart = (values) => repaint ? mapToChart(values, sec.group, sec.latest, false, false) : mapToChart(values.map((_v, g) => g > 0 ? values[g - 1] : NaN), sec.group, sec.latest, true, false);
    ratingTot = toChart(r.tot);
    ratingOsc = toChart(r.other);
    ratingMas = toChart(r.ma);
  }
  const order = cfg.calcsInput === "MAs" ? [ratingMas, ratingOsc, ratingTot] : cfg.calcsInput === "Oscillators" ? [ratingOsc, ratingMas, ratingTot] : [ratingTot, ratingMas, ratingOsc];
  const [userRating, rating2, rating3] = order;
  const risingBuys = countRising();
  const fallingSells = countRising();
  const xUp = ta.crossover(Series.fromArray(bars, userRating), cfg.levelUpInput).toArray();
  const xDn = ta.crossunder(Series.fromArray(bars, userRating), cfg.levelDnInput).toArray();
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const plot5 = [];
  const markers = [];
  const longColor = String(color.new(bullColor, 0));
  const shortColor = String(color.new(bearColor, 0));
  const plotValue = (v) => Number.isFinite(v) ? v : NaN;
  let prevGradient = NaN;
  const alertCalls = [];
  const noRepaintIdx = !htfUsed && repaint ? 1 : 0;
  let lastDirectionUp = null;
  let prevRawLong = false;
  let prevRawShort = false;
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const u = userRating[i];
    const condBuy = gt(u, LEVEL_WEAK);
    const condSell = lt(u, -LEVEL_WEAK);
    const rb = risingBuys(condBuy ? u : 0);
    const fs = fallingSells(condSell ? u : 0);
    const gradientLvl = condBuy ? rb : condSell ? -fs : 0;
    const sigColor = signalColor(gradientLvl, bullColor, bearColor, neutral);
    const totColor = colorFromRating(ratingTot[i], bullColor, bearColor, neutral);
    plot0.push({ time: t, value: plotValue(u), color: sigColor });
    plot1.push({ time: t, value: plotValue(ratingTot[i]), color: totColor });
    plot2.push({ time: t, value: plotValue(ratingMas[i]), color: colorFromRating(ratingMas[i], bullColor, bearColor, neutral) });
    plot3.push({ time: t, value: plotValue(ratingOsc[i]), color: colorFromRating(ratingOsc[i], bullColor, bearColor, neutral) });
    plot4.push({ time: t, value: NaN, color: totColor });
    plot5.push({ time: t, value: gradientLvl, color: sigColor });
    const up = !!xUp[i] && cfg.levelUpInput !== 0;
    const dn = !!xDn[i] && cfg.levelDnInput !== 0;
    const g = cfg.gradInput;
    const gUp = g !== 0 && eq(gradientLvl, g) && lt(prevGradient, g);
    const gDn = g !== 0 && eq(gradientLvl, -g) && gt(prevGradient, -g);
    prevGradient = gradientLvl;
    const rawLong = (up || gUp) && (!altInput || lastDirectionUp === null || !lastDirectionUp) && doLongs;
    const rawShort = (dn || gDn) && (!altInput || lastDirectionUp === null || lastDirectionUp) && doShorts;
    const triggerLong = noRepaintIdx === 1 ? prevRawLong : rawLong;
    const triggerShort = noRepaintIdx === 1 ? prevRawShort : rawShort;
    prevRawLong = rawLong;
    prevRawShort = rawShort;
    if (triggerLong) {
      alertCalls.push({ time: t, message: cfg.alertUpInput, freq: "once_per_bar" });
      lastDirectionUp = true;
    } else if (triggerShort) {
      alertCalls.push({ time: t, message: cfg.alertDnInput, freq: "once_per_bar" });
      lastDirectionUp = false;
    }
    if (triggerLong) {
      markers.push({ time: t, position: "bottom", shape: "circle", color: "transparent", text: "\u25B2", textColor: longColor, size: "tiny", id: "char0" });
    }
    if (triggerShort) {
      markers.push({ time: t, position: "top", shape: "circle", color: "transparent", text: "\u25BC", textColor: shortColor, size: "tiny", id: "char1" });
    }
  }
  const labels = [];
  if (n > 0) {
    const last = n - 1;
    const title1 = cfg.calcsInput === "MAs" ? "MAs" : cfg.calcsInput === "Oscillators" ? "Osc" : "All";
    const title2 = cfg.calcsInput === "MAs" ? "Osc" : "MAs";
    const title3 = cfg.calcsInput === "MAs and Oscillators" ? "Osc" : "All";
    const colors = [ratingTot, ratingMas, ratingOsc].map((r) => colorFromRating(r[last], bullColor, bearColor, neutral));
    const urColor = cfg.calcsInput === "MAs" ? colors[1] : cfg.calcsInput === "Oscillators" ? colors[2] : colors[0];
    const r2Color = cfg.calcsInput === "MAs" ? colors[2] : colors[1];
    const r3Color = cfg.calcsInput === "MAs and Oscillators" ? colors[2] : colors[0];
    const print = (txt, lineNo, textColor) => {
      labels.push({
        time: bars[last].time,
        price: 0,
        text: "\n".repeat(Math.max(0, lineNo - 1)) + txt + "\n".repeat(Math.max(0, 4 - lineNo)),
        color: "#00000000",
        textColor,
        style: "label_left",
        textAlign: "left"
      });
    };
    print(`${FORMAT1}${title1}:`, 1, SILVER);
    print(`${FORMAT1}${title2}:`, 2, GRAY);
    print(`${FORMAT1}${title3}:`, 3, GRAY);
    print(`${FORMAT2}${textFromRating(userRating[last])}`, 1, urColor);
    print(`${FORMAT2}${textFromRating(rating2[last])}`, 2, r2Color);
    print(`${FORMAT2}${textFromRating(rating3[last])}`, 3, r3Color);
  }
  const hlines = [
    { value: LEVEL_STRONG, options: { title: "Strong Buy Level", color: String(color.new(bullColor, 50)), linestyle: "dashed" } },
    { value: LEVEL_WEAK, options: { title: "Buy Level", color: String(color.new(bullColor, 65)), linestyle: "dashed" } },
    { value: 0, options: { title: "0.0 Level", color: String(color.new(GRAY, 50)), linestyle: "dashed" } },
    { value: -LEVEL_WEAK, options: { title: "Sell Level", color: String(color.new(bearColor, 75)), linestyle: "dashed" } },
    { value: -LEVEL_STRONG, options: { title: "Strong Sell Level", color: String(color.new(bearColor, 50)), linestyle: "dashed" } }
  ];
  if (doLongs && cfg.levelUpInput !== 0) {
    hlines.push({ value: cfg.levelUpInput, options: { title: "Long Level", color: bullColor, linestyle: "dotted" } });
  }
  if (doShorts && cfg.levelDnInput !== 0) {
    hlines.push({ value: cfg.levelDnInput, options: { title: "Short Level", color: bearColor, linestyle: "dotted" } });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3, plot4, plot5 },
    hlines,
    markers,
    labels,
    alertCalls
  };
}
var hasAlertFunction = true;
var TechnicalRatings = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, hasAlertFunction };
export {
  TechnicalRatings,
  calculate,
  defaultInputs,
  hasAlertFunction,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
