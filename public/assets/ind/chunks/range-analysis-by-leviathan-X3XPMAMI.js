import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  basecurrencyOf,
  foregroundColorOf,
  symbolBarsOf,
  symbolTypeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/range-analysis-by-leviathan.ts
import {
  ta,
  str,
  color,
  array,
  Series,
  line,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  dir: "UP",
  showHL: true,
  rangemax: "Range Max: Close",
  rangemaxStyle: "\u2500\u2500\u2500\u2500",
  hlCol: "#B2B5BE",
  lvl05: true,
  lvl05Col: "rgba(178,181,190,0.8)",
  lvl05Style: "\u2500\u2500\u2500\u2500",
  quarters: true,
  quartersCol: "rgba(178,181,190,0.3)",
  quartersStyle: "\u2500\u2500\u2500\u2500",
  eighths: false,
  eighthsCol: "rgba(178,181,190,0.2)",
  eighthsStyle: "\u2500\u2500\u2500\u2500",
  fib: false,
  fibCol: "rgba(178,181,190,0.2)",
  fibStyle: "\u2500\u2500\u2500\u2500",
  showvwap: false,
  vwapCol: "#B2B5BE",
  vwapStyle: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
  outer: false,
  outerCol: "rgba(178,181,190,0.2)",
  outerStyle: "\u2500\u2500\u2500\u2500",
  extendb: false,
  extnmb: 50,
  extend: false,
  labels: true,
  dirline: false,
  stats: false,
  voltype: "Volume",
  res: 30,
  showProf: false,
  bullCol: "rgba(76,175,79,0.5)",
  bearCol: "rgba(255,82,82,0.5)",
  volhm: false,
  hvolhm: false,
  vhmcol1: "rgba(33,149,243,0)",
  vhmcol2: "rgba(20,94,255,0.37)",
  hhmcol1: "rgba(33,149,243,0)",
  hhmcol2: "rgba(20,94,255,0.37)",
  volnodes: "Up/Down",
  profilepos: "Left",
  profiledir: "Right",
  profiletype: "Type 1",
  nodesize: 30,
  VApct: 70,
  volval: false,
  hmval: false,
  showPoc: false,
  pocCol: "#880E4F",
  pocStyle: "\u2500\u2500\u2500\u2500",
  showVAH: false,
  vahCol: "rgba(255,153,0,0.64)",
  vahStyle: "\u2500\u2500\u2500\u2500",
  showVAL: false,
  valCol: "rgba(255,153,0,0.64)",
  valStyle: "\u2500\u2500\u2500\u2500",
  showVAbox: false,
  VAboxCol: "rgba(2,68,122,0.15)",
  netcol1: "#2962ff",
  netcol2: "#FF5252",
  smoothVol: false,
  ndsize: "Auto",
  ndpos: "Center",
  lblsize: "Small",
  lblpos: "Right",
  hmsize: "Auto",
  hmpos: "Left",
  profbuff: 10,
  hmbuff: 1,
  showRB: false,
  rangebCol: "rgba(178,181,190,0.02)",
  startTime: 0,
  endTime: 0
};
var timeGroup = "Time Interval";
var vpGroup = "Volume Profile / Open Interest Profile / Heatmap";
var rangeGroup = "Range Levels";
var nstip = "Node Size inputs controls the scaling of volume profile nodes in relation to the range size. Example: The value of 1 will proportionally extend the nodes to right max of the range, whereas the value of 0.5 will extend the nodes to the middle of the range.";
var rstip = "Increasing the resolution input will improve the volume profile but will also limit the script from generating profiles on longer ranges. Play around and find the higest resolution value that works on your selected range.";
var vapcttip = "Value Area is the area where the most volume occurred. The input is usually 70% or 68%, but you can adjust it to any percentage you want.";
var svtip = "Useful for assets that have very large spikes in volume over large bars. It uses ema of volume instead of just volume and helps create better profiles when needed.";
var dirtip = "Specify the direction of your range (eg. from low to high = UP and high to low = DOWN). This is only significant for level labels and fibbonacci levels";
var ndtytip = "Type 1 means that one node consists of both UP and DOWN data. Type 2 means that UP node will be on the right side of y axis and DOWN node will be on the left side of y axis.";
var prfdirtip = "Choose whether the nodes of the profile are facing left or right.";
var prfpostip = "Choose whether the profile is positioned on the left side of the range or on the right side of the range.";
var volndtip = "Up/Down shows the proportion of UP data and DOWN data in a node. Total shows the net value of UP data + DOWN data. Delta shows the net difference between UP Data and DOWN data.";
var dtatyptip = "Choose the data source used for generating the profile and the heatmaps";
var inputConfig = [
  { id: "dir", type: "string", title: "Direction", defval: "UP", options: ["UP", "DOWN"], group: rangeGroup, tooltip: dirtip },
  { id: "showHL", type: "bool", title: "", defval: true, group: rangeGroup, inline: "rm" },
  { id: "rangemax", type: "string", title: "", defval: "Range Max: Close", options: ["Range Max: Wick", "Range Max: Close", "Range Max: HLC3", "Range Max:OHLC4"], group: rangeGroup, inline: "rm" },
  { id: "rangemaxStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: rangeGroup, inline: "rm" },
  { id: "hlCol", type: "color", title: "", defval: "#B2B5BE", group: rangeGroup, inline: "rm" },
  { id: "lvl05", type: "bool", title: "Half\u2002\u2002\u2002\u2002\u2002\u2002", defval: true, group: rangeGroup, inline: "2" },
  { id: "lvl05Col", type: "color", title: "", defval: "rgba(178,181,190,0.8)", group: rangeGroup, inline: "2" },
  { id: "lvl05Style", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: rangeGroup, inline: "2" },
  { id: "quarters", type: "bool", title: "Quarters\u2002\u200A\u200A\u200A", defval: true, group: rangeGroup, inline: "4" },
  { id: "quartersCol", type: "color", title: "", defval: "rgba(178,181,190,0.3)", group: rangeGroup, inline: "4" },
  { id: "quartersStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: rangeGroup, inline: "4" },
  { id: "eighths", type: "bool", title: "Eighths\u2002\u200A\u200A\u200A\u200A\u200A\u2002", defval: false, group: rangeGroup, inline: "8" },
  { id: "eighthsCol", type: "color", title: "", defval: "rgba(178,181,190,0.2)", group: rangeGroup, inline: "8" },
  { id: "eighthsStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: rangeGroup, inline: "8" },
  { id: "fib", type: "bool", title: "Fibonacci\u200A\u200A", defval: false, group: rangeGroup, inline: "F" },
  { id: "fibCol", type: "color", title: "", defval: "rgba(178,181,190,0.2)", group: rangeGroup, inline: "F" },
  { id: "fibStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: rangeGroup, inline: "F" },
  { id: "showvwap", type: "bool", title: "VWAP\u2002\u2002\u2002\u2002", defval: false, group: rangeGroup, inline: "vwap" },
  { id: "vwapCol", type: "color", title: "", defval: "#B2B5BE", group: rangeGroup, inline: "vwap" },
  { id: "vwapStyle", type: "string", title: "", defval: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", options: ["\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", "\u2500\u2500\u2500\u2500"], group: rangeGroup, inline: "vwap" },
  { id: "outer", type: "bool", title: "Outer \u2002\u2002\u2002\u2002", defval: false, group: rangeGroup, inline: "out" },
  { id: "outerCol", type: "color", title: "", defval: "rgba(178,181,190,0.2)", group: rangeGroup, inline: "out" },
  { id: "outerStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: rangeGroup, inline: "out" },
  { id: "extendb", type: "bool", title: "Extend (+Bars)", defval: false, group: rangeGroup, inline: "ex" },
  { id: "extnmb", type: "int", title: "", defval: 50, group: rangeGroup, inline: "ex" },
  { id: "extend", type: "bool", title: "Extend Right", defval: false, group: rangeGroup, inline: "opt" },
  { id: "labels", type: "bool", title: "Show Labels", defval: true, group: rangeGroup, inline: "opt" },
  { id: "dirline", type: "bool", title: "Diagonal Line", defval: false, group: rangeGroup, inline: "dd" },
  { id: "stats", type: "bool", title: "Stats (Soon)", defval: false, group: rangeGroup, inline: "dd" },
  { id: "voltype", type: "string", title: "Data Type:\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002", defval: "Volume", options: ["Volume", "Open Interest"], group: vpGroup, inline: "vp1", tooltip: dtatyptip },
  { id: "res", type: "int", title: "Resolution", defval: 30, min: 5, group: vpGroup, tooltip: rstip },
  { id: "showProf", type: "bool", title: "Volume/OI Profile \u2002\u2002\u2002", defval: false, group: vpGroup, inline: "vpm" },
  { id: "bullCol", type: "color", title: "", defval: "rgba(76,175,79,0.5)", group: vpGroup, inline: "vpm" },
  { id: "bearCol", type: "color", title: "", defval: "rgba(255,82,82,0.5)", group: vpGroup, inline: "vpm" },
  { id: "volhm", type: "bool", title: "Vertical Heatmap \u2002\u2002\u2002", defval: false, group: vpGroup, inline: "vhm" },
  { id: "hvolhm", type: "bool", title: "Horizontal Heatmap\u2002", defval: false, group: vpGroup, inline: "hhm" },
  { id: "vhmcol1", type: "color", title: "", defval: "rgba(33,149,243,0)", group: vpGroup, inline: "vhm" },
  { id: "vhmcol2", type: "color", title: "", defval: "rgba(20,94,255,0.37)", group: vpGroup, inline: "vhm" },
  { id: "hhmcol1", type: "color", title: "", defval: "rgba(33,149,243,0)", group: vpGroup, inline: "hhm" },
  { id: "hhmcol2", type: "color", title: "", defval: "rgba(20,94,255,0.37)", group: vpGroup, inline: "hhm" },
  { id: "volnodes", type: "string", title: "Node Type", defval: "Up/Down", options: ["Up/Down", "Total", "Delta"], group: vpGroup, tooltip: volndtip },
  { id: "profilepos", type: "string", title: "Profile Position", defval: "Left", options: ["Left", "Right"], group: vpGroup, tooltip: prfpostip },
  { id: "profiledir", type: "string", title: "Profile Direction", defval: "Right", options: ["Left", "Right"], group: vpGroup, tooltip: prfdirtip },
  { id: "profiletype", type: "string", title: "Profile Type", defval: "Type 1", options: ["Type 1", "Type 2"], group: vpGroup, tooltip: ndtytip },
  { id: "nodesize", type: "float", title: "Node Size (%)", defval: 30, min: 1, max: 600, step: 5, group: vpGroup, tooltip: nstip },
  { id: "VApct", type: "float", title: "Value Area (%)", defval: 70, min: 1, max: 100, step: 1, group: vpGroup, tooltip: vapcttip },
  { id: "volval", type: "bool", title: "Profile Node Values", defval: false, group: vpGroup, inline: "vl" },
  { id: "hmval", type: "bool", title: "Heatmap Node Values", defval: false, group: vpGroup, inline: "vl" },
  { id: "showPoc", type: "bool", title: "POC \u2002\u2002\u2002\u2002\u2002", defval: false, group: vpGroup, inline: "poc" },
  { id: "pocCol", type: "color", title: "", defval: "#880E4F", group: vpGroup, inline: "poc" },
  { id: "pocStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: vpGroup, inline: "poc" },
  { id: "showVAH", type: "bool", title: "VAH\u2002\u2002\u2002\u2002\u2002\u2002", defval: false, group: vpGroup, inline: "vah" },
  { id: "vahCol", type: "color", title: "", defval: "rgba(255,153,0,0.64)", group: vpGroup, inline: "vah" },
  { id: "vahStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: vpGroup, inline: "vah" },
  { id: "showVAL", type: "bool", title: "VAL  \u2002\u2002\u2002\u2002\u2002\u2002", defval: false, group: vpGroup, inline: "val" },
  { id: "valCol", type: "color", title: "", defval: "rgba(255,153,0,0.64)", group: vpGroup, inline: "val" },
  { id: "valStyle", type: "string", title: "", defval: "\u2500\u2500\u2500\u2500", options: ["\u2500\u2500\u2500\u2500", "--------", "\u2508\u2508\u2508\u2508"], group: vpGroup, inline: "val" },
  { id: "showVAbox", type: "bool", title: "VA \u2002\u2002\u2002\u2002\u2002\u2002\u2002", defval: false, group: vpGroup, inline: "vb" },
  { id: "VAboxCol", type: "color", title: "", defval: "rgba(2,68,122,0.15)", group: vpGroup, inline: "vb" },
  { id: "netcol1", type: "color", title: "Total Volume", defval: "#2962ff", group: vpGroup, inline: "ttv" },
  { id: "netcol2", type: "color", title: "", defval: "#FF5252", group: vpGroup, inline: "ttv" },
  { id: "smoothVol", type: "bool", title: "Smooth Volume Data", defval: false, group: vpGroup, tooltip: svtip },
  { id: "ndsize", type: "string", title: "Node Text Style \u2002\u2002\u2002\u2002", defval: "Auto", options: ["Tiny", "Small", "Normal", "Large", "Auto"], group: "Additional Settings", inline: "nds" },
  { id: "ndpos", type: "string", title: "", defval: "Center", options: ["Left", "Right", "Center"], group: "Additional Settings", inline: "nds" },
  { id: "lblsize", type: "string", title: "Label Text Style \u2002\u2002\u2002\u2002", defval: "Small", options: ["Tiny", "Small", "Normal", "Large", "Auto"], group: "Additional Settings", inline: "lbls" },
  { id: "lblpos", type: "string", title: "", defval: "Right", options: ["Right", "Left"], group: "Additional Settings", inline: "lbls" },
  { id: "hmsize", type: "string", title: "Heatmap Text Style\u2002", defval: "Auto", options: ["Tiny", "Small", "Normal", "Large", "Auto"], group: "Additional Settings", inline: "hms" },
  { id: "hmpos", type: "string", title: "", defval: "Left", options: ["Left", "Right", "Center"], group: "Additional Settings", inline: "hms" },
  { id: "profbuff", type: "int", title: "Profile Node Buffer", defval: 10, min: 3, max: 12, group: "Additional Settings" },
  { id: "hmbuff", type: "int", title: "Heatmap Node Buffer", defval: 1, min: 1, max: 10, group: "Additional Settings" },
  { id: "showRB", type: "bool", title: "Range Box", defval: false, group: "Additional Settings", inline: "rb" },
  { id: "rangebCol", type: "color", title: "", defval: "rgba(178,181,190,0.02)", group: "Additional Settings", inline: "rb" },
  { id: "startTime", type: "time", title: "Start Time", defval: 0, group: timeGroup },
  { id: "endTime", type: "time", title: "End Time", defval: 0, group: timeGroup }
];
var plotConfig = [
  { id: "plot0", title: "VWAP", color: "#B2B5BE", lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Range High", color: "rgba(54,58,69,0)", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Range Low", color: "rgba(54,58,69,0)", lineWidth: 1, style: "linebr" }
];
var fillConfig = [{ id: "fill0", plot1: "plot1", plot2: "plot2", title: "Plots Background" }];
var drawingKinds = ["line", "label", "box"];
var metadata = {
  title: "Range Analysis - By Leviathan",
  shortTitle: "Range Analysis - By Leviathan",
  overlay: true
};
var MAX_BOXES = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
var int = (x) => Number.isFinite(x) ? Math.trunc(x) : NaN;
var max = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
var lineStyle = (s) => s === "--------" ? "dashed" : s === "\u2508\u2508\u2508\u2508" ? "dotted" : "solid";
var textSize = (s) => s.toLowerCase();
var align = (s) => s.toLowerCase();
function openInterestRequest(chart) {
  const tf = chartTimeframe([], chart);
  const intraday = /^\d+$/.test(tf) || /^\d*[S]$/.test(tf);
  return {
    symbol: `BINANCE:${basecurrencyOf(chart)}USDT.P_OI`,
    timeframe: symbolTypeOf(chart) === "futures" && intraday ? "1D" : tf
  };
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  return cfg.voltype === "Open Interest" ? [openInterestRequest(chart)] : [];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const isVolume = cfg.voltype === "Volume";
  const isOI = cfg.voltype === "Open Interest";
  const resolution = cfg.res;
  const fg = foregroundColorOf(chart);
  const volume = bars.map((b) => b.volume ?? NaN);
  const inZone = bars.map((b) => b.time * 1e3 >= cfg.startTime && b.time * 1e3 <= cfg.endTime);
  const lens = [];
  let count = 0;
  for (let i = 0; i < n; i++) {
    if (inZone[i])
      count += 1;
    lens.push(count + 1);
  }
  const src = (hi) => (b) => {
    switch (cfg.rangemax) {
      case "Range Max: Wick":
        return hi ? b.high : b.low;
      case "Range Max: Close":
        return b.close;
      case "Range Max: HLC3":
        return (b.high + b.low + b.close) / 3;
      default:
        return (b.open + b.high + b.low + b.close) / 4;
    }
  };
  const L = Series.fromArray(bars, lens);
  const hiArr = ta.highest(new Series(bars, src(true)), L).toArray().map((v) => v ?? NaN);
  const loArr = ta.lowest(new Series(bars, src(false)), L).toArray().map((v) => v ?? NaN);
  const profHighAt = (i) => i >= 1 ? hiArr[i - 1] : NaN;
  const profLowAt = (i) => i >= 1 ? loArr[i - 1] : NaN;
  let deltaOi = new Array(n).fill(NaN);
  if (isOI) {
    const req = openInterestRequest(chart);
    const [oiBars] = symbolBarsOf([req], chart);
    const tf = req.timeframe === chartTimeframe([], chart) ? "" : req.timeframe;
    deltaOi = securityOtherValues(
      bars,
      oiBars,
      tf,
      oiBars.map((b, j) => j >= 1 ? b.close - oiBars[j - 1].close : NaN),
      otherSymbolChart(bars, chart),
      { other: chart?.symbolInfo?.(req.symbol) }
    );
  }
  const ema5 = cfg.smoothVol ? ta.ema(Series.fromArray(bars, volume), 5).toArray().map((v) => v ?? NaN) : [];
  const dV = bars.map((_, i) => isOI ? deltaOi[i] : cfg.smoothVol ? ema5[i] : volume[i]);
  resetDrawings({ box: MAX_BOXES });
  const vpGreen = new Array(resolution).fill(0);
  const vpRed = new Array(resolution).fill(0);
  const zoneBounds = new Array(resolution).fill(0);
  const ltf = [];
  let zoneStartIndex = 0;
  let zoneEndIndex = 0;
  let zoneStart = 0;
  const getVol = (y11, y12, y21, y22, height, vol) => nz(max(min(max(y11, y12), max(y21, y22)) - max(min(y11, y12), min(y21, y22)), 0) * vol / height);
  const profileAdd = (o, h, l, c, v, g) => {
    for (let i = 0; i <= vpGreen.length - 1; i++) {
      const zoneTop = zoneBounds[i];
      const zoneBot = zoneTop - g;
      const bodyTop = max(c, o);
      const bodyBot = min(c, o);
      const itsgreen = ge(c, o);
      const topwick = h - bodyTop;
      const bottomwick = bodyBot - l;
      const body = bodyTop - bodyBot;
      const den = 2 * topwick + 2 * bottomwick + body;
      const bodyvol = body * v / den;
      const topwickvol = 2 * topwick * v / den;
      const bottomwickvol = 2 * bottomwick * v / den;
      if (isVolume) {
        const bodyPart = getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, bodyvol);
        const wicks = getVol(zoneBot, zoneTop, bodyTop, h, topwick, topwickvol) / 2 + getVol(zoneBot, zoneTop, bodyBot, l, bottomwick, bottomwickvol) / 2;
        vpGreen[i] = vpGreen[i] + (itsgreen ? bodyPart : 0) + wicks;
        vpRed[i] = vpRed[i] + (itsgreen ? 0 : bodyPart) + wicks;
      } else if (isOI) {
        if (gt(v, 0))
          vpGreen[i] = vpGreen[i] + getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, v);
        if (lt(v, 0))
          vpRed[i] = vpRed[i] + getVol(zoneBot, zoneTop, bodyBot, bodyTop, body, -v);
      }
    }
  };
  const pocLevel = () => {
    let maxVol = 0;
    let levelInd = 0;
    for (let i = 0; i <= vpRed.length - 1; i++) {
      if (gt(vpRed[i] + vpGreen[i], maxVol)) {
        maxVol = vpRed[i] + vpGreen[i];
        levelInd = i;
      }
    }
    return levelInd !== vpRed.length - 1 ? zoneBounds[levelInd] - (zoneBounds[levelInd] - zoneBounds[levelInd + 1]) / 2 : NaN;
  };
  const valueLevels = (poc, profHigh2, profLow2) => {
    const gap = (profHigh2 - profLow2) / resolution;
    const volSum = array.sum(vpRed) + array.sum(vpGreen);
    let volCnt = 0;
    let vah = profHigh2;
    let val = profLow2;
    let pocInd = 0;
    for (let i = 0; i <= zoneBounds.length - 2; i++) {
      if (ge(zoneBounds[i], poc) && lt(zoneBounds[i + 1], poc))
        pocInd = i;
    }
    volCnt += vpRed[pocInd] + vpGreen[pocInd];
    const target = volSum * (cfg.VApct / 100);
    for (let i = 1; i <= vpRed.length; i++) {
      if (pocInd + i >= 0 && pocInd + i < vpRed.length) {
        volCnt += vpRed[pocInd + i] + vpGreen[pocInd + i];
        if (ge(volCnt, target))
          break;
        val = zoneBounds[pocInd + i] - gap;
      }
      if (pocInd - i >= 0 && pocInd - i < vpRed.length) {
        volCnt += vpRed[pocInd - i] + vpGreen[pocInd - i];
        if (ge(volCnt, target))
          break;
        vah = zoneBounds[pocInd - i];
      }
    }
    return [val, vah];
  };
  const srcVolArray = [];
  const volArray = [];
  const vwap = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const isLast = i === n - 1;
    const newSession = inZone[i] && !(i >= 1 && inZone[i - 1]);
    const endSession = !inZone[i] && i >= 1 && inZone[i - 1];
    if (newSession)
      zoneStartIndex = i;
    if (endSession)
      zoneEndIndex = i;
    const lookback = i - zoneStart;
    const profHigh2 = profHighAt(i);
    const profLow2 = profLowAt(i);
    const update = endSession || isLast && inZone[i];
    vpGreen.fill(0);
    vpRed.fill(0);
    if (i > lookback && update && (cfg.showPoc || cfg.showProf || cfg.showVAbox || cfg.showVAH || cfg.showVAL || cfg.hvolhm)) {
      const gap = (profHigh2 - profLow2) / resolution;
      for (let k = 0; k <= resolution - 1; k++)
        zoneBounds[k] = profHigh2 - gap * k;
      for (const x of ltf)
        profileAdd(x.o, x.h, x.l, x.c, x.v, gap);
    }
    if (update)
      drawNewZone(i, profHigh2, profLow2, isLast && inZone[i] ? i : zoneEndIndex);
    if (newSession) {
      vpGreen.fill(0);
      vpRed.fill(0);
      ltf.length = 0;
    }
    if (inZone[i])
      ltf.push({ o: b.open, h: b.high, l: b.low, c: b.close, v: dV[i] });
    if (newSession)
      zoneStart = i;
    if (cfg.showvwap) {
      if (cfg.startTime <= b.time * 1e3) {
        srcVolArray.push((b.high + b.low + b.close) / 3 * volume[i]);
        volArray.push(volume[i]);
      } else {
        srcVolArray.length = 0;
        volArray.length = 0;
      }
      vwap[i] = array.sum(srcVolArray) / array.sum(volArray);
    }
  }
  setDrawingBar(null);
  function drawNewZone(i, profHigh2, profLow2, rightIndex) {
    const leftMax = zoneStartIndex;
    const rightMax = (rightIndex - zoneStartIndex) * (cfg.nodesize / 100) + zoneStartIndex;
    const xEnd = cfg.extendb ? i + cfg.extnmb : i;
    const ext = cfg.extend ? "right" : "none";
    const half = (profHigh2 + profLow2) / 2;
    const l75 = (half + profHigh2) / 2;
    const l25 = (half + profLow2) / 2;
    const l125 = (profLow2 + l25) / 2;
    const l375 = (half + l25) / 2;
    const l625 = (half + l75) / 2;
    const l875 = (l75 + profHigh2) / 2;
    const up = cfg.dir === "UP";
    const fibLevel = (r) => up ? profHigh2 - (profHigh2 - profLow2) * r : profLow2 + (profHigh2 - profLow2) * r;
    const f618 = fibLevel(0.618);
    const f236 = fibLevel(0.236);
    const f382 = fibLevel(0.382);
    const f786 = fibLevel(0.786);
    const f161 = fibLevel(1.618);
    const f261 = fibLevel(2.618);
    const newLine = (cond, x, y, c, w, s) => {
      if (cond)
        line.new(x, y, xEnd, y, "bar_index", ext, c, lineStyle(s), w);
    };
    const labelTransparent = String(color.rgb(255, 255, 255, 100));
    const newLabel = (cond, x, y, txt, txtcl) => {
      if (!cond)
        return;
      const lx = cfg.extend ? x : cfg.lblpos === "Right" ? cfg.extendb ? i + cfg.extnmb + 1 : i + 1 : x;
      label.new(
        lx,
        y,
        txt,
        "bar_index",
        "price",
        labelTransparent,
        cfg.extend || cfg.lblpos === "Left" ? "label_right" : "label_left",
        txtcl,
        textSize(cfg.lblsize)
      );
    };
    const newNode = (cond, x, top, right, bott, col, txt) => {
      if (cond) {
        box.new(
          x,
          top,
          right,
          bott,
          void 0,
          0,
          void 0,
          void 0,
          "bar_index",
          col,
          cfg.volval ? txt : void 0,
          textSize(cfg.ndsize),
          fg,
          align(cfg.ndpos)
        );
      }
    };
    const newHeatmap = (x, top, right, bott, col, txt) => {
      box.new(
        x,
        top,
        right,
        bott,
        void 0,
        0,
        void 0,
        void 0,
        "bar_index",
        col,
        cfg.hmval ? txt : void 0,
        textSize(cfg.hmsize),
        fg,
        align(cfg.hmpos)
      );
    };
    const hl = (y) => line.new(int(leftMax), y, xEnd, y, "bar_index", ext, cfg.hlCol, "solid", 1);
    const diagonal = () => line.new(
      int(leftMax),
      up ? profLow2 : profHigh2,
      i,
      up ? profHigh2 : profLow2,
      "bar_index",
      ext,
      cfg.fibCol,
      lineStyle(cfg.fibStyle),
      1
    );
    if (array.sum(vpGreen) + array.sum(vpRed) > 0) {
      const gap = (profHigh2 - profLow2) / resolution;
      const rightMaxVol = array.max(vpGreen) + array.max(vpRed);
      const buffer = gap / cfg.profbuff;
      const buffer2 = gap / cfg.hmbuff;
      if (cfg.showProf || cfg.hvolhm) {
        const span = rightMax - leftMax;
        for (let k = 0; k <= vpRed.length - 1; k++) {
          const g = vpGreen[k];
          const r = vpRed[k];
          const vpct = array.percentrank(vpGreen, k) / 100;
          const netcol = String(color.from_gradient(vpct, 0, 1, cfg.netcol1, cfg.netcol2));
          const hmcol = String(color.from_gradient(vpct, 0, 1, cfg.hhmcol1, cfg.hhmcol2));
          const gleft = cfg.profilepos === "Left" ? leftMax : i;
          const greenEnd = int(leftMax + span * (g / rightMaxVol));
          const greenEndD = int(gleft - span * (g / rightMaxVol));
          const greenEnd2 = int(i + span * (g / rightMaxVol));
          const redEnd = int(greenEnd + span * (r / rightMaxVol));
          const redEndD = int(greenEndD - span * (r / rightMaxVol));
          const redEnd2 = int(greenEnd2 + span * (r / rightMaxVol));
          const redEnd3 = int(int(leftMax) - span * (r / rightMaxVol));
          const redEnd4 = int(i - span * (r / rightMaxVol));
          const total = int(leftMax + span * (g / rightMaxVol) + span * (r / rightMaxVol));
          const totalD = int(gleft - span * (g / rightMaxVol) - span * (r / rightMaxVol));
          const total2 = int(i + span * (g / rightMaxVol) + span * (r / rightMaxVol));
          const delta = g - r;
          const deltap = int(gleft + span * (Math.abs(g - r) / rightMaxVol));
          const deltap2 = int(gleft - span * (Math.abs(g - r) / rightMaxVol));
          const totvol = str.tostring(g + (isVolume ? r : 0), "volume");
          const hmvoloi = str.tostring(g - r, "volume");
          const gvol = str.tostring(g, "volume");
          const rvol = str.tostring(r, "volume");
          const dvol = str.tostring(delta, "volume");
          const top = zoneBounds[k] - buffer;
          const bott = zoneBounds[k] - gap + buffer;
          const right = cfg.profiledir === "Right";
          const upDown = cfg.volnodes === "Up/Down";
          const t1 = cfg.profiletype === "Type 1";
          const t2 = cfg.profiletype === "Type 2";
          const isDelta = cfg.volnodes === "Delta";
          const deltaCol = gt(delta, 0) ? cfg.bullCol : cfg.bearCol;
          if (cfg.profilepos === "Left" && cfg.showProf) {
            newNode(upDown, int(leftMax), top, right ? greenEnd : greenEndD, bott, cfg.bullCol, gvol);
            newNode(upDown && t1, right ? greenEnd : greenEndD, top, right ? redEnd : redEndD, bott, cfg.bearCol, rvol);
            newNode(upDown && t2, int(leftMax), top, redEnd3, bott, cfg.bearCol, rvol);
            newNode(cfg.volnodes === "Total", int(leftMax), top, right ? total : totalD, bott, netcol, totvol);
            newNode(isDelta && t1, int(leftMax), top, deltap, bott, deltaCol, dvol);
            newNode(isDelta && t2, int(leftMax), top, gt(delta, 0) ? deltap : deltap2, bott, deltaCol, dvol);
          }
          if (cfg.profilepos === "Right" && cfg.showProf) {
            newNode(upDown, i, top, right ? greenEnd2 : greenEndD, bott, cfg.bullCol, gvol);
            newNode(upDown && t1, right ? greenEnd2 : greenEndD, top, right ? redEnd2 : redEndD, bott, cfg.bearCol, rvol);
            newNode(upDown && t2, i, top, redEnd4, bott, cfg.bearCol, rvol);
            newNode(cfg.volnodes === "Total", i, top, right ? total2 : totalD, bott, netcol, totvol);
            newNode(isDelta && t1, int(gleft), top, deltap, bott, deltaCol, dvol);
            newNode(isDelta && t2, int(gleft), top, gt(delta, 0) ? deltap : deltap2, bott, deltaCol, dvol);
          }
          if (cfg.hvolhm) {
            newHeatmap(int(leftMax), zoneBounds[k] - buffer2, i, zoneBounds[k] - gap + buffer2, hmcol, isVolume ? totvol : hmvoloi);
          }
        }
      }
      if (cfg.showHL) {
        hl(profHigh2);
        hl(profLow2);
      }
      if (cfg.lvl05 || cfg.quarters || cfg.eighths)
        newLine(true, int(leftMax), half, cfg.lvl05Col, 1, cfg.lvl05Style);
      if (cfg.quarters || cfg.eighths) {
        newLine(true, int(leftMax), l75, cfg.quartersCol, 1, cfg.quartersStyle);
        newLine(true, int(leftMax), l25, cfg.quartersCol, 1, cfg.quartersStyle);
      }
      if (cfg.eighths) {
        newLine(true, int(leftMax), l125, cfg.eighthsCol, 1, cfg.eighthsStyle);
        newLine(true, int(leftMax), l375, cfg.eighthsCol, 1, cfg.eighthsStyle);
        newLine(true, int(leftMax), l625, cfg.eighthsCol, 1, cfg.eighthsStyle);
        newLine(true, int(leftMax), l875, cfg.eighthsCol, 1, cfg.eighthsStyle);
      }
      if (cfg.outer) {
        const q = cfg.quarters || cfg.eighths;
        newLine(q, int(leftMax), profLow2 - (l25 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(q, int(leftMax), profLow2 - (half - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(q, int(leftMax), profHigh2 + (l25 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(q, int(leftMax), profHigh2 + (half - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(cfg.eighths, int(leftMax), profHigh2 + (l125 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(cfg.eighths, int(leftMax), profHigh2 + (l375 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(cfg.eighths, int(leftMax), profLow2 - (l125 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(cfg.eighths, int(leftMax), profLow2 - (l375 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
        newLine(cfg.fib, int(leftMax), f161, cfg.fibCol, 1, cfg.fibStyle);
        newLine(cfg.fib, int(leftMax), f261, cfg.fibCol, 1, cfg.fibStyle);
      }
      if (cfg.fib) {
        newLine(true, int(leftMax), f618, cfg.fibCol, 1, cfg.fibStyle);
        newLine(true, int(leftMax), f236, cfg.fibCol, 1, cfg.fibStyle);
        newLine(true, int(leftMax), f382, cfg.fibCol, 1, cfg.fibStyle);
        newLine(true, int(leftMax), f786, cfg.fibCol, 1, cfg.fibStyle);
      }
      if (cfg.dirline)
        diagonal();
      if (cfg.labels) {
        newLabel(cfg.lvl05, int(leftMax), half, "0.5", cfg.hlCol);
        newLabel(cfg.fib, int(leftMax), f618, "0.618", cfg.fibCol);
        newLabel(cfg.fib, int(leftMax), f236, "0.236", cfg.fibCol);
        newLabel(cfg.fib, int(leftMax), f382, "0.382", cfg.fibCol);
        newLabel(cfg.fib, int(leftMax), f786, "0.786", cfg.fibCol);
        newLabel(cfg.showHL, int(leftMax), profHigh2, up ? "0" : "1", cfg.hlCol);
        newLabel(cfg.showHL, int(leftMax), profLow2, up ? "1" : "0", cfg.hlCol);
        newLabel(cfg.quarters, int(leftMax), l75, up ? "0.25" : "0.75", cfg.hlCol);
        newLabel(cfg.quarters, int(leftMax), l25, up ? "0.75" : "0.25", cfg.hlCol);
      }
      const poc = pocLevel();
      const [val, vah] = valueLevels(poc, profHigh2, profLow2);
      const level = (y, c, s) => line.new(int(leftMax), y, xEnd, y, "bar_index", ext, c, lineStyle(s), 1);
      if (cfg.showPoc)
        level(poc, cfg.pocCol, cfg.pocStyle);
      if (cfg.showVAH)
        level(vah, cfg.vahCol, cfg.vahStyle);
      if (cfg.showVAL)
        level(val, cfg.valCol, cfg.valStyle);
      if (cfg.showVAbox) {
        box.new(int(leftMax), vah, xEnd, val, "transparent", void 0, void 0, ext, "bar_index", cfg.VAboxCol);
      }
    }
    if (cfg.showHL || cfg.dirline || cfg.lvl05 || cfg.quarters || cfg.eighths || cfg.outer || cfg.fib || cfg.labels) {
      const q = cfg.quarters || cfg.eighths;
      const o = cfg.outer;
      if (cfg.showHL)
        hl(profHigh2);
      if (cfg.showHL)
        hl(profLow2);
      if (cfg.dirline)
        diagonal();
      newLine(cfg.lvl05 || q, int(leftMax), half, cfg.lvl05Col, 1, cfg.lvl05Style);
      newLine(q, int(leftMax), l75, cfg.quartersCol, 1, cfg.quartersStyle);
      newLine(q, int(leftMax), l25, cfg.quartersCol, 1, cfg.quartersStyle);
      newLine(cfg.eighths, int(leftMax), l125, cfg.eighthsCol, 1, cfg.eighthsStyle);
      newLine(cfg.eighths, int(leftMax), l375, cfg.eighthsCol, 1, cfg.eighthsStyle);
      newLine(cfg.eighths, int(leftMax), l625, cfg.eighthsCol, 1, cfg.eighthsStyle);
      newLine(cfg.eighths, int(leftMax), l875, cfg.eighthsCol, 1, cfg.eighthsStyle);
      newLine(o && q, int(leftMax), profLow2 - (l25 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && q, int(leftMax), profLow2 - (half - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && q, int(leftMax), profHigh2 + (l25 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && cfg.eighths, int(leftMax), profLow2 - (l375 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && cfg.eighths, int(leftMax), profLow2 - (l125 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && q, int(leftMax), profHigh2 + (half - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && cfg.eighths, int(leftMax), profHigh2 + (l125 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && cfg.eighths, int(leftMax), profHigh2 + (l375 - profLow2), cfg.outerCol, 1, cfg.outerStyle);
      newLine(o && cfg.fib, int(leftMax), f161, cfg.fibCol, 1, cfg.fibStyle);
      newLine(o && cfg.fib, int(leftMax), f261, cfg.fibCol, 1, cfg.fibStyle);
      newLine(cfg.fib, int(leftMax), f618, cfg.fibCol, 1, cfg.fibStyle);
      newLine(cfg.fib, int(leftMax), f236, cfg.fibCol, 1, cfg.fibStyle);
      newLine(cfg.fib, int(leftMax), f382, cfg.fibCol, 1, cfg.fibStyle);
      newLine(cfg.fib, int(leftMax), f786, cfg.fibCol, 1, cfg.fibStyle);
      const lb = cfg.labels;
      newLabel(lb && cfg.fib, int(leftMax), f618, "0.618", cfg.hlCol);
      newLabel(lb && cfg.fib, int(leftMax), f236, "0.236", cfg.hlCol);
      newLabel(lb && cfg.fib, int(leftMax), f382, "0.382", cfg.hlCol);
      newLabel(lb && cfg.fib, int(leftMax), f786, "0.786", cfg.hlCol);
      newLabel(lb && cfg.lvl05, int(leftMax), half, "0.5", cfg.hlCol);
      newLabel(lb && cfg.showHL, int(leftMax), profHigh2, up ? "0" : "1", cfg.hlCol);
      newLabel(lb && cfg.showHL, int(leftMax), profLow2, up ? "1" : "0", cfg.hlCol);
      newLabel(lb && cfg.quarters, int(leftMax), l25, up ? "0.75" : "0.25", cfg.hlCol);
      newLabel(lb && cfg.quarters, int(leftMax), l75, up ? "0.25" : "0.75", cfg.hlCol);
      if (cfg.showRB) {
        box.new(zoneStartIndex, profHigh2, i, profLow2, "transparent", void 0, void 0, void 0, "bar_index", cfg.rangebCol);
      }
    }
  }
  const vhmsrc = isVolume ? volume : deltaOi;
  const hvol = ta.highest(Series.fromArray(bars, vhmsrc), 50).toArray().map((v) => v ?? NaN);
  const shown = (i) => cfg.extend || inZone[i];
  const profHigh = bars.map((_, i) => profHighAt(i));
  const profLow = bars.map((_, i) => profLowAt(i));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const rangeColor = String(color.rgb(54, 58, 69, 100));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: shown(i) && cfg.showvwap ? fin(vwap[i]) : NaN, color: cfg.vwapCol })),
      plot1: bars.map((b, i) => ({ time: b.time, value: shown(i) && cfg.volhm ? fin(profHigh[i]) : NaN, color: rangeColor })),
      plot2: bars.map((b, i) => ({ time: b.time, value: shown(i) && cfg.volhm ? fin(profLow[i]) : NaN, color: rangeColor }))
    },
    fills: [{
      id: "fill0",
      plot1: "plot1",
      plot2: "plot2",
      options: { title: "Plots Background" },
      colors: vhmsrc.map((v, i) => String(color.from_gradient(v, 0, hvol[i], cfg.vhmcol1, cfg.vhmcol2)))
    }],
    ...drawingOutputs(bars)
  };
}
var RangeAnalysisByLeviathan = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  drawingKinds,
  requiredSymbols
};
export {
  RangeAnalysisByLeviathan,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
