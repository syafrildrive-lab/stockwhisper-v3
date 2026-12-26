import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/whale-activity-impact-oscillator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  volumeSpikeMultiplier: 3,
  priceSpikeMultiplier: 2,
  lookbackPeriod: 50,
  minVolumeThreshold: 1e3,
  strongBuyThreshold: 1.5,
  strongSellThreshold: -1.5
};
var inputConfig = [
  { id: "volumeSpikeMultiplier", type: "float", title: "Volume Spike Multiplier (X)", defval: 3 },
  { id: "priceSpikeMultiplier", type: "float", title: "Price Spike Multiplier (Y)", defval: 2 },
  { id: "lookbackPeriod", type: "int", title: "Lookback Period (N)", defval: 50 },
  { id: "minVolumeThreshold", type: "float", title: "Minimum Volume Threshold", defval: 1e3 },
  { id: "strongBuyThreshold", type: "float", title: "Strong Buy Threshold", defval: 1.5 },
  { id: "strongSellThreshold", type: "float", title: "Strong Sell Threshold", defval: -1.5 }
];
var plotConfig = [
  { id: "plot0", title: "Whale Activity Oscillator", color: color.green, lineWidth: 2, style: "columns" }
];
var metadata = {
  title: "Whale Activity Impact Oscillator",
  shortTitle: "Whale Oscillator",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const avgVolume = new WindowSma(cfg.lookbackPeriod);
      const avgPriceChange = new WindowSma(cfg.lookbackPeriod);
      const s = {
        avgVolume,
        avgPriceChange,
        plot0: [],
        flags: [[], []],
        times: [[], []],
        steps: [avgVolume, avgPriceChange],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const pc = i > 0 ? (b.close - bars[i - 1].close) / bars[i - 1].close : NaN;
      const avgVolume = s.avgVolume.step(volume);
      const avgPriceChange = s.avgPriceChange.step(pc);
      const volumeSpike = gt(volume, cfg.volumeSpikeMultiplier * avgVolume);
      const priceSpike = gt(Math.abs(pc), cfg.priceSpikeMultiplier * avgPriceChange);
      const buySignal = volumeSpike && gt(pc, 0) && priceSpike;
      const sellSignal = volumeSpike && lt(pc, 0) && priceSpike;
      const value = buySignal ? Math.abs(pc) : sellSignal ? -Math.abs(pc) : 0;
      const c = buySignal ? color.green : sellSignal ? color.red : null;
      s.plot0[i] = c === null ? { time: b.time, value } : { time: b.time, value, color: c };
      [buySignal, sellSignal].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [{ value: 0, options: { title: "Center Line", color: color.gray, linewidth: 1, linestyle: "solid" } }],
        markers: [],
        // alertcondition(buySignal, "Whale Buying Detected") / alertcondition(sellSignal, "Whale Selling Detected")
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
  { id: "alert0", title: "Whale Buying Detected", message: "Whale buying detected!" },
  { id: "alert1", title: "Whale Selling Detected", message: "Whale selling detected!" }
];
var WhaleActivityImpactOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  WhaleActivityImpactOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
