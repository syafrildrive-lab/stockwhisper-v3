import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/weighted-percentile-nearest-rank.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 256,
  percent: 50,
  timeWeighting: true,
  inferredVolume: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 256 },
  { id: "percent", type: "int", title: "%", defval: 50 },
  { id: "timeWeighting", type: "bool", title: "Time", defval: true, inline: "1", group: "Weighting by:" },
  { id: "inferredVolume", type: "bool", title: "Inferred volume", defval: true, inline: "1", group: "Weighting by:" }
];
var plotConfig = [
  { id: "plot0", title: "WPNR", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Weighted percentile nearest rank",
  shortTitle: "WPNR",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const p = cfg.percent;
  const value = barSource(cfg.src);
  const data = new Array(Math.max(len, 0));
  const weights = new Array(Math.max(len, 0));
  const idx = new Array(Math.max(len, 0));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      if (len < 2)
        throw new Error(`Index ${Math.max(len, 0)} is out of bounds. Array size is ${Math.max(len, 0)}.`);
      const s = { src: [], plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.src, s.plot0];
      return s;
    },
    bar(s, bar, bars) {
      s.src[bar] = value(bars[bar]);
      for (let i = 0; i < len; i++) {
        const j = bar - i;
        const body = j >= 0 ? Math.abs(bars[j].close - bars[j].open) : NaN;
        weights[i] = (cfg.timeWeighting ? len - i : 1) * (cfg.inferredVolume ? body : 1);
        data[i] = j >= 0 ? s.src[j] : NaN;
        idx[i] = i;
      }
      idx.sort((a, b) => {
        const x = data[a];
        const y = data[b];
        if (isNaN(x))
          return isNaN(y) ? 0 : 1;
        if (isNaN(y))
          return -1;
        return x - y;
      });
      let sum = 0;
      for (let i = 0; i < len; i++) {
        const w = weights[idx[i]];
        if (!isNaN(w))
          sum += w;
      }
      const thres = sum / 100 * p;
      let out = 0;
      let cum = 0;
      for (let i = 0; i < len; i++) {
        cum = i === 0 ? weights[idx[0]] : cum + weights[idx[i]];
        if (ge(cum, thres)) {
          out = data[idx[i]];
          break;
        }
      }
      s.plot0[bar] = { time: bars[bar].time, value: out };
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
var WeightedPercentileNearestRank = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WeightedPercentileNearestRank,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
