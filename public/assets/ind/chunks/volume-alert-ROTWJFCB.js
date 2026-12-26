import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-alert.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  volumeType: "Aggression",
  comparisonMode: "Multiplier",
  factor: 3
};
var inputConfig = [
  { id: "volumeType", type: "string", title: "Volume Type", defval: "Aggression", options: ["Standard", "Aggression"] },
  { id: "comparisonMode", type: "string", title: "Comparison Mode", defval: "Multiplier", options: ["Multiplier", "Percentage"] },
  { id: "factor", type: "float", title: "Factor (x times or %)", defval: 3, min: 0.1, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Volume Alert",
  shortTitle: "Volume Alert",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const { volumeType, comparisonMode, factor } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { selectedVolume: [], markers: [], flags: [], times: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.times];
      s.series = [s.selectedVolume, s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const standardVolume = volume;
      const body = Math.abs(b.close - b.open);
      let candleRange = b.high - b.low;
      candleRange = eq(candleRange, 0) ? 1e-4 : candleRange;
      const ratio = body / candleRange;
      const direction = gt(b.close, b.open) ? 1 : lt(b.close, b.open) ? -1 : 0;
      const aggressionVolume = direction * volume * ratio;
      const currentVolume = volumeType === "Standard" ? standardVolume : Math.abs(aggressionVolume);
      s.selectedVolume[i] = currentVolume;
      const previousVolume = i > 0 ? s.selectedVolume[i - 1] : NaN;
      const isMultiplier = gt(previousVolume, 0) && ge(currentVolume, previousVolume * factor);
      const isPercentage = gt(previousVolume, 0) && ge((currentVolume / previousVolume - 1) * 100, factor);
      const triggerCondition = comparisonMode === "Multiplier" && isMultiplier || comparisonMode === "Percentage" && isPercentage;
      s.flags[i] = triggerCondition;
      if (triggerCondition) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelUp",
          color: color.orange,
          text: "VOL",
          textColor: color.blue
        });
        s.times.push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
  { id: "alert0", title: "Volume Spike Alert", message: "Volume has exceeded the configured factor!" }
];
var VolumeAlert = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  VolumeAlert,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
