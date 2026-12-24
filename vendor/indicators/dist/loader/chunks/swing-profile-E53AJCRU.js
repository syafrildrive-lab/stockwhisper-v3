import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/swing-profile.ts
import {
  array,
  color,
  compare,
  str,
  taStep
} from "oakscriptjs";
var defaultInputs = {
  swingLength: 50,
  upColor: color.lime,
  downColor: color.orange,
  showProfile: true,
  showHeatMap: false,
  showZigZag: true,
  zigZagStyle: "Dotted",
  showPoc: true,
  pocWidth: 2,
  pocColor: color.red,
  dataSize: "Small",
  maType: "None",
  maLength: 25,
  src: "close"
};
var PROFILE_GROUP = "Swing Volume Profile";
var POC_GROUP = "Point of Control";
var MA_GROUP = "Moving Average";
var inputConfig = [
  { id: "swingLength", type: "int", title: "Swing Length", defval: 50, min: 10 },
  { id: "upColor", type: "color", title: "\u25B2", defval: color.lime, inline: "colors" },
  { id: "downColor", type: "color", title: "\u25BC", defval: color.orange, inline: "colors" },
  { id: "showProfile", type: "bool", title: "Profile", defval: true, group: PROFILE_GROUP },
  { id: "showHeatMap", type: "bool", title: "HeatMap", defval: false, group: PROFILE_GROUP },
  { id: "showZigZag", type: "bool", title: "ZigZag", defval: true, inline: "Zz" },
  { id: "zigZagStyle", type: "string", title: "", defval: "Dotted", options: ["Dotted", "Dashed", "Solid"], inline: "Zz" },
  { id: "showPoc", type: "bool", title: "PoC", defval: true, inline: "Poc", group: POC_GROUP },
  { id: "pocWidth", type: "int", title: "", defval: 2, inline: "Poc", group: POC_GROUP },
  { id: "pocColor", type: "color", title: "", defval: color.red, inline: "Poc", group: POC_GROUP },
  { id: "dataSize", type: "string", title: "Data Size", defval: "Small", options: ["Tiny", "Small", "Normal", "Large", "Huge"] },
  { id: "maType", type: "string", title: "Type", defval: "None", options: ["None", "SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"], group: MA_GROUP },
  { id: "maLength", type: "int", title: "Length", defval: 25, group: MA_GROUP },
  { id: "src", type: "source", title: "Source", defval: "close", group: MA_GROUP }
];
var plotConfig = [
  { id: "plot0", title: "MA", color: color.yellow, lineWidth: 1 }
];
var metadata = {
  title: "Swing Profile [BigBeluga]",
  shortTitle: "Swing Profile [BigBeluga]",
  overlay: true
};
var CALC_BARS = 2e3;
var MAX_LABELS = 500;
var MAX_BOXES = 500;
var MAX_LINES = 50;
var MAX_POLYLINES = 50;
var BOX_TEXT = "#FFFFFF";
var TRANSPARENT_NA = String(color.new(color.black, 100));
function liveOf(created, last, max) {
  const total = created.length + last.length;
  const count = total <= max + 5 ? total : max + (total - max) % 6;
  const from = total - count;
  return [...created.slice(Math.min(from, created.length)), ...last.slice(Math.max(0, from - created.length))];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { swingLength, showProfile, showHeatMap, showPoc } = cfg;
  const fmtVolume = (v) => str.tostring(v, "volume");
  const fmtPercent = (v) => str.tostring(v, "percent");
  const zigZagStyle = cfg.zigZagStyle === "Dotted" ? "dotted" : cfg.zigZagStyle === "Dashed" ? "dashed" : void 0;
  const source = barSource(cfg.src);
  let start = 0;
  const maStep = () => {
    const len = cfg.maLength;
    switch (cfg.maType) {
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return new WindowVwma(len);
      default:
        return null;
    }
  };
  const drawProfile = (bars, v, j, atrJ, mainColor, current, out) => {
    const { highIndex, highPrice, lowIndex, lowPrice, isDownMove } = v;
    const priceBinSize = atrJ * 0.5;
    const known = !Number.isNaN(highPrice) && !Number.isNaN(lowPrice);
    const swingBottom = known ? Math.min(highPrice, lowPrice) : NaN;
    const swingTop = known ? Math.max(highPrice, lowPrice) : NaN;
    const binCount = Math.trunc(Math.abs(highPrice - lowPrice) / priceBinSize);
    const binStep = Math.abs(highPrice - lowPrice) / binCount;
    const lastSwingIndex = known ? Math.max(highIndex, lowIndex) : NaN;
    const prevSwingIndex = known ? Math.min(highIndex, lowIndex) : NaN;
    const points = [];
    const rows = Number.isNaN(binCount) ? 0 : binCount;
    const volumeBins = new Array(rows).fill(0);
    const buyVolumeBins = new Array(rows).fill(0);
    const sellVolumeBins = new Array(rows).fill(0);
    if (!Number.isNaN(binCount)) {
      if (binCount === 0)
        throw new Error("Index 0 is out of bounds, array size is 0");
      const barOffset = j - lastSwingIndex;
      for (let i = barOffset; i <= lastSwingIndex - prevSwingIndex + barOffset; i++) {
        const b = bars[start + j - i];
        const candleVol = b.volume ?? NaN;
        for (let k = 0; k < binCount; k++) {
          const binMidPrice = swingBottom + k * binStep + binStep / 2;
          if (compare.lt(Math.abs(binMidPrice - b.close), binStep)) {
            volumeBins[k] += candleVol;
            if (compare.gt(b.close, b.open))
              buyVolumeBins[k] += candleVol;
            else
              sellVolumeBins[k] += candleVol;
          }
        }
      }
      const maxVolume = array.max(volumeBins);
      for (let k = 0; k < binCount; k++) {
        const binLow = swingBottom + k * binStep;
        const binHigh = binLow + binStep;
        const volumeRatio = volumeBins[k] / maxVolume;
        const profileWidth = Math.trunc(volumeRatio * ((lastSwingIndex - prevSwingIndex) / 2));
        const isPoc = compare.eq(volumeRatio, 1);
        const left = showProfile ? prevSwingIndex + profileWidth : prevSwingIndex;
        if (isPoc && showPoc) {
          const mid = (binLow + binHigh) / 2;
          out.lines.push({ x1: left, y1: mid, x2: lastSwingIndex, y2: mid, color: cfg.pocColor, width: cfg.pocWidth });
        }
        out.boxes.push({
          left,
          top: binHigh,
          right: showHeatMap ? lastSwingIndex : prevSwingIndex,
          bottom: binLow,
          bg: showProfile || showHeatMap ? String(color.from_gradient(volumeRatio, 0, 1, color.new(mainColor, 90), color.new(isPoc && showPoc ? cfg.pocColor : mainColor, 50))) : TRANSPARENT_NA,
          text: showHeatMap ? "" : isPoc ? fmtVolume(maxVolume) : ""
        });
        if (k === 0)
          points.push({ x: prevSwingIndex, y: binLow });
        points.push({ x: prevSwingIndex + profileWidth, y: binLow });
        points.push({ x: prevSwingIndex + profileWidth, y: binHigh });
        if (k === binCount - 1)
          points.push({ x: prevSwingIndex, y: binHigh });
      }
    }
    if (showProfile)
      out.polylines.push({ points, color: showHeatMap ? String(color.new(mainColor, 50)) : mainColor });
    const totalVolume = array.sum(volumeBins);
    const buyVolume = array.sum(buyVolumeBins);
    const sellVolume = array.sum(sellVolumeBins);
    const delta = fmtPercent((buyVolume - sellVolume) / totalVolume * 100);
    if (current) {
      out.labels.push({
        x: prevSwingIndex,
        y: !isDownMove ? swingTop : swingBottom,
        text: "T: " + fmtVolume(totalVolume) + "\nB: " + fmtVolume(buyVolume) + "\nS: " + fmtVolume(sellVolume) + "\nD: " + delta,
        style: !isDownMove ? "label_down" : "label_up",
        textColor: mainColor,
        tooltip: "T - Total Volume\nB - Buy Volume\nS - Sell Volume\nD - Delta Volume",
        alignLeft: true
      });
    } else {
      out.labels.push({
        x: prevSwingIndex,
        y: isDownMove ? swingTop : swingBottom,
        text: isDownMove ? "\u25BC" : "\u25B2",
        style: isDownMove ? "label_down" : "label_up",
        textColor: mainColor,
        tooltip: "Total Volume: " + fmtVolume(totalVolume) + "\nBuy Volume: " + fmtVolume(buyVolume) + "\nSell Volume: " + fmtVolume(sellVolume) + "\nDelta Volume: " + delta,
        alignLeft: false
      });
    }
  };
  return {
    // calc_bars_count: the first calculated bar follows the bar count
    key: (bars) => String(Math.max(0, bars.length - CALC_BARS)),
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(bars) {
      start = Math.max(0, bars.length - CALC_BARS);
      const highest = new WindowExtreme(false, swingLength);
      const lowest = new WindowExtreme(true, swingLength);
      const atr = taStep.atr(200);
      const ma = maStep();
      const machines = [highest, lowest, atr, ...ma ? [ma] : []];
      const s = {
        highest,
        lowest,
        atr,
        ma,
        active: false,
        highestArr: [],
        lowestArr: [],
        atrArr: [],
        plot0: [],
        lines: [],
        boxes: [],
        labels: [],
        polylines: [],
        steps: [{ commit: () => {
          if (s.active)
            for (const m of machines)
              m.commit();
        } }],
        vars: { highIndex: NaN, highPrice: NaN, lowIndex: NaN, lowPrice: NaN, isDownMove: false },
        lists: [],
        series: []
      };
      s.lists = [s.lines, s.boxes, s.labels, s.polylines];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      s.active = i >= start;
      if (!s.active) {
        s.plot0[i] = { time: bar.time, value: NaN };
        return;
      }
      const j = i - start;
      const h = s.highest.step(bar.high);
      const l = s.lowest.step(bar.low);
      s.highestArr[j] = h;
      s.lowestArr[j] = l;
      s.atrArr[j] = s.atr.step(bar.high, bar.low, bar.close);
      const maValue = s.ma ? s.ma.step(source(bar), bar.volume ?? NaN) : NaN;
      s.plot0[i] = { time: bar.time, value: !Number.isFinite(maValue) ? NaN : maValue };
      const v = s.vars;
      const wasDownMove = v.isDownMove;
      if (compare.eq(bar.high, h))
        v.isDownMove = true;
      if (compare.eq(bar.low, l))
        v.isDownMove = false;
      if (j > 0 && compare.eq(bars[i - 1].high, s.highestArr[j - 1]) && compare.lt(bar.high, h)) {
        v.highIndex = j - 1;
        v.highPrice = bars[i - 1].high;
      }
      if (j > 0 && compare.eq(bars[i - 1].low, s.lowestArr[j - 1]) && compare.gt(bar.low, l)) {
        v.lowIndex = j - 1;
        v.lowPrice = bars[i - 1].low;
      }
      if (v.isDownMove !== wasDownMove) {
        const swingMainColor = v.isDownMove ? cfg.downColor : cfg.upColor;
        if (cfg.showZigZag) {
          s.lines.push({ x1: v.highIndex, y1: v.highPrice, x2: v.lowIndex, y2: v.lowPrice, color: swingMainColor, style: zigZagStyle });
        }
        drawProfile(bars, v, j, s.atrArr[j], swingMainColor, false, s);
      }
    },
    result(s, bars, chart) {
      const chartFg = foregroundColorOf(chart);
      const m = bars.length - start;
      const out = { lines: [], boxes: [], labels: [], polylines: [] };
      if (m > 0) {
        const v = s.vars;
        out.lines.push({ x1: v.highIndex, y1: v.highPrice, x2: v.lowIndex, y2: v.lowPrice, color: chartFg, style: "dashed" });
        drawProfile(bars, v, m - 1, s.atrArr[m - 1], chartFg, true, out);
      }
      const interval = barInterval(bars);
      const time = (x) => barTime(bars, start + x, interval);
      const drawn = (...v) => v.every((x) => !Number.isNaN(x));
      const size = cfg.dataSize === "Small" ? "small" : cfg.dataSize === "Normal" ? "normal" : cfg.dataSize === "Large" ? "large" : cfg.dataSize === "Huge" ? "huge" : "tiny";
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        lines: liveOf(s.lines, out.lines, MAX_LINES).filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
          time1: time(l.x1),
          price1: l.y1,
          time2: time(l.x2),
          price2: l.y2,
          color: l.color,
          ...l.style ? { style: l.style } : {},
          ...l.width !== void 0 ? { width: l.width } : {}
        })),
        boxes: liveOf(s.boxes, out.boxes, MAX_BOXES).filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
          time1: time(b.left),
          price1: b.top,
          time2: time(b.right),
          price2: b.bottom,
          borderColor: TRANSPARENT_NA,
          borderWidth: 0,
          bgColor: b.bg,
          ...b.text !== "" ? { text: b.text, textColor: BOX_TEXT } : {}
        })),
        labels: liveOf(s.labels, out.labels, MAX_LABELS).filter((l) => drawn(l.x, l.y)).map((l) => ({
          time: time(l.x),
          price: l.y,
          text: l.text,
          color: TRANSPARENT_NA,
          style: l.style,
          textColor: l.textColor,
          size,
          tooltip: l.tooltip,
          ...l.alignLeft ? { textAlign: "left" } : {}
        })),
        polylines: liveOf(s.polylines, out.polylines, MAX_POLYLINES).filter((p) => p.points.length > 0 && p.points.every((pt) => drawn(pt.x, pt.y))).map((p) => ({
          points: p.points.map((pt) => ({ time: time(pt.x), price: pt.y })),
          curved: false,
          closed: true,
          lineColor: p.color
        }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var SwingProfile = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SwingProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
