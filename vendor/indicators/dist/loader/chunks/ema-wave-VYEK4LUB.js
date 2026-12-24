import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-wave.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  aLength: 5,
  bLength: 25,
  cLength: 50,
  smaLength: 4,
  cutoff: 10,
  identifySpikes: false,
  colorBarsOnSpikes: false,
  src: "hlc3"
};
var inputConfig = [
  { id: "aLength", type: "int", title: "Wave A Length", defval: 5, min: 1 },
  { id: "bLength", type: "int", title: "Wave B Length", defval: 25, min: 1 },
  { id: "cLength", type: "int", title: "Wave C Length", defval: 50, min: 1 },
  { id: "smaLength", type: "int", title: "Wave SMA Length", defval: 4, min: 1 },
  { id: "cutoff", type: "int", title: "Cutoff", defval: 10, min: 1 },
  { id: "identifySpikes", type: "bool", title: "Identify Spikes/Exhaustions", defval: false },
  { id: "colorBarsOnSpikes", type: "bool", title: "Color Bars on Spikes/Exhaustions", defval: false },
  { id: "src", type: "source", title: "Source", defval: "hlc3" }
];
var plotConfig = [
  { id: "waveC", title: "WaveC", color: "#800000", lineWidth: 3, style: "histogram" },
  { id: "waveCSpike", title: "WaveC Spike", color: "#FF00FF", lineWidth: 3, style: "histogram" },
  { id: "waveB", title: "WaveB", color: "#0000FF", lineWidth: 3, style: "histogram" },
  { id: "waveBSpike", title: "WaveB Spike", color: "#FF00FF", lineWidth: 3, style: "histogram" },
  { id: "waveA", title: "WaveA", color: "#FF0000", lineWidth: 3, style: "histogram" }
];
var hlineConfig = [
  { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
];
var metadata = {
  title: "EMA Wave Indicator",
  shortTitle: "EMAW",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const warmup = cfg.cLength + cfg.smaLength;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const emaA = taStep.ema(cfg.aLength);
      const emaB = taStep.ema(cfg.bLength);
      const emaC = taStep.ema(cfg.cLength);
      const smaA = new WindowSma(cfg.smaLength);
      const smaB = new WindowSma(cfg.smaLength);
      const smaC = new WindowSma(cfg.smaLength);
      const s = {
        emaA,
        emaB,
        emaC,
        smaA,
        smaB,
        smaC,
        plots: [[], [], [], [], []],
        barColors: [],
        steps: [emaA, emaB, emaC, smaA, smaB, smaC],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const src = value(bars[i]);
      const wa = s.smaA.step(src - s.emaA.step(src));
      const wb = s.smaB.step(src - s.emaB.step(src));
      const wc = s.smaC.step(src - s.emaC.step(src));
      const p = s.plots;
      const waveCPlot = p[0], waveCSPlot = p[1], waveBPlot = p[2], waveBSPlot = p[3], waveAPlot = p[4];
      if (i < warmup) {
        waveCPlot[i] = { time: t, value: NaN };
        waveCSPlot[i] = { time: t, value: NaN };
        waveBPlot[i] = { time: t, value: NaN };
        waveBSPlot[i] = { time: t, value: NaN };
        waveAPlot[i] = { time: t, value: NaN };
        return;
      }
      const wcf = wb !== 0 ? wc / wb > cfg.cutoff : false;
      const wbf = wa !== 0 ? wb / wa > cfg.cutoff : false;
      waveCPlot[i] = { time: t, value: wc };
      waveCSPlot[i] = { time: t, value: cfg.identifySpikes && wcf ? wc : NaN };
      waveBPlot[i] = { time: t, value: wb };
      waveBSPlot[i] = { time: t, value: cfg.identifySpikes && wbf ? wb : NaN };
      waveAPlot[i] = { time: t, value: wa };
      if (cfg.colorBarsOnSpikes) {
        if (wcf && wbf)
          s.barColors.push({ time: t, color: "#81F7F3" });
        else if (wcf || wbf)
          s.barColors.push({ time: t, color: "#E040FB" });
      }
    },
    result(s) {
      const [waveCPlot, waveCSPlot, waveBPlot, waveBSPlot, waveAPlot] = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "waveC": waveCPlot.slice(),
          "waveCSpike": waveCSPlot.slice(),
          "waveB": waveBPlot.slice(),
          "waveBSpike": waveBSPlot.slice(),
          "waveA": waveAPlot.slice()
        },
        hlines: hlineConfig.map((h) => ({ value: h.value, options: h.options })),
        barColors: s.barColors.slice()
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
var EMAWave = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  EMAWave,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
