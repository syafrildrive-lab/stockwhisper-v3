import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wavelet-transform-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  preset: "Default",
  src: "close",
  periodInput: 16,
  levelsInput: 3,
  approxOnly: true,
  detailMult: 1,
  atrLenInput: 14,
  atrMultInput: 1.5,
  displayStyle: "Wave",
  showRadial: true,
  radialTrans: 75,
  waveLayers: 5,
  waveSpan: 12,
  waveBrightness: 30,
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  showCandles: false,
  barTrans: 0,
  showBgcolor: false,
  bgTrans: 90
};
var inputConfig = [
  { id: "preset", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "periodInput", type: "int", title: "Wavelet Period", defval: 16, min: 4, max: 200 },
  { id: "levelsInput", type: "int", title: "Wavelet Levels", defval: 3, min: 1, max: 6 },
  { id: "approxOnly", type: "bool", title: "Wavelet Approximation Only", defval: true },
  { id: "detailMult", type: "float", title: "Wavelet Detail Threshold", defval: 1, min: 0.1, max: 5, step: 0.1 },
  { id: "atrLenInput", type: "int", title: "ATR Period", defval: 14, min: 1 },
  { id: "atrMultInput", type: "float", title: "ATR Mult", defval: 1.5, min: 0.1, step: 0.1 },
  { id: "displayStyle", type: "string", title: "Trend Display", defval: "Wave", options: ["Line", "Wave"] },
  { id: "showRadial", type: "bool", title: "Show Radial Layering", defval: true },
  { id: "radialTrans", type: "int", title: "Radial Layer Transparency", defval: 75, min: 0, max: 100 },
  { id: "waveLayers", type: "int", title: "Wave Layers", defval: 5, min: 3, max: 5 },
  { id: "waveSpan", type: "int", title: "Wave Span", defval: 12, min: 4, max: 40 },
  { id: "waveBrightness", type: "int", title: "Wave Brightness", defval: 30, min: 10, max: 70 },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00ffaa" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ff0000" },
  { id: "showCandles", type: "bool", title: "Enable Bar Coloring", defval: false },
  { id: "barTrans", type: "int", title: "Bar Color Transparency", defval: 0, min: 0, max: 100 },
  { id: "showBgcolor", type: "bool", title: "Enable Background Coloring", defval: false },
  { id: "bgTrans", type: "int", title: "Background Color Transparency", defval: 90, min: 0, max: 100 }
];
var HIDDEN = { color: "transparent", lineWidth: 1, display: "none" };
var plotConfig = [
  { id: "plot0", title: "Wavelet Transform Trend Glow", color: "#00ffaa", lineWidth: 6, style: "linebr", display: "pane" },
  { id: "plot1", title: "Wavelet Transform Trend", color: "#00ffaa", lineWidth: 3, style: "linebr" },
  { id: "plot2", title: "Radial Base", ...HIDDEN },
  { id: "plot3", title: "Radial 1", ...HIDDEN },
  { id: "plot4", title: "Radial 2", ...HIDDEN },
  { id: "plot5", title: "Radial 3", ...HIDDEN },
  { id: "plot6", title: "Radial 4", ...HIDDEN },
  { id: "plot7", title: "Radial 5", ...HIDDEN },
  { id: "plot8", title: "Radial 6", ...HIDDEN },
  { id: "plot9", title: "Radial Edge", ...HIDDEN },
  { id: "plot10", title: "Wave Layer Base", ...HIDDEN },
  { id: "plot11", title: "Wave Layer 1", ...HIDDEN },
  { id: "plot12", title: "Wave Layer 2", ...HIDDEN },
  { id: "plot13", title: "Wave Layer 3", ...HIDDEN },
  { id: "plot14", title: "Wave Layer 4", ...HIDDEN },
  { id: "plot15", title: "Wave Layer 5", ...HIDDEN }
];
var metadata = {
  title: "Wavelet Transform Trend [QuantAlgo]",
  shortTitle: "Wavelet Transform Trend [QuantAlgo]",
  overlay: true
};
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcOf = barSource(cfg.src);
  const periodRaw = cfg.preset === "Fast Response" ? 8 : cfg.preset === "Smooth Trend" ? 32 : cfg.periodInput;
  const levelsRaw = cfg.preset === "Fast Response" ? 2 : cfg.preset === "Smooth Trend" ? 4 : cfg.levelsInput;
  const atrLen = cfg.preset === "Fast Response" ? 10 : cfg.preset === "Smooth Trend" ? 21 : cfg.atrLenInput;
  const atrMult = cfg.preset === "Fast Response" ? 1.2 : cfg.preset === "Smooth Trend" ? 2 : cfg.atrMultInput;
  const [bullishColor, bearishColor] = cfg.colorPreset === "Custom" ? [cfg.bullishColor, cfg.bearishColor] : COLOR_PRESETS[cfg.colorPreset];
  const maxLevels = Math.max(1, Math.trunc(Math.floor(Math.log(periodRaw) / Math.log(2) + 1e-9)));
  const levels = Math.max(1, Math.min(levelsRaw, Math.min(6, maxLevels)));
  const levelSpan = Math.trunc(Math.pow(2, levels)) - 1;
  const base = Math.max(1, Math.trunc(Math.round((periodRaw - 1) / Math.max(1, levelSpan))));
  const shifts = [1, 2, 4, 8, 16, 32].map((k) => Math.min(base * k, periodRaw));
  const softThresh = (x, t) => {
    const ax = Math.abs(x);
    return le(ax, t) ? 0 : Math.sign(x) * (ax - t);
  };
  const showLine = cfg.displayStyle === "Line";
  const radialT = (idx) => {
    const ceilT = cfg.radialTrans + (100 - cfg.radialTrans) * 0.85;
    return Math.trunc(Math.round(cfg.radialTrans + (ceilT - cfg.radialTrans) * Math.pow(idx / 6, 0.8)));
  };
  const radialTs = [0, 1, 2, 3, 4, 5, 6].map(radialT);
  const radialK = [0.142857, 0.285714, 0.428571, 0.571429, 0.714286, 0.857143];
  const waveOff1 = Math.max(1, Math.trunc(Math.round(cfg.waveSpan * 1 / cfg.waveLayers)));
  const waveOff2 = Math.max(waveOff1 + 1, Math.trunc(Math.round(cfg.waveSpan * 2 / cfg.waveLayers)));
  const waveOff3 = Math.max(waveOff2 + 1, Math.trunc(Math.round(cfg.waveSpan * 3 / cfg.waveLayers)));
  const waveOff4 = Math.max(waveOff3 + 1, Math.trunc(Math.round(cfg.waveSpan * 4 / cfg.waveLayers)));
  const waveOff5 = Math.max(waveOff4 + 1, cfg.waveSpan);
  const waveOffs = [0, waveOff1, waveOff2, waveOff3, waveOff4, waveOff5];
  const waveT = [
    cfg.waveBrightness,
    Math.min(92, cfg.waveBrightness + 12),
    Math.min(94, cfg.waveBrightness + 22),
    Math.min(96, cfg.waveBrightness + 30),
    Math.min(97, cfg.waveBrightness + 36)
  ];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        approx: Array.from({ length: 7 }, () => []),
        rmas: Array.from({ length: 6 }, () => taStep.rma(atrLen)),
        atr: taStep.atr(atrLen),
        wavelet: [],
        plots: Array.from({ length: 16 }, () => []),
        radialFill: Array.from({ length: 7 }, () => []),
        waveFill: Array.from({ length: 5 }, () => []),
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { upperBand: NaN, lowerBand: NaN, level: NaN, dir: 0 },
        lists: [],
        series: []
      };
      s.steps = [...s.rmas, s.atr];
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [...s.approx, s.wavelet, ...s.plots, ...s.radialFill, ...s.waveFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const ap = s.approx;
      ap[0][i] = srcOf(b);
      let sum = 0;
      for (let k = 1; k <= 6; k++) {
        const sh = shifts[k - 1];
        const p = ap[k - 1];
        const pv = p[i];
        const a = k === 1 || levels >= k ? i >= sh ? (pv + p[i - sh]) * 0.5 : NaN : pv;
        ap[k][i] = a;
        if (!cfg.approxOnly) {
          const d2 = pv - a;
          const threshold = cfg.detailMult * (s.rmas[k - 1].step(Math.abs(d2)) * 1.2533);
          sum += softThresh(d2, threshold);
        }
      }
      const a6 = ap[6][i];
      const waveletPath = cfg.approxOnly ? a6 : a6 + sum;
      const waveletConfirmed = waveletPath;
      s.wavelet[i] = waveletConfirmed;
      const midConfirmed = (b.high + b.low) / 2;
      const atr = s.atr.step(b.high, b.low, b.close);
      const prevD = v.dir;
      const trendDev = atr * atrMult;
      const upperRaw = waveletConfirmed + trendDev;
      const lowerRaw = waveletConfirmed - trendDev;
      if (!isNaN(upperRaw) && !isNaN(lowerRaw)) {
        const prevUpper = isNaN(v.upperBand) ? upperRaw : v.upperBand;
        const prevLower = isNaN(v.lowerBand) ? lowerRaw : v.lowerBand;
        const close = b.close;
        const prevClose = i > 0 && !isNaN(bars[i - 1].close) ? bars[i - 1].close : close;
        const prevDir = v.dir;
        v.lowerBand = gt(lowerRaw, prevLower) || lt(prevClose, prevLower) ? lowerRaw : prevLower;
        v.upperBand = lt(upperRaw, prevUpper) || gt(prevClose, prevUpper) ? upperRaw : prevUpper;
        v.dir = prevDir === 0 ? gt(close, waveletConfirmed) ? 1 : -1 : prevDir === -1 ? gt(close, v.upperBand) ? 1 : -1 : lt(close, v.lowerBand) ? -1 : 1;
        v.level = v.dir === 1 ? v.lowerBand : v.upperBand;
      }
      const d = v.dir;
      const trendLevel = v.level;
      const t = b.time;
      const bullShift = d === 1 && prevD === -1;
      const bearShift = d === -1 && prevD === 1;
      const anyShift = bullShift || bearShift;
      const shiftFlags = [bullShift, bearShift, anyShift];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = shiftFlags[k];
        if (shiftFlags[k])
          s.times[k].push(t);
      }
      const trendColor = d === -1 ? bearishColor : bullishColor;
      const showWave = !showLine && !isNaN(waveletConfirmed);
      const hasTrend = d !== 0 && !isNaN(trendLevel);
      const lineLive = showLine && hasTrend && !anyShift;
      const plots = s.plots;
      const line = lineLive ? trendLevel : NaN;
      plots[0][i] = { time: t, value: line, color: String(color.new(trendColor, 70)) };
      plots[1][i] = { time: t, value: line, color: trendColor };
      const radialOn = showLine && cfg.showRadial && lineLive;
      const radialBase = radialOn ? trendLevel : NaN;
      const radialEdge = radialOn ? midConfirmed : NaN;
      const radialGap = radialEdge - radialBase;
      plots[2][i] = { time: t, value: radialBase };
      for (let k = 0; k < 6; k++)
        plots[3 + k][i] = { time: t, value: radialOn ? radialBase + radialGap * radialK[k] : NaN };
      plots[9][i] = { time: t, value: radialEdge };
      for (let k = 0; k < 7; k++)
        s.radialFill[k][i] = radialOn ? String(color.new(trendColor, radialTs[k])) : "transparent";
      for (let k = 0; k < 6; k++) {
        const on = showWave && (k < 4 || cfg.waveLayers >= k);
        const j = i - waveOffs[k];
        plots[10 + k][i] = { time: t, value: on && j >= 0 ? s.wavelet[j] : NaN };
      }
      for (let k = 0; k < 5; k++) {
        const on = showWave && hasTrend && (k < 3 || cfg.waveLayers >= k + 1);
        s.waveFill[k][i] = on ? String(color.new(trendColor, waveT[k])) : "transparent";
      }
      if (cfg.showCandles && hasTrend)
        s.barColors.push({ time: t, color: String(color.new(trendColor, cfg.barTrans)) });
      if (cfg.showBgcolor && hasTrend)
        s.bgColors.push({ time: t, color: String(color.new(trendColor, cfg.bgTrans)) });
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      for (let p = 0; p < 16; p++)
        plots[`plot${p}`] = s.plots[p].slice();
      const fills = [
        ...s.radialFill.map((colors, k) => ({ plot1: `plot${2 + k}`, plot2: `plot${3 + k}`, options: { title: `Radial Layer ${k + 1}` }, colors: colors.slice() })),
        ...s.waveFill.map((colors, k) => ({ plot1: `plot${10 + k}`, plot2: `plot${11 + k}`, options: { title: `Wave Layer ${k + 1}` }, colors: colors.slice() }))
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: [],
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Wavelet Trend", message: "Wavelet Transform Trend: BULLISH on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Wavelet Trend", message: "Wavelet Transform Trend: BEARISH on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Any Wavelet Trend Flip", message: "Wavelet Transform Trend: Trend flipped on {{exchange}}:{{ticker}} - {{interval}}" }
];
var WaveletTransformTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  WaveletTransformTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
