import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/absorption-bubbles.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  showDots: true,
  limitFactor: 0.1,
  lookbackperiod: 100
};
var inputConfig = [
  { id: "showDots", type: "bool", title: "Show Bubbles?", defval: true, group: "Absorption Bubbles" },
  { id: "limitFactor", type: "float", title: "Absorption Threshold", defval: 0.1, min: 0.1, step: 0.1, group: "Absorption Bubbles" },
  { id: "lookbackperiod", type: "int", title: "Lookback Period", defval: 100, group: "Absorption Bubbles" }
];
var plotConfig = [];
var metadata = {
  title: "Absorption Bubbles",
  shortTitle: "Absorption Bubbles",
  overlay: true
};
var alertConditions = [
  { id: "alert0", title: "Buying Absorption", message: "Absorption detected: Buyers absorbed selling pressure" },
  { id: "alert1", title: "Selling Absorption", message: "Absorption detected: Sellers absorbed buying pressure" },
  { id: "alert2", title: "Absorption (Any)", message: "Absorption detected: Buying or Selling absorption event" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function isWhite(c) {
  const s = c.trim().toUpperCase();
  if (s === "#FFF" || s === "#FFFFFF" || s === "#FFFFFFFF" || s === "WHITE")
    return true;
  const m = /^RGBA?\(\s*255\s*,\s*255\s*,\s*255\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
  return m !== null && (m[1] === void 0 || Number(m[1]) === 1);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const t = cfg.limitFactor;
  const whiteChart = isWhite(backgroundColorOf(chart));
  const upFrom = whiteChart ? color.new(color.green, 100) : color.rgb(35, 73, 35, 15);
  const upTo = color.rgb(0, 217, 0, 70);
  const dnFrom = whiteChart ? color.new(color.red, 100) : color.rgb(77, 34, 34, 15);
  const dnTo = color.rgb(219, 0, 0, 70);
  const bullBarColor = String(color.rgb(0, 255, 0));
  const bearBarColor = String(color.rgb(255, 132, 132));
  const sizes = ["tiny", "small", "normal", "large", "huge"];
  const volume = new Series(bars, (b) => b.volume ?? NaN);
  const volStDev = ta.stdev(volume, cfg.lookbackperiod).toArray();
  const markers = [];
  const barColors = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const buyFlags = [], sellFlags = [], anyFlags = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const midPrice = (b.high + b.low) / 2;
    const scaledVol = (b.volume ?? NaN) / (volStDev[i] ?? NaN);
    const cond = [
      cfg.showDots && ge(scaledVol, t) && lt(scaledVol, t + 1),
      cfg.showDots && ge(scaledVol, t + 1) && lt(scaledVol, t + 2),
      cfg.showDots && ge(scaledVol, t + 2) && lt(scaledVol, t + 3),
      cfg.showDots && ge(scaledVol, t + 3) && lt(scaledVol, t + 6),
      cfg.showDots && ge(scaledVol, t + 6)
    ];
    const bullBar = gt(b.close, b.open);
    const bearBar = lt(b.close, b.open);
    const topBody = Math.max(b.open, b.close);
    const lowBody = Math.min(b.open, b.close);
    const validUp = ge(midPrice, topBody) && le(midPrice, b.high);
    const validDn = le(midPrice, lowBody) && ge(midPrice, b.low);
    const confirmed = i < bars.length - 1 || lastConfirmed;
    const anyCond = cond.some((c) => c);
    buyFlags.push(anyCond && validDn && confirmed);
    sellFlags.push(anyCond && validUp && confirmed);
    anyFlags.push(anyCond && (validUp || validDn) && confirmed);
    if (!isNaN(midPrice)) {
      for (let k = 0; k < 5; k++) {
        if (cond[k] && validUp) {
          markers.push({
            time: b.time,
            position: "atPriceMiddle",
            price: midPrice,
            shape: "circle",
            color: String(color.from_gradient(scaledVol, 0, 8, upFrom, upTo)),
            size: sizes[k],
            id: `shape${k}`
          });
        }
      }
      for (let k = 0; k < 5; k++) {
        if (cond[k] && validDn) {
          markers.push({
            time: b.time,
            position: "atPriceMiddle",
            price: midPrice,
            shape: "circle",
            color: String(color.from_gradient(scaledVol, 0, 8, dnFrom, dnTo)),
            size: sizes[k],
            id: `shape${k + 5}`
          });
        }
      }
    }
    const insideBody = gt(midPrice, lowBody) && lt(midPrice, topBody);
    const heavyVolBody = gt(scaledVol, t + 2);
    if (insideBody && heavyVolBody && bullBar)
      barColors.push({ time: b.time, color: bullBarColor, id: "barcolor0" });
    if (insideBody && heavyVolBody && bearBar)
      barColors.push({ time: b.time, color: bearBarColor, id: "barcolor1" });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags, anyFlags])
  };
}
var AbsorptionBubbles = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AbsorptionBubbles,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
