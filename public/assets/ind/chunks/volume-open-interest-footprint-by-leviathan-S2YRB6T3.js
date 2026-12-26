import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  basecurrencyOf,
  foregroundColorOf,
  symbolBarsOf,
  symbolTypeOf,
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";

// src/community/volume-open-interest-footprint-by-leviathan.ts
import { taCore, color, str, math, array } from "oakscriptjs";
var defaultInputs = {
  voltype: "Volume",
  res: 20,
  ntype: "Up/Down",
  pos: "Right",
  st1: 30,
  wid: 40,
  sr: false,
  aggr: false,
  A0: true,
  A1B: false,
  A2B: false,
  A3B: false,
  A4B: false,
  A5B: false,
  A6B: false,
  A7B: false,
  A8B: false,
  A1: "BINANCE:BTCUSDTPERP",
  A1t: false,
  A2: "BYBIT:BTCUSDT.P",
  A2t: false,
  A3: "OKX:BTCUSDT.P",
  A3t: false,
  A4: "BINGX:BTCUSDT",
  A4t: false,
  A5: "BITGET:BTCUSDT.P",
  A5t: false,
  A6: "PHEMEX:BTCUSDT.P",
  A6t: false,
  A7: "MEXC:BTCUSDT.P",
  A7t: false,
  A8: "WOONETWORK:BTCUSDT.P",
  A8t: false,
  ndsize: "Small",
  ndpos: "Center",
  netcol1: "#FF525200",
  netcol2: "#f7525f",
  netcol3: "#4CAF4F00",
  netcol4: "#81c784",
  totcol1: "#2195F300",
  totcol2: "#2962FF",
  pdlcol: "#2195F342",
  hmopt: true
};
var t1 = "Choose the data that will be analyzed and displayed in the bar";
var t2 = "Resolution is the number of rows displayed in a bar. Increasing it will provide more granular data and vice versa. You might need to decrease the resolution when viewing larger ranges";
var t3 = "Total (Total Volume or Total Open Interest Increase), Up/Down (Buy/Sell Volume or OI Increase/Decrease), Delta (Buy Volume - Sell Volume or OI Increase - OI Decrease)";
var t4 = "This input moves the bar to the right for N number of bars";
var t5 = "This input defines the width of the footprint bar (in number of bars)";
var t6 = "Choose location where the bar is positioned (relative to the visible range)";
var gA = "Volume Aggregation";
var gS = "Additional Settings";
var inputConfig = [
  { id: "voltype", type: "string", title: "Source", defval: "Volume", options: ["Volume", "Open Interest"], tooltip: t1 },
  { id: "res", type: "int", title: "Resolution", defval: 20, min: 5, tooltip: t2 },
  { id: "ntype", type: "string", title: "Type", defval: "Up/Down", options: ["Total", "Up/Down", "Delta"], tooltip: t3 },
  { id: "pos", type: "string", title: "Positioning", defval: "Right", options: ["Right", "Left"], tooltip: t6 },
  { id: "st1", type: "int", title: "Offset", defval: 30, tooltip: t4 },
  { id: "wid", type: "int", title: "Width", defval: 40, tooltip: t5 },
  { id: "sr", type: "bool", title: "Positive Delta Levels", defval: false },
  { id: "aggr", type: "bool", title: "Aggregate Volume", defval: false, group: gA },
  { id: "A0", type: "bool", title: "   CHART PAIR", defval: true, group: gA },
  { id: "A1B", type: "bool", title: "", defval: false, inline: "a1", group: gA },
  { id: "A2B", type: "bool", title: "", defval: false, inline: "a2", group: gA },
  { id: "A3B", type: "bool", title: "", defval: false, inline: "a3", group: gA },
  { id: "A4B", type: "bool", title: "", defval: false, inline: "a4", group: gA },
  { id: "A5B", type: "bool", title: "", defval: false, inline: "a5", group: gA },
  { id: "A6B", type: "bool", title: "", defval: false, inline: "a6", group: gA },
  { id: "A7B", type: "bool", title: "", defval: false, inline: "a7", group: gA },
  { id: "A8B", type: "bool", title: "", defval: false, inline: "a8", group: gA },
  // input.symbol: a ticker id ("EXCHANGE:SYMBOL")
  { id: "A1", type: "string", title: "", defval: "BINANCE:BTCUSDTPERP", inline: "a1", group: gA },
  { id: "A1t", type: "bool", title: "RQC", defval: false, inline: "a1", group: gA },
  { id: "A2", type: "string", title: "", defval: "BYBIT:BTCUSDT.P", inline: "a2", group: gA },
  { id: "A2t", type: "bool", title: "RQC", defval: false, inline: "a2", group: gA },
  { id: "A3", type: "string", title: "", defval: "OKX:BTCUSDT.P", inline: "a3", group: gA },
  { id: "A3t", type: "bool", title: "RQC", defval: false, inline: "a3", group: gA },
  { id: "A4", type: "string", title: "", defval: "BINGX:BTCUSDT", inline: "a4", group: gA },
  { id: "A4t", type: "bool", title: "RQC", defval: false, inline: "a4", group: gA },
  { id: "A5", type: "string", title: "", defval: "BITGET:BTCUSDT.P", inline: "a5", group: gA },
  { id: "A5t", type: "bool", title: "RQC", defval: false, inline: "a5", group: gA },
  { id: "A6", type: "string", title: "", defval: "PHEMEX:BTCUSDT.P", inline: "a6", group: gA },
  { id: "A6t", type: "bool", title: "RQC", defval: false, inline: "a6", group: gA },
  { id: "A7", type: "string", title: "", defval: "MEXC:BTCUSDT.P", inline: "a7", group: gA },
  { id: "A7t", type: "bool", title: "RQC", defval: false, inline: "a7", group: gA },
  { id: "A8", type: "string", title: "", defval: "WOONETWORK:BTCUSDT.P", inline: "a8", group: gA },
  { id: "A8t", type: "bool", title: "RQC", defval: false, inline: "a8", group: gA },
  { id: "ndsize", type: "string", title: "Node Text Size", defval: "Small", options: ["Tiny", "Small", "Normal", "Large", "Auto"], group: gS },
  { id: "ndpos", type: "string", title: "Node Text Position", defval: "Center", options: ["Left", "Right", "Center"], group: gS },
  { id: "netcol1", type: "color", title: "Negative Cold/Hot", defval: "#FF525200", inline: "n", group: gS },
  { id: "netcol2", type: "color", title: "", defval: "#f7525f", inline: "n", group: gS },
  { id: "netcol3", type: "color", title: "Positive Cold/Hot ", defval: "#4CAF4F00", inline: "p", group: gS },
  { id: "netcol4", type: "color", title: "", defval: "#81c784", inline: "p", group: gS },
  { id: "totcol1", type: "color", title: "Total Cold/Hot    ", defval: "#2195F300", inline: "t", group: gS },
  { id: "totcol2", type: "color", title: "", defval: "#2962FF", inline: "t", group: gS },
  { id: "pdlcol", type: "color", title: "Positive Delta Color", defval: "#2195F342", group: gS },
  { id: "hmopt", type: "bool", title: "Total Based Coloring", defval: true, group: gS }
];
var plotConfig = [];
var metadata = {
  title: "Volume / Open Interest Footprint - By Leviathan",
  shortTitle: "Volume / OI Footprint - By Leviathan",
  overlay: true
};
var usesVisibleRange = true;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
var AGGREGATED = [1, 2, 3, 4, 5, 6, 7, 8];
function requests(cfg, chartTf, chart) {
  const out = [];
  if (cfg.voltype === "Open Interest") {
    const intraday = chartTf !== "" && !/[DWM]$/.test(chartTf);
    const tf = symbolTypeOf(chart) === "futures" && intraday ? "1D" : chartTf;
    out.push({ symbol: `BINANCE:${basecurrencyOf(chart)}USDT.P_OI`, timeframe: tf, k: 0 });
  }
  if (cfg.aggr) {
    for (const k of AGGREGATED) {
      if (cfg[`A${k}B`])
        out.push({ symbol: cfg[`A${k}`], timeframe: chartTf, k });
    }
  }
  return out;
}
function requiredSymbols(inputs = {}, chart) {
  return requests({ ...defaultInputs, ...inputs }, chartTimeframe([], chart), chart).map(({ symbol, timeframe }) => ({ symbol, timeframe }));
}
var SIZES = {
  Tiny: "tiny",
  Small: "small",
  Normal: "normal",
  Large: "large",
  Auto: "auto"
};
var ALIGNS = { Left: "left", Right: "right", Center: "center" };
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = (boxes) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes
  });
  if (n === 0)
    return result([]);
  const resolution = Math.trunc(cfg.res);
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const chartTf = chartTimeframe(bars, chart);
  const reqs = requests(cfg, chartTf, chart);
  const other = symbolBarsOf(reqs.map(({ symbol, timeframe }) => ({ symbol, timeframe })), chart);
  let deltaOi = new Array(n).fill(NaN);
  const aggVol = [];
  reqs.forEach((r, j) => {
    const ob = other[j];
    if (r.k === 0) {
      deltaOi = securityOtherValues(
        bars,
        ob,
        r.timeframe === chartTf ? "" : r.timeframe,
        ob.map((x, i) => i > 0 ? x.close - ob[i - 1].close : NaN),
        otherSymbolChart(bars, chart),
        { other: chart?.symbolInfo?.(r.symbol) }
      );
    } else {
      const rqc = cfg[`A${r.k}t`];
      aggVol.push(securityOtherValues(
        bars,
        ob,
        "",
        ob.map((x) => rqc ? (x.volume ?? NaN) / x.close : x.volume ?? NaN),
        otherSymbolChart(bars, chart),
        { other: chart?.symbolInfo?.(r.symbol) }
      ));
    }
  });
  const dV = bars.map((b, i) => {
    if (cfg.voltype === "Open Interest")
      return deltaOi[i];
    if (!cfg.aggr)
      return b.volume ?? NaN;
    let data = cfg.A0 ? b.volume ?? NaN : 0;
    for (const v of aggVol)
      data = data + v[i];
    return data;
  });
  const { leftTime: startTime, rightTime: endTime } = visibleRangeOf(bars, chart);
  const timeMs = (i) => bars[i].time * toMs;
  const inZoneArr = bars.map((_, i) => timeMs(i) >= startTime && timeMs(i) <= endTime);
  const lengths = [];
  let count = 0;
  for (let i = 0; i < n; i++) {
    if (inZoneArr[i])
      count++;
    lengths.push(count + 1);
  }
  const highest = Array.from(taCore.highest(bars.map((b) => b.high), lengths), (v) => v ?? NaN);
  const lowest = Array.from(taCore.lowest(bars.map((b) => b.low), lengths), (v) => v ?? NaN);
  const vpGreen = new Array(resolution).fill(0);
  const vpRed = new Array(resolution).fill(0);
  const vpDelta = new Array(resolution).fill(0);
  const vpTotal = new Array(resolution).fill(0);
  const zoneBounds = new Array(resolution).fill(0);
  const ltf = [];
  const getVol = (y11, y12, y21, y22, height, vol) => nz(Math.max(Math.min(Math.max(y11, y12), Math.max(y21, y22)) - Math.max(Math.min(y11, y12), Math.min(y21, y22)), 0) * vol / height);
  const profileAdd = (o, h, l, c, v, g) => {
    for (let i = 0; i <= vpGreen.length - 1; i++) {
      const zoneTop = zoneBounds[i];
      const zoneBot = zoneTop - g;
      const bodyTop = Math.max(c, o);
      const bodyBot = Math.min(c, o);
      const itsgreen = !lt(c, o);
      const topwick = h - bodyTop;
      const bottomwick = bodyBot - l;
      const body = bodyTop - bodyBot;
      const bodyvol = body * v / (2 * topwick + 2 * bottomwick + body);
      const topwickvol = 2 * topwick * v / (2 * topwick + 2 * bottomwick + body);
      const bottomwickvol = 2 * bottomwick * v / (2 * topwick + 2 * bottomwick + body);
      if (cfg.voltype === "Volume") {
        const wicks = getVol(zoneBot, zoneTop, bodyTop, h, topwick, topwickvol) / 2 + getVol(zoneBot, zoneTop, bodyBot, l, bottomwick, bottomwickvol) / 2;
        vpGreen[i] = vpGreen[i] + (itsgreen ? getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, bodyvol) : 0) + wicks;
        vpRed[i] = vpRed[i] + (itsgreen ? 0 : getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, bodyvol)) + wicks;
        vpDelta[i] = vpGreen[i] - vpRed[i];
        vpTotal[i] = vpGreen[i] + vpRed[i];
      } else if (cfg.voltype === "Open Interest") {
        if (gt(v, 0)) {
          vpGreen[i] = vpGreen[i] + getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, v);
          vpDelta[i] = vpGreen[i] - vpRed[i];
          vpTotal[i] = vpGreen[i];
        }
        if (lt(v, 0))
          vpRed[i] = vpRed[i] + getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, -v);
      }
    }
  };
  const fg = foregroundColorOf(chart);
  const textSize = SIZES[cfg.ndsize];
  const textHAlign = ALIGNS[cfg.ndpos];
  const lastIndex = n - 1;
  const T = (x) => x <= lastIndex ? bars[Math.max(x, 0)].time : timeAfterLastBar(bars, x - lastIndex, chart);
  let profileBoxes = [];
  let inZonePrev = false;
  let zoneStartIndex = 0;
  let zoneStart = 0;
  for (let i = 0; i < n; i++) {
    const inZone = inZoneArr[i];
    const newSession = inZone && !inZonePrev;
    const endSession = !inZone && inZonePrev;
    if (newSession)
      zoneStartIndex = i;
    const lookback = i - zoneStart;
    const profHigh = i > 0 ? highest[i - 1] : NaN;
    const profLow = i > 0 ? lowest[i - 1] : NaN;
    const isLast = i === lastIndex;
    const update = endSession || isLast && inZone;
    const st = timeMs(i) === endTime || cfg.pos === "Left" ? cfg.st1 : -2 * cfg.wid;
    vpGreen.fill(0);
    vpRed.fill(0);
    vpDelta.fill(0);
    if (i > lookback && update) {
      const gap = (profHigh - profLow) / resolution;
      for (let r = 0; r <= resolution - 1; r++)
        zoneBounds[r] = profHigh - gap * r;
      for (const [o, h, l, c, v] of ltf)
        profileAdd(o, h, l, c, v, gap);
    }
    if (update && gt(array.sum(vpGreen) + array.sum(vpRed), 0)) {
      const gap = (profHigh - profLow) / resolution;
      const leftMax = zoneStartIndex;
      profileBoxes = [];
      const node = (left, top, right, bottom, col, text) => {
        profileBoxes.push({
          time1: T(left),
          price1: top,
          time2: T(right),
          price2: bottom,
          bgColor: col,
          borderWidth: 0,
          text,
          textSize,
          textColor: fg,
          textHAlign
        });
      };
      for (let r = 0; r <= vpRed.length - 1; r++) {
        const vrpct = array.percentrank(vpGreen, r) / 100;
        const vgpct = array.percentrank(vpRed, r) / 100;
        const dpct = array.percentrank(vpDelta, r) / 100;
        const tpct = array.percentrank(vpTotal, r) / 100;
        const rcol = color.from_gradient(cfg.hmopt ? vrpct : tpct, 0, 1, cfg.netcol1, cfg.netcol2);
        const gcol = color.from_gradient(cfg.hmopt ? vgpct : tpct, 0, 1, cfg.netcol3, cfg.netcol4);
        const dgcol = color.from_gradient(dpct, 0, 1, cfg.netcol3, cfg.netcol4);
        const drcol = color.from_gradient(dpct, 0.1, 1, cfg.netcol2, cfg.netcol1);
        const upvol = math.round(vpGreen[r], 0);
        const downvol = math.round(vpRed[r], 0);
        const delta = upvol - downvol;
        const totvol = str.tostring(cfg.voltype === "Volume" ? upvol + downvol : upvol, "volume");
        const totvolcol = color.from_gradient(vrpct, 0, 1, cfg.totcol1, cfg.totcol2);
        const deltavol = str.tostring(upvol - downvol, "volume");
        const gvol = str.tostring(upvol, "volume");
        const rvol = str.tostring(downvol, "volume");
        const right = cfg.pos === "Right";
        const base = right ? i : Math.trunc(leftMax);
        const top = zoneBounds[r] - 0;
        const bottom = zoneBounds[r] - gap + 0;
        const positive = gt(delta, 0) && cfg.sr;
        if (cfg.ntype === "Total") {
          node(base + st, top, base + (st + cfg.wid), bottom, totvolcol, totvol);
          if (positive)
            node(right ? Math.trunc(leftMax) + st : base + (st + cfg.wid), top, i + st, bottom, cfg.pdlcol, "");
        }
        if (cfg.ntype === "Up/Down") {
          node(base + st, top, base + (st + cfg.wid), bottom, rcol, rvol);
          node(base + (st + cfg.wid), top, base + (st + cfg.wid * 2), bottom, gcol, gvol);
          if (positive)
            node(right ? Math.trunc(leftMax) + st : base + (st + cfg.wid * 2), top, i + st, bottom, cfg.pdlcol, "");
        }
        if (cfg.ntype === "Delta") {
          node(base + st, top, base + (st + cfg.wid), bottom, gt(delta, 0) ? dgcol : drcol, deltavol);
          if (positive)
            node(right ? Math.trunc(leftMax) + st : base + (st + cfg.wid), top, i + st, bottom, cfg.pdlcol, "");
        }
      }
    }
    if (newSession) {
      vpGreen.fill(0);
      vpRed.fill(0);
      ltf.length = 0;
    }
    const b = bars[i];
    if (inZone)
      ltf.push([b.open, b.high, b.low, b.close, dV[i]]);
    if (newSession)
      zoneStart = i;
    inZonePrev = inZone;
  }
  return result(profileBoxes);
}
var VolumeOpenInterestFootprintByLeviathan = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols,
  usesVisibleRange
};
export {
  VolumeOpenInterestFootprintByLeviathan,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols,
  usesVisibleRange
};
