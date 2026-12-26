import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-cipher-a-free-version-1-1.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  ema1: 5,
  ema2: 11,
  ema3: 15,
  ema4: 18,
  ema5: 21,
  ema6: 24,
  ema7: 28,
  ema8: 34
};
var inputConfig = [
  { id: "ema1", type: "int", title: "ema1", defval: 5 },
  { id: "ema2", type: "int", title: "ema2", defval: 11 },
  { id: "ema3", type: "int", title: "ema3", defval: 15 },
  { id: "ema4", type: "int", title: "ema4", defval: 18 },
  { id: "ema5", type: "int", title: "ema5", defval: 21 },
  { id: "ema6", type: "int", title: "ema6", defval: 24 },
  { id: "ema7", type: "int", title: "ema7", defval: 28 },
  { id: "ema8", type: "int", title: "ema8", defval: 34 }
];
var C1 = String(color.new("#265aa6", 50));
var C2 = String(color.new("#1976d2", 50));
var C3 = String(color.new("#7fb3ff", 50));
var C4 = String(color.new("#bbdefb", 50));
var COLORS = [C1, C1, C2, C2, C3, C3, C4, C4];
var GREEN = "#008000";
var RED = "#FF0000";
var BLUE = "#0000FF";
var plotConfig = COLORS.map((c, k) => ({ id: `plot${k}`, title: `EMA ${k + 1}`, color: c, lineWidth: 2 }));
var metadata = {
  title: "Market Cipher A",
  shortTitle: "Market Cipher A",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lengths = [cfg.ema1, cfg.ema2, cfg.ema3, cfg.ema4, cfg.ema5, cfg.ema6, cfg.ema7, cfg.ema8];
  return {
    init() {
      const emas = lengths.map((len) => taStep.ema(len));
      const longEma = taStep.crossover();
      const redCross = taStep.crossunder();
      const blueTriangle = taStep.crossover();
      const s = {
        emas,
        longEma,
        redCross,
        blueTriangle,
        plots: lengths.map(() => []),
        markers: [],
        steps: [...emas, longEma, redCross, blueTriangle],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plots;
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let e0 = NaN;
      let e1 = NaN;
      let e2 = NaN;
      let e7 = NaN;
      for (let k = 0; k < 8; k++) {
        const v = s.emas[k].step(b.close) ?? NaN;
        s.plots[k][i] = { time: b.time, value: v };
        if (k === 0)
          e0 = v;
        else if (k === 1)
          e1 = v;
        else if (k === 2)
          e2 = v;
        else if (k === 7)
          e7 = v;
      }
      if (s.longEma.step(e1, e7))
        s.markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: GREEN, size: "tiny" });
      if (s.redCross.step(e0, e1))
        s.markers.push({ time: b.time, position: "aboveBar", shape: "xcross", color: RED, size: "tiny" });
      if (s.blueTriangle.step(e1, e2)) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: BLUE, size: "small" });
      }
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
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
var MarketCipherAFreeVersion11 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketCipherAFreeVersion11,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
