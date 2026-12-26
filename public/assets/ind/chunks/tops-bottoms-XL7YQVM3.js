import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tops-bottoms.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 3,
  bull: -0.51,
  bear: 0.43
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 3, min: 1 },
  { id: "bull", type: "float", title: "Bullish", defval: -0.51, step: 0.01 },
  { id: "bear", type: "float", title: "Bearish", defval: 0.43, step: 0.01 }
];
var plotConfig = [
  { id: "plot0", title: "Bullish", color: "#4CAF50", lineWidth: 1 },
  { id: "plot1", title: "Bearish", color: "#EF5350", lineWidth: 1 }
];
var metadata = {
  title: "Tops/Bottoms",
  shortTitle: "TB",
  overlay: true
};
function study(inputs) {
  const { length, bull, bear } = { ...defaultInputs, ...inputs };
  const sqrtLen = Math.sqrt(length);
  return {
    init() {
      const valC = new WindowSma(length);
      const atr = taStep.atr(length);
      const vol = new WindowSma(length);
      const s = {
        valC,
        atr,
        vol,
        bullLine: [],
        bearLine: [],
        markers: [],
        steps: [valC, atr, vol],
        vars: { prevBull1: false, prevBear1: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.bullLine, s.bearLine];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vc = s.valC.step((b.high + b.low) / 2);
      const v = s.vol.step(s.atr.step(b.high, b.low, b.close));
      s.bullLine[i] = { time: b.time, value: bull };
      s.bearLine[i] = { time: b.time, value: bear };
      if (v == null || isNaN(v) || v === 0)
        return;
      if (vc == null || isNaN(vc))
        return;
      const cvi = (b.close - vc) / (v * sqrtLen);
      const bull1 = cvi <= bull;
      const bear1 = cvi >= bear;
      if (s.vars.prevBull1 && !bull1) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: "#00E676", text: "*" });
      }
      if (s.vars.prevBear1 && !bear1) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: "#EF5350", text: "*" });
      }
      s.vars.prevBull1 = bull1;
      s.vars.prevBear1 = bear1;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.bullLine.slice(), "plot1": s.bearLine.slice() },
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
var TopsBottoms = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TopsBottoms,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
