import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/trend-line-auto.ts
import { ta, Series, timeframe } from "oakscriptjs";
var defaultInputs = {
  limit: 100,
  segment: 55,
  term: 15,
  ray: "right",
  colora: "#00FF00",
  colorb: "#FFFF00"
};
var inputConfig = [
  { id: "limit", type: "int", title: "Bars Limit", defval: 100, min: 10, max: 500, step: 2 },
  { id: "segment", type: "int", title: "Segment Range", defval: 55, min: 1, max: 200, step: 1 },
  { id: "term", type: "int", title: "Fractals Period", defval: 15, min: 3, max: 999, step: 2 },
  { id: "ray", type: "string", title: "Ray Style", defval: "right", options: ["none", "both", "left", "right"] },
  { id: "colora", type: "color", title: "Color Top Line", defval: "#00FF00" },
  { id: "colorb", type: "color", title: "Color Bottom Line", defval: "#FFFF00" }
];
var plotConfig = [
  { id: "plot0", title: "Anchor", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Trend Line Auto",
  shortTitle: "TrendLine",
  overlay: true
};
var MAX_LINES = 50;
function ratioOf(tf) {
  if (!tf)
    return NaN;
  const info = timeframe.info(tf);
  if (info.isseconds)
    return info.multiplier;
  if (info.isminutes)
    return info.multiplier * 60;
  if (info.isdaily)
    return info.multiplier * 86400;
  if (info.isweekly)
    return 86400 * 7;
  return 86400 * 30.5;
}
function calculate(bars, inputs = {}, chart) {
  const { limit, segment, term, ray, colora, colorb } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mid = Math.trunc(term / 2) + 1;
  const highestArr = ta.highest(new Series(bars, (b) => b.high), term).toArray().map((v) => v ?? NaN);
  const lowestArr = ta.lowest(new Series(bars, (b) => b.low), term).toArray().map((v) => v ?? NaN);
  const closePlot = bars.map((b) => ({ time: b.time, value: NaN }));
  const fracUp = new Array(n).fill(NaN);
  const fracDn = new Array(n).fill(NaN);
  for (let i = mid; i < n; i++) {
    if (highestArr[i] === bars[i - mid].high)
      fracUp[i] = bars[i - mid].high;
    if (lowestArr[i] === bars[i - mid].low)
      fracDn[i] = bars[i - mid].low;
  }
  const ms = n > 0 && bars[0].time >= 1e12;
  const ratio = ratioOf(chartTimeframe(bars, chart));
  const since = nowOf(chart) - limit * ratio * 1e3;
  const cal = (x1, y1, x2, y2) => Math.atan((y2 - y1) / (x2 - x1)) / (355 / 113) * 180;
  const created = [];
  const upLin = new Array(n).fill(null);
  const dnLin = new Array(n).fill(null);
  const draw = (dat, i, up) => {
    const t = ms ? bars[i].time : bars[i].time * 1e3;
    if (!(t > since))
      return null;
    let maxv = 90;
    let maxk = 0;
    for (let k = 0; k <= segment - 1; k++) {
      if (i - k < 0 || Number.isNaN(dat[i - k]))
        continue;
      let ang = cal(i - k, dat[i - k], i, dat[i]);
      ang = up ? ang : -ang;
      if (ang < maxv) {
        maxk = k;
        maxv = ang;
      }
    }
    if (!(maxk > 0))
      return null;
    const line = { x1: i - maxk - mid, y1: dat[i - maxk], x2: i - mid, y2: dat[i], up, dotted: false, deleted: false };
    created.push(line);
    if (created.filter((l) => !l.deleted).length > MAX_LINES) {
      const oldest = created.find((l) => !l.deleted);
      if (oldest)
        oldest.deleted = true;
    }
    return line;
  };
  for (let i = 0; i < n; i++) {
    upLin[i] = draw(fracUp, i, true);
    dnLin[i] = draw(fracDn, i, false);
  }
  const priceAt = (l, x) => l.deleted ? NaN : l.y1 + (l.y2 - l.y1) * (x - l.x1) / (l.x2 - l.x1);
  const care = (lin) => {
    const last = n - 1;
    const cls = bars[last].close;
    const chg = highestArr[last] - lowestArr[last];
    let ref = 0;
    for (let k = 0; k <= limit - 1 && last - k >= 0; k++) {
      const l = lin[last - k];
      if (!l)
        continue;
      ref = priceAt(l, last);
      const gap = Math.abs(cls - ref) / chg;
      if (gap > 2 || Math.abs(l.x1 - l.x2) < term)
        l.deleted = true;
      if (gap > 1)
        l.dotted = true;
    }
    return ref;
  };
  const alertFlags = new Array(n).fill(false);
  if (n > 0) {
    const upLim = care(upLin);
    const dnLim = care(dnLin);
    if (n > 1) {
      const c = bars[n - 1].close;
      const c1 = bars[n - 2].close;
      alertFlags[n - 1] = c1 < upLim && c > upLim || c1 > dnLim && c < dnLim || c1 > upLim && c < upLim || c1 < dnLim && c > dnLim;
    }
  }
  const timeAt = (x) => bars[Math.max(0, Math.min(n - 1, x))].time;
  const lines = created.filter((l) => !l.deleted).map((l) => ({
    time1: timeAt(l.x1),
    price1: l.y1,
    time2: timeAt(l.x2),
    price2: l.y2,
    color: l.up ? colora : colorb,
    width: 1,
    style: l.dotted ? "dotted" : "solid",
    extend: ray
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": closePlot },
    lines,
    alerts: alertStates(alertConditions, bars, [alertFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "HarryBot Alert", message: "Defense line is being crossed" }
];
var TrendLineAuto = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  TrendLineAuto,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
