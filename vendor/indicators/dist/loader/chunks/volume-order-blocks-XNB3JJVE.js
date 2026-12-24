import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/volume-order-blocks.ts
import { ta, str, color, array, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  length1: 5,
  midLine: true,
  trendShadow: true,
  col1: "#26ba9f",
  col2: "#6626ba"
};
var inputConfig = [
  { id: "length1", type: "int", title: "Sensitivity Detection: ", defval: 5 },
  { id: "midLine", type: "bool", title: "Mid Line", defval: true },
  { id: "trendShadow", type: "bool", title: "Trend Shadow", defval: true },
  { id: "col1", type: "color", title: "", defval: "#26ba9f", inline: "col" },
  { id: "col2", type: "color", title: "", defval: "#6626ba", inline: "col" }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Slow EMA", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Volume Order Blocks [BigBeluga]",
  shortTitle: "Volume Order Blocks [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var naLevel = () => ({ indx: NaN, upper: NaN, lower: NaN, mid: NaN, vol: NaN });
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length1 = Math.trunc(cfg.length1);
  const length2 = length1 + 13;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const closeS = new Series(bars, (b) => b.close);
  const ema1S = ta.ema(closeS, length1);
  const ema2S = ta.ema(closeS, length2);
  const ema1 = A(ema1S);
  const ema2 = A(ema2S);
  const crossOver = ta.crossover(ema1S, ema2S).toArray();
  const crossUnder = ta.crossunder(ema1S, ema2S).toArray();
  const lowest = A(ta.lowest(new Series(bars, (b) => b.low), length2));
  const highest = A(ta.highest(new Series(bars, (b) => b.high), length2));
  const highestDiff = callsite.highest();
  const lowestDiff = callsite.lowest();
  const fillColors = new Array(n);
  for (let i = 0; i < n; i++) {
    const diff = ema2[i] - ema1[i];
    if (!cfg.trendShadow)
      fillColors[i] = "transparent";
    else if (gt(diff, 0))
      fillColors[i] = String(color.from_gradient(diff, 0, highestDiff(diff, 100), null, cfg.col2));
    else
      fillColors[i] = String(color.from_gradient(diff, lowestDiff(diff, 100), 0, cfg.col1, null));
  }
  const atrHighest = A(ta.highest(ta.atr(bars, 200), 200));
  const lowerLvl = [];
  const upperLvl = [];
  let volUp = 0;
  let volDn = 0;
  const at = (list, i) => list[i < 0 ? list.length + i : i];
  const put = (list, i, l) => {
    list[i < 0 ? list.length + i : i] = l;
  };
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const confirmed = i < n - 1 || lastConfirmed;
    const atr = atrHighest[i] * 3;
    const atr1 = atrHighest[i] * 2;
    if (crossOver[i] && confirmed) {
      volUp = 0;
      for (let k = 1; k <= length2; k++) {
        if (k > i || !eq(bars[i - k].low, lowest[i]))
          continue;
        for (let j = 0; j <= k; j++)
          volUp += bars[i - j].volume ?? NaN;
        let src = Math.min(bars[i - k].open, bars[i - k].close);
        if (lt(src - lowest[i], atr1 * 0.5))
          src = lowest[i] + atr1 * 0.5;
        lowerLvl.push({ indx: i - k, upper: src, lower: lowest[i], mid: (src + lowest[i]) / 2, vol: volUp });
      }
    }
    if (crossUnder[i] && confirmed) {
      volDn = 0;
      for (let k = 1; k <= length2; k++) {
        if (k > i || !eq(bars[i - k].high, highest[i]))
          continue;
        for (let j = 0; j <= k; j++)
          volDn += bars[i - j].volume ?? NaN;
        let src = Math.max(bars[i - k].open, bars[i - k].close);
        if (lt(highest[i] - src, atr1 * 0.5))
          src = highest[i] - atr1 * 0.5;
        upperLvl.push({ indx: i - k, upper: highest[i], lower: src, mid: (src + highest[i]) / 2, vol: volDn });
      }
    }
    for (const [list, bullish] of [[lowerLvl, true], [upperLvl, false]]) {
      if (list.length === 0)
        continue;
      for (let k = 0; k < list.length; k++) {
        const l = at(list, k);
        const l1 = at(list, k - 1);
        if (lt(Math.abs(l.mid - l1.mid), atr))
          put(list, k - 1, naLevel());
        if (bullish ? lt(b.close, l.lower) : gt(b.close, l.upper))
          put(list, k, naLevel());
      }
      if (list.length > 15)
        list.shift();
    }
  }
  const lines = [];
  const labels = [];
  const linefills = [];
  if (n > 0) {
    const last = bars[n - 1].time;
    const textColor = foregroundColorOf(chart);
    for (const [list, css] of [[lowerLvl, cfg.col1], [upperLvl, cfg.col2]]) {
      if (list.length === 0)
        continue;
      const total = array.sum(list.map((l) => l.vol));
      for (const l of list) {
        if (isNaN(l.indx) || isNaN(l.upper) || isNaN(l.lower) || isNaN(l.mid))
          continue;
        const time1 = bars[l.indx].time;
        const upper = { time1, price1: l.upper, time2: last, price2: l.upper, color: css, width: 2 };
        const lower = { time1, price1: l.lower, time2: last, price2: l.lower, color: css, width: 2 };
        lines.push(upper, lower, {
          time1,
          price1: l.mid,
          time2: last,
          price2: l.mid,
          color: cfg.midLine ? css : "transparent",
          style: "dashed"
        });
        labels.push({
          time: last,
          price: l.mid,
          text: `\u2B9C ${str.tostring(l.vol / total * 100, "percent")} (${str.tostring(l.vol, "volume")})`,
          style: "label_left",
          color: "transparent",
          textColor
        });
        linefills.push({ line1: upper, line2: lower, color: String(color.new(css, 90)) });
      }
    }
  }
  const point = (values) => bars.map((b, i) => ({ time: b.time, value: values[i] }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: point(ema1), plot1: point(ema2) },
    fills: [{ plot1: "plot0", plot2: "plot1", colors: fillColors }],
    lines,
    labels,
    linefills
  };
}
var VolumeOrderBlocks = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeOrderBlocks,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
