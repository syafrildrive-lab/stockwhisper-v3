import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/12-26-ema-inflection-zones-by-korax.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "EMA 12", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "EMA 26", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "12/26 EMA Inflection Zones",
  shortTitle: "12/26 EMA Inflection Zones",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var bullBg = String(color.new(color.green, 85));
var bearBg = String(color.new(color.red, 85));
function study() {
  return {
    init() {
      const s = {
        ema12: taStep.ema(12),
        ema26: taStep.ema(26),
        plot0: [],
        plot1: [],
        bgColors: [],
        markers: [],
        // ta.crossover / ta.crossunder compare exactly, with the last bar where both values were not na
        steps: [],
        vars: { prevA: NaN, prevB: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.ema12, s.ema26];
      s.lists = [s.bgColors, s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const a = s.ema12.step(bars[i].close);
      const b = s.ema26.step(bars[i].close);
      const valid = !isNaN(a) && !isNaN(b);
      const bullCross = valid && !isNaN(v.prevA) && a > b && v.prevA <= v.prevB;
      const bearCross = valid && !isNaN(v.prevA) && a < b && v.prevA >= v.prevB;
      if (valid) {
        v.prevA = a;
        v.prevB = b;
      }
      if (gt(a, b))
        s.bgColors.push({ time, color: bullBg });
      else if (gt(b, a))
        s.bgColors.push({ time, color: bearBg });
      if (bullCross) {
        s.markers.push({ time, position: "belowBar", shape: "circle", color: color.green, size: "small" });
      }
      if (bearCross) {
        s.markers.push({ time, position: "aboveBar", shape: "circle", color: color.red, size: "small" });
      }
      s.plot0[i] = { time, value: a };
      s.plot1[i] = { time, value: b };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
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
var EmaInflectionZonesKorax = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EmaInflectionZonesKorax,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
