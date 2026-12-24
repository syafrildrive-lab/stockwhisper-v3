import {
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  periodStarts,
  securityStarts,
  sessionFlags
} from "./chunk-CWB3MYXU.js";

// src/community/volume-profile-per-day-with-support.ts
import { array } from "oakscriptjs";
var defaultInputs = {
  periodTime: 10,
  resolution: 500,
  showFrom: 3,
  showVolumeBars: true,
  showVpocLine: true,
  showSupportLine: true,
  showResLine: true,
  showHLine: true,
  showLLine: true,
  showLabels: true,
  vpocColor: "rgba(255, 235, 59, 0.9)",
  highLowColor: "rgba(33, 150, 243, 0.5)",
  volumeBarsColor: "rgba(76, 175, 80, 0.3)",
  supColor: "rgba(255, 82, 82, 0.9)",
  resColor: "rgba(76, 175, 80, 0.9)"
};
var inputConfig = [
  { id: "periodTime", type: "int", title: "Number of days (Min: 3, Max: 500)", defval: 10, min: 3, max: 500 },
  { id: "resolution", type: "int", title: "calculation resolution (Min: 400, Max: 700)", defval: 500, min: 400, max: 700 },
  { id: "showFrom", type: "int", title: "show support/resistance since (Min: 2, Max: 45)", defval: 3, min: 2, max: 45 },
  { id: "showVolumeBars", type: "bool", title: "Show volume bars (If selected, maximum days are 17)", defval: true },
  { id: "showVpocLine", type: "bool", title: "Show VPOC line", defval: true },
  { id: "showSupportLine", type: "bool", title: "Show support line", defval: true },
  { id: "showResLine", type: "bool", title: "Show resistance line", defval: true },
  { id: "showHLine", type: "bool", title: "Show high line", defval: true },
  { id: "showLLine", type: "bool", title: "Show low line", defval: true },
  { id: "showLabels", type: "bool", title: "Show from days label", defval: true },
  { id: "vpocColor", type: "color", title: "VPOC color", defval: "rgba(255, 235, 59, 0.9)" },
  { id: "highLowColor", type: "color", title: "High-low lines color", defval: "rgba(33, 150, 243, 0.5)" },
  { id: "volumeBarsColor", type: "color", title: "Volume bars color", defval: "rgba(76, 175, 80, 0.3)" },
  { id: "supColor", type: "color", title: "Support line color", defval: "rgba(255, 82, 82, 0.9)" },
  { id: "resColor", type: "color", title: "Resistance line color", defval: "rgba(76, 175, 80, 0.9)" }
];
var plotConfig = [];
var metadata = {
  title: "VP-Period",
  shortTitle: "VP-Period",
  overlay: true
};
var MAX_LINES = 500;
var DAY_MS = 864e5;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function forRange(from, to, body) {
  if (Number.isNaN(from) || Number.isNaN(to))
    return;
  if (from <= to)
    for (let i = from; i <= to; i++)
      body(i);
  else
    for (let i = from; i >= to; i--)
      body(i);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { resolution, showFrom } = cfg;
  const n = bars.length;
  const unit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const timeMs = (i) => bars[i].time * unit;
  const flags = sessionFlags(bars, chart);
  const dayStarts = flags ? securityStarts(bars, "1D", chart) : periodStarts(bars, "1440", chart);
  const T = (i) => i < 0 || flags && !flags.ismarket[i] ? NaN : dayStarts[i] * unit;
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const V = (i) => i >= 0 ? bars[i].volume ?? NaN : NaN;
  const startTime = nowOf(chart) - cfg.periodTime * DAY_MS;
  let lines = [];
  const addLine = (l) => {
    lines.push(l);
    if (lines.length > MAX_LINES + 5)
      lines = lines.slice(lines.length - MAX_LINES);
  };
  const labels = [];
  const allYs = new Array(showFrom).fill(0);
  const ysTime = new Array(showFrom).fill(0);
  const isSupport = new Array(showFrom).fill(true);
  let barOffset = NaN;
  let wasFirstInRange = false;
  const proportion = Math.trunc(resolution / 40);
  for (let i = 0; i < n; i++) {
    const t = T(i);
    const tPrev = T(i - 1);
    const time = timeMs(i);
    const isLast = i === n - 1;
    barOffset = wasFirstInRange ? 0 : barOffset + 1;
    const isFirst = Number.isNaN(tPrev) && !Number.isNaN(t) || tPrev < t;
    const isFirstInRange = isFirst && t > startTime;
    wasFirstInRange = isFirstInRange;
    if (!isFirstInRange && !isLast)
      continue;
    const ncandles = barOffset;
    let lowPrice = 0;
    let highPrice = 0;
    forRange(1, ncandles, (k) => {
      const cur = L(i - k);
      if (lt(cur, lowPrice) || eq(lowPrice, 0))
        lowPrice = cur;
    });
    forRange(1, ncandles, (k) => {
      const cur = H(i - k);
      if (gt(cur, highPrice) || eq(highPrice, 0))
        highPrice = cur;
    });
    const diff = (highPrice - lowPrice) / resolution;
    const rangePrices = [];
    for (let j = 0; j <= resolution; j++)
      rangePrices.push(lowPrice + diff * (j + 1));
    const totalVol = new Array(resolution).fill(0);
    forRange(0, ncandles, (k) => {
      const hi = H(i - k);
      const lo = L(i - k);
      const vol = V(i - k);
      const v = Number.isNaN(vol) ? 0 : vol;
      const inside = [];
      for (let j = 0; j <= resolution - 1; j++) {
        if (gt(hi, rangePrices[j]) && lt(lo, rangePrices[j]))
          inside.push(j);
      }
      for (const j of inside)
        totalVol[j] += v / inside.length;
    });
    const maxV = array.max(totalVol);
    const maxVIndex = array.indexof(totalVol, maxV);
    const vpoc = diff * maxVIndex + lowPrice;
    if (isFirstInRange) {
      let ys;
      if (gt(highPrice - vpoc, vpoc - lowPrice))
        ys = vpoc - (highPrice - vpoc);
      else
        ys = vpoc + (vpoc - lowPrice);
      isSupport.shift();
      isSupport.push(!gt(ys, highPrice));
      allYs.shift();
      allYs.push(ys);
      ysTime.shift();
      ysTime.push(t);
    }
    if (isLast) {
      for (let k = 0; k <= showFrom - 1; k++) {
        const ys = allYs[k];
        const timeBack = Math.trunc(ysTime[k]);
        const dashed = (color) => addLine({ x1: timeBack, y1: ys, x2: time + DAY_MS, y2: ys, color, width: 2, dashed: true });
        if (isSupport[k]) {
          if (cfg.showSupportLine)
            dashed(cfg.supColor);
        } else if (cfg.showResLine) {
          dashed(cfg.resColor);
        }
        if (cfg.showLabels) {
          labels.push({
            time: (time + DAY_MS) / unit,
            price: ys,
            text: `From days: ${showFrom - k}`,
            color: "#2196F3",
            textColor: "#363A45",
            style: "label_down"
          });
        }
      }
    }
    const lastTime = Math.trunc(tPrev);
    let difTime = time - lastTime;
    difTime = gt(difTime / DAY_MS, 1.5) ? difTime / 9 : difTime / 3;
    for (let j = 0; j <= resolution - 1; j++) {
      const normVol = totalVol[j] / maxV;
      const diffT = lastTime + Math.trunc(difTime * normVol);
      if (j % proportion === 0 && cfg.showVolumeBars) {
        addLine({ x1: tPrev, y1: rangePrices[j], x2: diffT, y2: rangePrices[j], color: cfg.volumeBarsColor, width: 2, dashed: false });
      }
    }
    if (cfg.showLLine)
      addLine({ x1: tPrev, y1: lowPrice, x2: time, y2: lowPrice, color: cfg.highLowColor, width: 1, dashed: false });
    if (cfg.showVpocLine)
      addLine({ x1: tPrev, y1: vpoc, x2: time, y2: vpoc, color: cfg.vpocColor, width: 2, dashed: false });
    if (cfg.showHLine)
      addLine({ x1: tPrev, y1: highPrice, x2: time, y2: highPrice, color: cfg.highLowColor, width: 1, dashed: false });
  }
  const drawn = (l) => [l.x1, l.y1, l.x2, l.y2].every((v) => Number.isFinite(v));
  const outLines = lines.filter(drawn).map((l) => ({
    time1: l.x1 / unit,
    price1: l.y1,
    time2: l.x2 / unit,
    price2: l.y2,
    color: l.color,
    width: l.width,
    ...l.dashed ? { style: "dashed" } : {}
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: outLines,
    labels: labels.filter((l) => Number.isFinite(l.price))
  };
}
var VolumeProfilePerDayWithSupport = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeProfilePerDayWithSupport,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
