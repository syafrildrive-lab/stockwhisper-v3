import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/primitive-delta-divergence.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  n: 20
};
var inputConfig = [
  { id: "n", type: "int", title: "Lookback Period", defval: 20, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "Primitive Delta Divergence",
  shortTitle: "DeltaDiv",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => !isNaN(a) && !isNaN(b) && a - b > EPS;
var lt = (a, b) => !isNaN(a) && !isNaN(b) && b - a > EPS;
function study(inputs) {
  const { n } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const metaOpen = i - (n - 1) >= 0 ? bars[i - (n - 1)].open : NaN;
      const metaClose = b.close;
      const priceUp = gt(metaClose, metaOpen);
      const priceDown = lt(metaClose, metaOpen);
      let upVolume = 0;
      let downVolume = 0;
      let neutralVolume = 0;
      for (let k = 0; k <= n - 1; k++) {
        const c = i - k >= 0 ? bars[i - k] : void 0;
        const candleOpen = c ? c.open : NaN;
        const candleClose = c ? c.close : NaN;
        const candleVolume = c ? c.volume ?? NaN : NaN;
        if (gt(candleClose, candleOpen))
          upVolume = upVolume + candleVolume;
        else if (lt(candleClose, candleOpen))
          downVolume = downVolume + candleVolume;
        else
          neutralVolume = neutralVolume + candleVolume;
      }
      const directionalVolume = upVolume + downVolume;
      const rawVolumeBias = gt(directionalVolume, 0) ? (upVolume - downVolume) / directionalVolume : 0;
      const volumeUp = gt(rawVolumeBias, 0);
      const volumeDown = lt(rawVolumeBias, 0);
      const bearishDivergence = priceUp && volumeDown;
      const bullishDivergence = priceDown && volumeUp;
      const t = b.time;
      if (bullishDivergence) {
        s.markers.push({ time: t, position: "belowBar", shape: "circle", color: "transparent", text: "\u25CF", textColor: color.lime, size: "tiny" });
      }
      if (bearishDivergence) {
        s.markers.push({ time: t, position: "aboveBar", shape: "circle", color: "transparent", text: "\u25CF", textColor: color.red, size: "tiny" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice()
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
var PrimitiveDeltaDivergence = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PrimitiveDeltaDivergence,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
