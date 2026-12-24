import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/unicorn-setup-detector.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Unicorn Setup Detector",
  shortTitle: "Unicorn Setup Detector",
  overlay: true
};
function study() {
  return {
    init() {
      const hh3 = new WindowExtreme(false, 3);
      const ll3 = new WindowExtreme(true, 3);
      const hh2 = new WindowExtreme(false, 2);
      const ll2 = new WindowExtreme(true, 2);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        hh3,
        ll3,
        hh2,
        ll2,
        over,
        under,
        markers: [],
        steps: [hh3, ll3, hh2, ll2, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const highestHigh = s.hh3.step(b.high);
      const lowestLow = s.ll3.step(b.low);
      const low2 = s.ll2.step(b.low);
      const range2 = s.hh2.step(b.high) - low2;
      const unicornZoneBullish = lowestLow + range2 / 2;
      const unicornZoneBearish = highestHigh - range2 / 2;
      const bullishRetest = s.over.step(b.close, unicornZoneBullish);
      const bearishRetest = s.under.step(b.close, unicornZoneBearish);
      if (i < 1)
        return;
      const t = bars[i - 1].time;
      if (bullishRetest) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.blue, size: "tiny" });
      }
      if (bearishRetest) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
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
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var UnicornSetupDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  UnicornSetupDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
