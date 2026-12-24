import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/williams-combo.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  lipsLength: 5,
  teethLength: 8,
  jawLength: 13,
  lipsOffset: 3,
  teethOffset: 5,
  jawOffset: 8,
  n: 2,
  showRS: true,
  lengthRS: 13
};
var inputConfig = [
  { id: "lipsLength", type: "int", title: "\u{1F432} Lips Length", defval: 5 },
  { id: "teethLength", type: "int", title: "\u{1F432} Teeth Length", defval: 8 },
  { id: "jawLength", type: "int", title: "\u{1F432} Jaw Length", defval: 13 },
  { id: "lipsOffset", type: "int", title: "\u{1F432} Lips Offset", defval: 3 },
  { id: "teethOffset", type: "int", title: "\u{1F432} Teeth Offset", defval: 5 },
  { id: "jawOffset", type: "int", title: "\u{1F432} Jaw Offset", defval: 8 },
  { id: "n", type: "int", title: "\u{1F4CC} Period", defval: 2, min: 2 },
  { id: "showRS", type: "bool", title: "\u2912\u2913 Show Res-Sup", defval: true },
  { id: "lengthRS", type: "int", title: "\u2912\u2913 Res-Sup Length", defval: 13 }
];
var LIPS_COL = "#00800040";
var TEETH_COL = "#FF000040";
var JAW_COL = "#0000FF40";
var OLIVE = "#808000bf";
var MAROON = "#800000bf";
var plotConfig = [
  { id: "plot0", title: "\u{1F432} Jaw", color: JAW_COL, lineWidth: 1 },
  { id: "plot1", title: "\u{1F432} Teeth", color: TEETH_COL, lineWidth: 1 },
  { id: "plot2", title: "\u{1F432} Lips", color: LIPS_COL, lineWidth: 1 },
  { id: "plot3", title: "\u2912 Resistance", color: OLIVE, lineWidth: 1 },
  { id: "plot4", title: "\u2913 Support", color: MAROON, lineWidth: 1 }
];
var metadata = {
  title: "Williams Alligator + Fractals",
  shortTitle: "WilliamsCombo",
  overlay: true
};
function study(inputs) {
  const { lipsLength, teethLength, jawLength, lipsOffset, teethOffset, jawOffset, n: period, showRS, lengthRS } = { ...defaultInputs, ...inputs };
  const upFractalAt = (bars, i) => {
    const h = (k) => i - k >= 0 ? bars[i - k].high : NaN;
    const c = h(period);
    return h(period + 2) < c && h(period + 1) < c && h(period - 1) < c && h(period - 2) < c || h(period + 3) < c && h(period + 2) < c && h(period + 1) === c && h(period - 1) < c && h(period - 2) < c || h(period + 4) < c && h(period + 3) < c && h(period + 2) === c && h(period + 1) <= c && h(period - 1) < c && h(period - 2) < c || h(period + 5) < c && h(period + 4) < c && h(period + 3) === c && h(period + 2) === c && h(period + 1) <= c && h(period - 1) < c && h(period - 2) < c || h(period + 6) < c && h(period + 5) < c && h(period + 4) === c && h(period + 3) <= c && h(period + 2) === c && h(period + 1) <= c && h(period - 1) < c && h(period - 2) < c;
  };
  const dnFractalAt = (bars, i) => {
    const l = (k) => i - k >= 0 ? bars[i - k].low : NaN;
    const c = l(period);
    return l(period + 2) > c && l(period + 1) > c && l(period - 1) > c && l(period - 2) > c || l(period + 3) > c && l(period + 2) > c && l(period + 1) === c && l(period - 1) > c && l(period - 2) > c || l(period + 4) > c && l(period + 3) > c && l(period + 2) === c && l(period + 1) >= c && l(period - 1) > c && l(period - 2) > c || l(period + 5) > c && l(period + 4) > c && l(period + 3) === c && l(period + 2) === c && l(period + 1) >= c && l(period - 1) > c && l(period - 2) > c || l(period + 6) > c && l(period + 5) > c && l(period + 4) === c && l(period + 3) >= c && l(period + 2) === c && l(period + 1) >= c && l(period - 1) > c && l(period - 2) > c;
  };
  return {
    init() {
      const jaw = taStep.rma(jawLength);
      const teeth = taStep.rma(teethLength);
      const lips = taStep.rma(lipsLength);
      const hh = new WindowExtreme(false, lengthRS);
      const ll = new WindowExtreme(true, lengthRS);
      const s = {
        jaw,
        teeth,
        lips,
        hh,
        ll,
        jawRaw: [],
        teethRaw: [],
        lipsRaw: [],
        plot3: [],
        plot4: [],
        markers: [],
        steps: [jaw, teeth, lips, hh, ll],
        vars: { highRS: NaN, lowRS: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.jawRaw, s.teethRaw, s.lipsRaw, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const hl2 = (b.high + b.low) / 2;
      s.jawRaw[i] = s.jaw.step(hl2);
      s.teethRaw[i] = s.teeth.step(hl2);
      s.lipsRaw[i] = s.lips.step(hl2);
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      if (i >= 2 && upFractalAt(bars, i)) {
        s.markers.push({ time: bars[i - 2].time, position: "aboveBar", shape: "triangleUp", color: OLIVE });
      }
      if (i >= 2 && dnFractalAt(bars, i)) {
        s.markers.push({ time: bars[i - 2].time, position: "belowBar", shape: "triangleDown", color: MAROON });
      }
      const prevHighRS = v.highRS;
      const prevLowRS = v.lowRS;
      if (b.high >= hh)
        v.highRS = b.high;
      if (b.low <= ll)
        v.lowRS = b.low;
      const { highRS, lowRS } = v;
      const resOn = showRS && !isNaN(highRS) && highRS !== 0;
      const supOn = showRS && !isNaN(lowRS) && lowRS !== 0;
      const resChanged = !isNaN(prevHighRS) && highRS !== prevHighRS;
      const supChanged = !isNaN(prevLowRS) && lowRS !== prevLowRS;
      s.plot3[i] = resOn ? { time: b.time, value: highRS, color: resChanged ? "transparent" : OLIVE } : { time: b.time, value: NaN };
      s.plot4[i] = supOn ? { time: b.time, value: lowRS, color: supChanged ? "transparent" : MAROON } : { time: b.time, value: NaN };
    },
    result(s, bars) {
      const n = bars.length;
      const interval = barInterval(bars);
      const shifted = (arr, offset) => Array.from({ length: n + Math.max(0, offset) }, (_, i) => {
        const j = i - offset;
        const v = j >= 0 && j < n ? arr[j] : NaN;
        return { time: barTime(bars, i, interval), value: v ?? NaN };
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": shifted(s.jawRaw, jawOffset),
          "plot1": shifted(s.teethRaw, teethOffset),
          "plot2": shifted(s.lipsRaw, lipsOffset),
          "plot3": s.plot3.slice(),
          "plot4": s.plot4.slice()
        },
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
var WilliamsCombo = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WilliamsCombo,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
