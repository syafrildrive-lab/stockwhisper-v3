import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-positive-negative.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  period: 30,
  criticalValue: 10,
  criticalValueColor: "#c5c5c5",
  criticalValueWidth: 1,
  upColor: String(color.rgb(83, 167, 87, 70)),
  downColor: String(color.rgb(247, 90, 90, 70)),
  lineWidth: 2,
  fill: true,
  atrFraction: 0.1,
  maVisible: true,
  maLength: 30,
  maType: "SMA",
  maColor: String(color.new("#858b94", 44)),
  maWidth: 1
};
var inputConfig = [
  { id: "period", type: "int", title: "Period Length", defval: 30, min: 10, max: 50 },
  { id: "criticalValue", type: "int", title: "Critical Value Line", defval: 10, min: 0, max: 20 },
  { id: "criticalValueColor", type: "color", title: "Critical Value Line Color", defval: defaultInputs.criticalValueColor },
  { id: "criticalValueWidth", type: "int", title: "Critical Value Line Width", defval: 1, min: 1, max: 4 },
  { id: "upColor", type: "color", title: "Signal Line Up", defval: defaultInputs.upColor },
  { id: "downColor", type: "color", title: "Signal Line Down", defval: defaultInputs.downColor },
  { id: "lineWidth", type: "int", title: "Signal Line Width", defval: 2, min: 1, max: 4 },
  { id: "fill", type: "bool", title: "Cloud", defval: true },
  { id: "atrFraction", type: "float", title: "Fraction of ATR", defval: 0.1, min: 0, max: 0.9, step: 0.1 },
  { id: "maVisible", type: "bool", title: "Show Moving Average", defval: true },
  { id: "maLength", type: "int", title: "Moving Average Length", defval: 30, min: 1, max: 200 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "SMA", options: ["SMA", "EMA"] },
  { id: "maColor", type: "color", title: "Moving Average Color", defval: defaultInputs.maColor },
  { id: "maWidth", type: "int", title: "Moving Average Width", defval: 1, min: 1, max: 4 }
];
var plotConfig = [
  { id: "plot0", title: "Critical Value Line", color: "#c5c5c5", lineWidth: 1 },
  { id: "plot1", title: "VPN", color: defaultInputs.upColor, lineWidth: 2 },
  { id: "plot2", title: "Moving Average", color: defaultInputs.maColor, lineWidth: 1 }
];
var metadata = {
  title: "Volume Positive Negative (VPN)",
  shortTitle: "VPN v4.0",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const period = cfg.period;
  return {
    init() {
      const s = {
        atr: taStep.atr(period),
        ema: taStep.ema(3),
        // movingAverage = iMAType == 'SMA' ? ta.sma(vpn, iMALength) : ta.ema(vpn, iMALength)
        ma: cfg.maType === "SMA" ? new WindowSma(cfg.maLength) : taStep.ema(cfg.maLength),
        hlc3: [],
        volume: [],
        critical: [],
        line: [],
        maPlot: [],
        fillColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.ema, s.ma];
      s.series = [s.hlc3, s.volume, s.critical, s.line, s.maPlot, s.fillColors];
      return s;
    },
    bar(s, k, bars) {
      const b = bars[k];
      const hlc3 = s.hlc3;
      const volume = s.volume;
      hlc3[k] = (b.high + b.low + b.close) / 3;
      volume[k] = b.volume ?? NaN;
      const at = (a, j) => j >= 0 ? a[j] : NaN;
      const dist = s.atr.step(b.high, b.low, b.close) * cfg.atrFraction;
      let vp = 0;
      let vn = 0;
      let vtot = 0;
      for (let i = 0; i <= period - 1; i++) {
        const h0 = at(hlc3, k - i);
        const h1 = at(hlc3, k - i - 1);
        const v = at(volume, k - i);
        if (h0 > h1 + dist)
          vp = vp + v;
        else if (h0 < h1 - dist)
          vn = vn + v;
        vtot = vtot + v;
      }
      const avg = vtot / period;
      const raw = avg === 0 || isNaN(avg) ? NaN : (vp - vn) / avg / period * 100;
      const vpn = s.ema.step(raw);
      const ma = s.ma.step(vpn);
      const t = b.time;
      const lColor = vpn > cfg.criticalValue ? cfg.upColor : cfg.downColor;
      s.critical[k] = { time: t, value: cfg.criticalValue, color: cfg.criticalValueColor };
      s.line[k] = { time: t, value: vpn, color: lColor };
      s.maPlot[k] = { time: t, value: cfg.maVisible ? ma : NaN, color: cfg.maColor };
      s.fillColors[k] = cfg.fill ? lColor : "transparent";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.critical.slice(), plot1: s.line.slice(), plot2: s.maPlot.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
        markers: []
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
var VolumePositiveNegative = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumePositiveNegative,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
