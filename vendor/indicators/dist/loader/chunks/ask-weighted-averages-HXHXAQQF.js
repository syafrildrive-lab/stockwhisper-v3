import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ask-weighted-averages.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lengthConditional: 20,
  lineWeightConditional: 2,
  dollarVolumeThreshold: 1,
  lengthContinuous: 20,
  lineWeightContinuous: 2
};
var inputConfig = [
  { id: "lengthConditional", type: "int", title: "Conditional Length", defval: 20 },
  { id: "lineWeightConditional", type: "int", title: "Conditional Line Weight", defval: 2 },
  { id: "dollarVolumeThreshold", type: "float", title: "Dollar Volume Threshold", defval: 1 },
  { id: "lengthContinuous", type: "int", title: "Continuous Length", defval: 20 },
  { id: "lineWeightContinuous", type: "int", title: "Continuous Line Weight", defval: 2 }
];
var CYAN = String(color.new(color.rgb(0, 255, 255), 0));
var GREEN = String(color.new(color.rgb(0, 255, 0), 0));
var plotConfig = [
  { id: "plot0", title: "Conditional Weighted Avg", color: CYAN, lineWidth: 2 },
  { id: "plot1", title: "Continuous Weighted Avg", color: GREEN, lineWidth: 2 }
];
var metadata = {
  title: "Ask-Weighted Averages (No Labels)",
  shortTitle: "Ask-Weighted Averages (No Labels)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fSum = (c, length, i) => i - length >= 0 ? c[i] - c[i - length] : NaN;
  const avg = (s, length, i, hl2) => {
    const sAsk = fSum(s.cumAsk, length, i);
    return ne(sAsk, 0) ? fSum(s.cumAskHl2, length, i) / sAsk : hl2;
  };
  const point0 = (s, i, b) => {
    const hl2 = (b.high + b.low) / 2;
    const dollarVolume = Math.round(hl2 * (b.volume ?? NaN) / 1e4);
    const condition = gt(dollarVolume, cfg.dollarVolumeThreshold);
    const v = condition ? avg(s, cfg.lengthConditional, i, hl2) : NaN;
    return { time: b.time, value: Number.isFinite(v) ? v : NaN, color: CYAN };
  };
  const point1 = (s, i, b) => {
    const v = avg(s, cfg.lengthContinuous, i, (b.high + b.low) / 2);
    return { time: b.time, value: Number.isFinite(v) ? v : NaN, color: GREEN };
  };
  return {
    init() {
      const s = {
        cumAsk: [],
        cumAskHl2: [],
        plot0: [],
        plot1: [],
        steps: [],
        vars: { sumAsk: 0, sumAskHl2: 0 },
        lists: [],
        series: []
      };
      s.series = [s.cumAsk, s.cumAskHl2, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hl2 = (b.high + b.low) / 2;
      const vol = b.volume ?? NaN;
      const pc = i > 0 ? b.close - bars[i - 1].close : NaN;
      const askVol = gt(pc, 0) ? vol : gt(0, pc) ? 0 : vol / 2;
      const askVolHl2 = askVol * hl2;
      const v = s.vars;
      if (!isNaN(askVol))
        v.sumAsk += askVol;
      if (!isNaN(askVolHl2))
        v.sumAskHl2 += askVolHl2;
      s.cumAsk[i] = v.sumAsk;
      s.cumAskHl2[i] = v.sumAskHl2;
      s.plot0[i] = point0(s, i, b);
      s.plot1[i] = point1(s, i, b);
    },
    result(s, bars) {
      const plot0 = s.plot0.slice();
      const plot1 = s.plot1.slice();
      if (cfg.lengthConditional < 0)
        for (let i = 0; i < bars.length; i++)
          plot0[i] = point0(s, i, bars[i]);
      if (cfg.lengthContinuous < 0)
        for (let i = 0; i < bars.length; i++)
          plot1[i] = point1(s, i, bars[i]);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1 }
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
var AskWeightedAverages = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AskWeightedAverages,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
