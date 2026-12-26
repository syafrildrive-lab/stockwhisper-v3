import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/standard/linreg-channel.ts
import { str, color, getSource } from "oakscriptjs";
var defaultInputs = {
  length: 100,
  source: "close",
  useUpperDev: true,
  upperMult: 2,
  useLowerDev: true,
  lowerMult: 2,
  showPearson: true,
  extendLeft: false,
  extendRight: true,
  colorUpper: "rgba(41, 98, 255, 0.15)",
  colorLower: "rgba(242, 54, 69, 0.15)"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 100, min: 1, max: 5e3 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "useUpperDev", type: "bool", title: "Upper Deviation", defval: true, inline: "Upper Deviation", group: "Channel Settings", display: "none" },
  { id: "upperMult", type: "float", title: "", defval: 2, inline: "Upper Deviation", group: "Channel Settings", active: "useUpperDev" },
  { id: "useLowerDev", type: "bool", title: "Lower Deviation", defval: true, inline: "Lower Deviation", group: "Channel Settings", display: "none" },
  { id: "lowerMult", type: "float", title: "", defval: 2, inline: "Lower Deviation", group: "Channel Settings", active: "useLowerDev" },
  { id: "showPearson", type: "bool", title: "Show Pearson's R", defval: true, group: "Display Settings", display: "none" },
  { id: "extendLeft", type: "bool", title: "Extend Lines Left", defval: false, group: "Display Settings", display: "none" },
  { id: "extendRight", type: "bool", title: "Extend Lines Right", defval: true, group: "Display Settings", display: "none" },
  { id: "colorUpper", type: "color", title: "", defval: "rgba(41, 98, 255, 0.15)", inline: "Color Settings", group: "Color Settings" },
  { id: "colorLower", type: "color", title: "", defval: "rgba(242, 54, 69, 0.15)", inline: "Color Settings", group: "Color Settings" }
];
var plotConfig = [];
var metadata = {
  title: "Linear Regression Channel",
  shortTitle: "LinReg",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
var alertConditions = [
  { id: "alert0", title: "Regression Channel Exited", message: "Price left the regression channel" },
  { id: "alert1", title: "Switched to Uptrend", message: "Regression channel turned up" },
  { id: "alert2", title: "Switched to Downtrend", message: "Regression channel turned down" }
];
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const noAlerts = () => alertStates(alertConditions, bars, []);
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: [],
    linefills: [],
    labels: [],
    alerts: []
  };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const last = n - 1;
  if (n === 0 || length <= 1)
    return { ...result, alerts: noAlerts() };
  const srcValues = getSource(bars, cfg.source);
  const src = (i) => last - i >= 0 ? srcValues[last - i] : NaN;
  const high = (i) => last - i >= 0 ? bars[last - i].high : NaN;
  const low = (i) => last - i >= 0 ? bars[last - i].low : NaN;
  let sumX = 0;
  let sumY = 0;
  let sumXSqr = 0;
  let sumXY = 0;
  for (let i = 0; i <= length - 1; i++) {
    const val2 = src(i);
    const per = i + 1;
    sumX += per;
    sumY += val2;
    sumXSqr += per * per;
    sumXY += val2 * per;
  }
  const slope = (length * sumXY - sumX * sumY) / (length * sumXSqr - sumX * sumX);
  const average = sumY / length;
  const intercept = average - slope * sumX / length + slope;
  let upDev = 0;
  let dnDev = 0;
  let stdDevAcc = 0;
  let dsxx = 0;
  let dsyy = 0;
  let dsxy = 0;
  const periods = length - 1;
  const daY = intercept + slope * periods / 2;
  let val = intercept;
  for (let j = 0; j <= periods; j++) {
    let price = high(j) - val;
    if (gt(price, upDev))
      upDev = price;
    price = val - low(j);
    if (gt(price, dnDev))
      dnDev = price;
    price = src(j);
    const dxt = price - average;
    const dyt = val - daY;
    price -= val;
    stdDevAcc += price * price;
    dsxx += dxt * dxt;
    dsyy += dyt * dyt;
    dsxy += dxt * dyt;
    val += slope;
  }
  const stdDev = Math.sqrt(stdDevAcc / (periods === 0 ? 1 : periods));
  const pearsonR = eq(dsxx, 0) || eq(dsyy, 0) ? 0 : dsxy / Math.sqrt(dsxx * dsyy);
  const startPrice = intercept + slope * (length - 1);
  const endPrice = intercept;
  const upperOffset = cfg.useUpperDev ? cfg.upperMult * stdDev : upDev;
  const lowerOffset = cfg.useLowerDev ? -cfg.lowerMult * stdDev : -dnDev;
  const upperStartPrice = startPrice + upperOffset;
  const upperEndPrice = endPrice + upperOffset;
  const lowerStartPrice = startPrice + lowerOffset;
  const lowerEndPrice = endPrice + lowerOffset;
  const extend = cfg.extendLeft && cfg.extendRight ? "both" : cfg.extendLeft ? "left" : cfg.extendRight ? "right" : "none";
  const time1 = barTime(bars, last - length + 1, barInterval(bars));
  const time2 = bars[last].time;
  const opaqueUpper = String(color.new(cfg.colorUpper, 0));
  const lineOf = (p1, p2, c) => Number.isNaN(p1) || Number.isNaN(p2) || Number.isNaN(time1) ? null : { time1, price1: p1, time2, price2: p2, color: c, width: 1, style: "solid", extend };
  const baseLine = lineOf(startPrice, endPrice, String(color.new(cfg.colorLower, 0)));
  const upper = lineOf(upperStartPrice, upperEndPrice, opaqueUpper);
  const lower = lineOf(lowerStartPrice, lowerEndPrice, opaqueUpper);
  for (const l of [baseLine, upper, lower])
    if (l)
      result.lines.push(l);
  if (upper && baseLine)
    result.linefills.push({ line1: upper, line2: baseLine, color: cfg.colorUpper });
  if (baseLine && lower)
    result.linefills.push({ line1: baseLine, line2: lower, color: cfg.colorLower });
  if (cfg.showPearson && !Number.isNaN(pearsonR) && !Number.isNaN(lowerStartPrice) && !Number.isNaN(time1)) {
    result.labels.push({
      time: time1,
      price: lowerStartPrice,
      text: str.tostring(pearsonR, "#.################"),
      color: String(color.new("#FFFFFF", 100)),
      textColor: opaqueUpper,
      size: "normal",
      style: "label_up"
    });
  }
  const trendAt = (end) => {
    if (end - length + 1 < 0)
      return NaN;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (let k = 0; k <= length - 1; k++) {
      const v = srcValues[end - k];
      const per = k + 1;
      sx += per;
      sy += v;
      sxx += per * per;
      sxy += v * per;
    }
    const sl = (length * sxy - sx * sy) / (length * sxx - sx * sx);
    return Math.sign(sl * (length - 1));
  };
  const flags = [new Array(n).fill(false), new Array(n).fill(false), new Array(n).fill(false)];
  const s = srcValues[last];
  flags[0][last] = upper !== null && s > upperEndPrice || lower !== null && s < lowerEndPrice;
  const trend = trendAt(last);
  const prevTrend = trendAt(last - 1);
  flags[1][last] = prevTrend >= 0 && trend < 0;
  flags[2][last] = prevTrend <= 0 && trend > 0;
  result.alerts = alertStates(alertConditions, bars, flags);
  return result;
}
var LinearRegressionChannelStandard = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  LinearRegressionChannelStandard,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
