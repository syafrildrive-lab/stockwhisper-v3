import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/maket-strat-absorption-bubbles.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  showDots: true,
  limitFactor: 0.1,
  lookbackperiod: 100
};
var inputConfig = [
  { id: "showDots", type: "bool", title: "Show Bubbles?", defval: true },
  { id: "limitFactor", type: "float", title: "Absorption Threshold", defval: 0.1, min: 0.1, step: 0.1 },
  { id: "lookbackperiod", type: "int", title: "Lookback Period", defval: 100 }
];
var plotConfig = [];
var metadata = {
  title: "Maket Strat Absorption Bubbles",
  shortTitle: "Maket Strat Absorption Bubbles",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const t = cfg.limitFactor;
  const bullBubbleColor = String(color.rgb(0, 120, 0));
  const bearBubbleColor = String(color.rgb(150, 0, 0));
  const bullBarColor = String(color.rgb(0, 180, 0));
  const bearBarColor = String(color.rgb(180, 0, 0));
  const sizes = ["small", "normal", "large", "huge", "huge"];
  const volume = new Series(bars, (b) => b.volume ?? NaN);
  const volStDev = ta.stdev(volume, cfg.lookbackperiod).toArray();
  const markers = [];
  const barColors = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const buyFlags = [], sellFlags = [], anyFlags = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const volData = b.volume ?? NaN;
    const midPrice = (b.high + b.low) / 2;
    const sd = volStDev[i] ?? NaN;
    const scaledVol = ne(sd, 0) ? volData / sd : 0;
    const cond = [
      cfg.showDots && ge(scaledVol, t) && lt(scaledVol, t + 1),
      cfg.showDots && ge(scaledVol, t + 1) && lt(scaledVol, t + 2),
      cfg.showDots && ge(scaledVol, t + 2) && lt(scaledVol, t + 3),
      cfg.showDots && ge(scaledVol, t + 3) && lt(scaledVol, t + 6),
      cfg.showDots && ge(scaledVol, t + 6)
    ];
    const bullBar = gt(b.close, b.open);
    const bearBar = lt(b.close, b.open);
    const topWick = b.high;
    const topBody = Math.max(b.open, b.close);
    const lowBody = Math.min(b.open, b.close);
    const bottomWick = b.low;
    const upperZone = ge(midPrice, topBody) && le(midPrice, topWick);
    const lowerZone = le(midPrice, lowBody) && ge(midPrice, bottomWick);
    const validUp = upperZone;
    const validDn = lowerZone;
    const anyBubble = cond.some(Boolean);
    const confirmed = i < bars.length - 1 || lastConfirmed;
    buyFlags.push(anyBubble && validDn && confirmed);
    sellFlags.push(anyBubble && validUp && confirmed);
    anyFlags.push(anyBubble && (validUp || validDn) && confirmed);
    if (!isNaN(midPrice)) {
      for (let k = 0; k < 5; k++) {
        if (cond[k] && validUp) {
          markers.push({
            time: b.time,
            id: `shape${k}`,
            position: "atPriceMiddle",
            price: midPrice,
            shape: "circle",
            color: bearBubbleColor,
            size: sizes[k]
          });
        }
      }
      for (let k = 0; k < 5; k++) {
        if (cond[k] && validDn) {
          markers.push({
            time: b.time,
            id: `shape${5 + k}`,
            position: "atPriceMiddle",
            price: midPrice,
            shape: "circle",
            color: bullBubbleColor,
            size: sizes[k]
          });
        }
      }
    }
    const insideBody = gt(midPrice, lowBody) && lt(midPrice, topBody);
    const heavyVolBody = gt(scaledVol, t + 2);
    if (insideBody && heavyVolBody && bullBar)
      barColors.push({ time: b.time, color: bullBarColor });
    if (insideBody && heavyVolBody && bearBar)
      barColors.push({ time: b.time, color: bearBarColor });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags, anyFlags])
  };
}
var alertConditions = [
  {
    id: "alert0",
    title: "Maket Strat Buying Absorption Bubble",
    message: "Maket Strat Absorption Bubbles: Buying absorption bubble detected. Buyers may be absorbing selling pressure."
  },
  {
    id: "alert1",
    title: "Maket Strat Selling Absorption Bubble",
    message: "Maket Strat Absorption Bubbles: Selling absorption bubble detected. Sellers may be absorbing buying pressure."
  },
  { id: "alert2", title: "Maket Strat Absorption Bubble", message: "Maket Strat Absorption Bubbles: Absorption bubble detected." }
];
var MaketStratAbsorptionBubbles = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MaketStratAbsorptionBubbles,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
