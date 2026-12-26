import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-median-price.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  priceSource: "hlc3"
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback Period", defval: 20, min: 1 },
  { id: "priceSource", type: "source", title: "Price Source", defval: "hlc3" }
];
var plotConfig = [
  { id: "plot0", title: "VWMP", color: String(color.new(color.orange, 0)), lineWidth: 2 }
];
var metadata = {
  title: "Volume Weighted Median Price (VWMP)",
  shortTitle: "VWMP",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const value = barSource(cfg.priceSource);
  const lineColor = String(color.new(color.orange, 0));
  return {
    // a length below 1 reads the next bar (x[-1])
    fullRunReason: () => !isBarSource(cfg.priceSource) ? "source of another study" : len - 1 < 0 ? "a length below 1 reads the next bar" : null,
    init() {
      const s = { plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, b, bars) {
      const bar = bars[b];
      const pairs = [];
      let totalVolume = 0;
      const step = len - 1 >= 0 ? 1 : -1;
      for (let i = 0; step > 0 ? i <= len - 1 : i >= len - 1; i += step) {
        const price = b - i >= 0 && b - i < bars.length ? value(bars[b - i]) : NaN;
        const volume = b - i >= 0 && b - i < bars.length ? bars[b - i].volume ?? NaN : NaN;
        if (!isNaN(price) && !isNaN(volume) && gt(volume, 0)) {
          pairs.push({ price, volume });
          totalVolume += volume;
        }
      }
      const size = pairs.length;
      if (size > 1) {
        for (let i = 0; i <= size - 2; i++) {
          for (let j = 0; j <= size - i - 2; j++) {
            if (gt(pairs[j].price, pairs[j + 1].price)) {
              const tmp = pairs[j];
              pairs[j] = pairs[j + 1];
              pairs[j + 1] = tmp;
            }
          }
        }
      }
      if (size === 0) {
        throw new Error(`Error on bar ${b}: In 'array.get()' function. Index 0 is out of bounds, array size is 0.`);
      }
      const target = totalVolume * 0.5;
      let cumulativeVolume = 0;
      let vwmp = NaN;
      for (let idx = 0; idx <= size - 1; idx++) {
        cumulativeVolume += pairs[idx].volume;
        if (ge(cumulativeVolume, target)) {
          vwmp = pairs[idx].price;
          break;
        }
      }
      s.plot0[b] = { time: bar.time, value: vwmp, color: lineColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var VolumeWeightedMedianPrice = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeWeightedMedianPrice,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
