import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/market-structure-trend.ts
import { ta, getSourceSeries, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Structure Shift", message: "Market Structure Trend: BULLISH structure shift confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Structure Shift", message: "Market Structure Trend: BEARISH structure shift confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Any Structure Shift", message: "Market Structure Trend: Market structure trend flipped on {{exchange}}:{{ticker}} - {{interval}}" }
];
var defaultInputs = {
  preset: "Default",
  src: "close",
  leftBars: 5,
  rightBars: 5,
  bufferPct: 0,
  breakOnWick: false,
  showRadial: true,
  radialTrans: 75,
  showMarkers: true,
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  showCandles: false,
  barTrans: 0,
  showBgcolor: false,
  bgTrans: 90
};
var G_STRUCTURE = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Structure Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var G_VISUAL = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Visual Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var inputConfig = [
  { id: "preset", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"], group: G_STRUCTURE },
  { id: "src", type: "source", title: "Source", defval: "close", group: G_STRUCTURE },
  { id: "leftBars", type: "int", title: "Left Structure Bars", defval: 5, min: 1, max: 200, group: G_STRUCTURE },
  { id: "rightBars", type: "int", title: "Right Structure Bars", defval: 5, min: 1, max: 200, group: G_STRUCTURE },
  { id: "bufferPct", type: "float", title: "Confirmation Buffer %", defval: 0, min: 0, max: 100, step: 0.5, group: G_STRUCTURE },
  { id: "breakOnWick", type: "bool", title: "Break On Wick", defval: false, group: G_STRUCTURE },
  { id: "showRadial", type: "bool", title: "Show Radial Layering", defval: true, group: G_VISUAL },
  { id: "radialTrans", type: "int", title: "Radial Layer Transparency", defval: 75, min: 0, max: 100, group: G_VISUAL },
  { id: "showMarkers", type: "bool", title: "Show Structure Shift Markers", defval: true, group: G_VISUAL },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"], group: G_VISUAL },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00ffaa", group: G_VISUAL },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ff0000", group: G_VISUAL },
  { id: "showCandles", type: "bool", title: "Enable Bar Coloring", defval: false, group: G_VISUAL },
  { id: "barTrans", type: "int", title: "Bar Color Transparency", defval: 0, min: 0, max: 100, group: G_VISUAL },
  { id: "showBgcolor", type: "bool", title: "Enable Background Coloring", defval: false, group: G_VISUAL },
  { id: "bgTrans", type: "int", title: "Background Color Transparency", defval: 90, min: 0, max: 100, group: G_VISUAL }
];
var plotConfig = [
  { id: "plot0", title: "Glow Up", color: String(color.new("#00ffaa", 70)), lineWidth: 6, style: "linebr" },
  { id: "plot1", title: "Glow Down", color: String(color.new("#ff0000", 70)), lineWidth: 6, style: "linebr" },
  { id: "plot2", title: "Bullish Structure", color: "#00ffaa", lineWidth: 2, style: "linebr" },
  { id: "plot3", title: "Bearish Structure", color: "#ff0000", lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "Radial Base", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Radial 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Radial 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot7", title: "Radial 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot8", title: "Radial Edge", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Market Structure Trend [QuantAlgo]",
  shortTitle: "Market Structure Trend [QuantAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var PRESET_COLORS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const leftBars = cfg.preset === "Fast Response" ? 3 : cfg.preset === "Smooth Trend" ? 12 : cfg.leftBars;
  const rightBars = cfg.preset === "Fast Response" ? 3 : cfg.preset === "Smooth Trend" ? 12 : cfg.rightBars;
  const bufferPct = cfg.preset === "Smooth Trend" ? 10 : cfg.preset === "Fast Response" ? 0 : cfg.bufferPct;
  const [bullishColor, bearishColor] = PRESET_COLORS[cfg.colorPreset] ?? [cfg.bullishColor, cfg.bearishColor];
  const srcSeries = getSourceSeries(bars, cfg.src);
  const src = A(srcSeries);
  const highS = getSourceSeries(bars, "high");
  const lowS = getSourceSeries(bars, "low");
  const pivotHigh = A(ta.pivothigh(highS, leftBars, rightBars));
  const pivotLow = A(ta.pivotlow(lowS, leftBars, rightBars));
  const radialT = [
    cfg.radialTrans,
    Math.min(100, cfg.radialTrans + 12),
    Math.min(100, cfg.radialTrans + 24),
    Math.min(100, cfg.radialTrans + 32)
  ];
  const glowUp = String(color.new(bullishColor, 70));
  const glowDown = String(color.new(bearishColor, 70));
  const plots = {};
  for (let k = 0; k < 9; k++)
    plots[`plot${k}`] = [];
  const fillColors = [[], [], [], []];
  const markers = [];
  const barColors = [];
  const bgColors = [];
  const bullFlags = [], bearFlags = [], anyFlags = [];
  let swingHigh = NaN;
  let swingLow = NaN;
  let dir = 0;
  let level = NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const t = b.time;
    const prevDir = i > 0 ? dir : NaN;
    if (!isNaN(pivotHigh[i]))
      swingHigh = pivotHigh[i];
    if (!isNaN(pivotLow[i]))
      swingLow = pivotLow[i];
    const ready = !isNaN(swingHigh) && !isNaN(swingLow);
    const structureRange = ready ? Math.abs(swingHigh - swingLow) : NaN;
    const confirmBuffer = (isNaN(structureRange) ? 0 : structureRange) * bufferPct / 100;
    const breakDownLevel = swingLow - confirmBuffer;
    const breakUpLevel = swingHigh + confirmBuffer;
    const breakDownSrc = cfg.breakOnWick ? b.low : src[i];
    const breakUpSrc = cfg.breakOnWick ? b.high : src[i];
    if (barIsConfirmed(i) && ready) {
      if (dir === 0) {
        dir = ge(src[i], (swingHigh + swingLow) / 2) ? 1 : -1;
        level = dir === 1 ? swingLow : swingHigh;
      } else if (dir === 1) {
        if (lt(breakDownSrc, breakDownLevel)) {
          dir = -1;
          level = swingHigh;
        } else {
          level = swingLow;
        }
      } else if (dir === -1) {
        if (gt(breakUpSrc, breakUpLevel)) {
          dir = 1;
          level = swingLow;
        } else {
          level = swingHigh;
        }
      }
    }
    const bullShift = dir === 1 && prevDir === -1 && barIsConfirmed(i);
    const bearShift = dir === -1 && prevDir === 1 && barIsConfirmed(i);
    bullFlags.push(bullShift);
    bearFlags.push(bearShift);
    anyFlags.push(bullShift || bearShift);
    const structureColor = dir === -1 ? bearishColor : bullishColor;
    const line = dir === 0 ? NaN : level;
    const up = dir === 1 ? line : NaN;
    const dn = dir === -1 ? line : NaN;
    plots.plot0.push({ time: t, value: up, color: glowUp });
    plots.plot1.push({ time: t, value: dn, color: glowDown });
    plots.plot2.push({ time: t, value: up, color: bullishColor });
    plots.plot3.push({ time: t, value: dn, color: bearishColor });
    const base = line;
    const edge = dir === 0 ? NaN : (b.high + b.low) / 2;
    const both = !isNaN(base) && !isNaN(edge);
    const r1 = both ? base + (edge - base) * 0.25 : NaN;
    const r2 = both ? base + (edge - base) * 0.5 : NaN;
    const r3 = both ? base + (edge - base) * 0.75 : NaN;
    const radial = [base, r1, r2, r3, edge];
    for (let k = 0; k < 5; k++)
      plots[`plot${k + 4}`].push({ time: t, value: cfg.showRadial ? radial[k] : NaN });
    for (let k = 0; k < 4; k++) {
      fillColors[k].push(cfg.showRadial && dir !== 0 ? String(color.new(structureColor, radialT[k])) : "transparent");
    }
    if (cfg.showMarkers && !isNaN(line)) {
      if (bullShift)
        markers.push({ time: t, position: "atPriceMiddle", price: line, shape: "circle", color: bullishColor, size: "tiny", id: "shape0" });
      if (bearShift)
        markers.push({ time: t, position: "atPriceMiddle", price: line, shape: "circle", color: bearishColor, size: "tiny", id: "shape1" });
    }
    if (cfg.showCandles && dir !== 0)
      barColors.push({ time: t, color: String(color.new(structureColor, cfg.barTrans)) });
    if (cfg.showBgcolor && dir !== 0)
      bgColors.push({ time: t, color: String(color.new(structureColor, cfg.bgTrans)) });
  }
  const titles = ["Radial Layer 1", "Radial Layer 2", "Radial Layer 3", "Radial Layer 4"];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills: titles.map((title, k) => ({ plot1: `plot${k + 4}`, plot2: `plot${k + 5}`, options: { title }, colors: fillColors[k] })),
    markers,
    barColors,
    bgColors,
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags, anyFlags])
  };
}
var MarketStructureTrend = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MarketStructureTrend,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
