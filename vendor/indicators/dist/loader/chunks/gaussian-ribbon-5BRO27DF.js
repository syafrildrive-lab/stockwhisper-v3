import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  AlmaStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gaussian-ribbon.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  windowsize: 49,
  offset: 0.55,
  sigma: 7,
  lag: 21
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "windowsize", type: "int", title: "Length", defval: 49 },
  { id: "offset", type: "float", title: "Offset", defval: 0.55, step: 0.01 },
  { id: "sigma", type: "float", title: "Sigma", defval: 7, step: 0.5 },
  { id: "lag", type: "int", title: "lag", defval: 21 }
];
var UP = "#1cbe21";
var DOWN = "#e02020";
var plotConfig = [
  { id: "plot0", title: "Average Line", color: UP, lineWidth: 1 },
  { id: "plot1", title: "Offset Line", color: UP, lineWidth: 1 }
];
var metadata = {
  title: "Gaussian Ribbon",
  shortTitle: "Gauss-R",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const alma1 = new AlmaStep(cfg.windowsize, 0.85, 6);
      const alma2 = new AlmaStep(cfg.windowsize, cfg.offset, cfg.sigma);
      const s = { alma1, alma2, almaValue: [], almaValue2: [], col: [], steps: [alma1, alma2], vars: {}, lists: [], series: [] };
      s.series = [s.almaValue, s.almaValue2, s.col];
      return s;
    },
    bar(s, i, bars) {
      const v = value(bars[i]);
      const a = s.alma1.step(v) ?? NaN;
      const a2 = s.alma2.step(v) ?? NaN;
      s.almaValue[i] = a;
      s.almaValue2[i] = a2;
      s.col[i] = gt(a, a2) ? UP : DOWN;
    },
    result(s, bars) {
      const { almaValue, almaValue2, col } = s;
      const interval = barInterval(bars);
      const idx = bars.map((_b, i) => i).filter((i) => i + cfg.lag >= 0);
      const shifted = (vals) => idx.map((i) => ({
        time: barTime(bars, i + cfg.lag, interval),
        value: vals[i],
        color: col[i]
      }));
      const fillColors = idx.map((i) => String(color.new(col[i], 80)));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: shifted(almaValue),
          plot1: shifted(almaValue2)
        },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Fill" }, colors: fillColors }]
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
var GaussianRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GaussianRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
