import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zvol-z-score-volume-heatmap.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maLen: 100,
  stdLen: 100,
  thresholdLow: 0,
  thresholdMed: 1,
  thresholdHigh: 2.5,
  thresholdExtreme: 4,
  colLow: color.gray,
  colMed: color.teal,
  colHigh: color.orange,
  colExtreme: color.red,
  ribbonOpacity: 20,
  showBG: true
};
var inputConfig = [
  { id: "maLen", type: "int", title: "Moving Average Length", defval: 100, min: 2, group: "Heatmap Settings" },
  { id: "stdLen", type: "int", title: "Standard Deviation Length", defval: 100, min: 2, group: "Heatmap Settings" },
  { id: "thresholdLow", type: "float", title: "Low Threshold (\u03C3)", defval: 0, group: "Heatmap Settings" },
  { id: "thresholdMed", type: "float", title: "Medium Threshold (\u03C3)", defval: 1, group: "Heatmap Settings" },
  { id: "thresholdHigh", type: "float", title: "High Threshold (\u03C3)", defval: 2.5, group: "Heatmap Settings" },
  { id: "thresholdExtreme", type: "float", title: "Extreme Threshold (\u03C3)", defval: 4, group: "Heatmap Settings" },
  { id: "colLow", type: "color", title: "Low", defval: color.gray, group: "Zone Colors" },
  { id: "colMed", type: "color", title: "Medium", defval: color.teal, group: "Zone Colors" },
  { id: "colHigh", type: "color", title: "High", defval: color.orange, group: "Zone Colors" },
  { id: "colExtreme", type: "color", title: "Extreme", defval: color.red, group: "Zone Colors" },
  { id: "ribbonOpacity", type: "int", title: "Ribbon Shading Opacity (0\u2013100)", defval: 20, min: 0, max: 100, group: "Heatmap Settings" },
  { id: "showBG", type: "bool", title: "Show Background Heatmap", defval: true, group: "Heatmap Settings" }
];
var EMA21_COL = String(color.new("#b5feed", 0));
var EMA34_COL = String(color.new("#089590", 0));
var plotConfig = [
  { id: "plot0", title: "Volume", color: "#2962FF", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "EMA 21", color: EMA21_COL, lineWidth: 1 },
  { id: "plot2", title: "EMA 34", color: EMA34_COL, lineWidth: 1 }
];
var metadata = {
  title: "ZVOL \u2014 Z-Score Volume Heatmap",
  shortTitle: "ZVOL",
  overlay: false,
  precision: 1,
  format: "volume"
};
var lt = (a, b) => b - a > 1e-10;
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bgByZone = [
    "transparent",
    String(color.new(cfg.colLow, 65)),
    String(color.new(cfg.colMed, 65)),
    String(color.new(cfg.colHigh, 65)),
    String(color.new(cfg.colExtreme, 65))
  ];
  const zoneCol = [cfg.colLow, cfg.colMed, cfg.colHigh, cfg.colExtreme, cfg.colExtreme];
  const fillUp = String(color.new("#b5feed", cfg.ribbonOpacity));
  const fillDown = String(color.new("#06706d", cfg.ribbonOpacity));
  return {
    init() {
      const ma = new WindowSma(cfg.maLen);
      const dev = new WindowStdev(cfg.stdLen);
      const ema21 = taStep.ema(21);
      const ema34 = taStep.ema(34);
      const s = {
        ma,
        dev,
        ema21,
        ema34,
        volumePlot: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        bgColors: [],
        steps: [ma, dev, ema21, ema34],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.volumePlot, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const vol = bars[i].volume ?? NaN;
      const volMA = s.ma.step(vol);
      const volStdev = s.dev.step(vol);
      const ema21 = s.ema21.step(vol);
      const ema34 = s.ema34.step(vol);
      const z = (vol - volMA) / volStdev;
      const zone = lt(z, cfg.thresholdLow) ? 0 : lt(z, cfg.thresholdMed) ? 1 : lt(z, cfg.thresholdHigh) ? 2 : lt(z, cfg.thresholdExtreme) ? 3 : 4;
      if (cfg.showBG && zone > 0)
        s.bgColors.push({ time: t, color: bgByZone[zone] });
      s.volumePlot[i] = { time: t, value: vol, color: zoneCol[zone] };
      s.plot1[i] = { time: t, value: ema21, color: EMA21_COL };
      s.plot2[i] = { time: t, value: ema34, color: EMA34_COL };
      s.fillColors[i] = gt(ema21, ema34) ? fillUp : fillDown;
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          precision: metadata.precision,
          format: metadata.format
        },
        plots: { plot0: s.volumePlot.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "EMA Fill" }, colors: s.fillColors.slice() }],
        bgColors: s.bgColors.slice()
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
var ZvolZScoreVolumeHeatmap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZvolZScoreVolumeHeatmap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
