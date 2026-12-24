import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/williams-alligator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  jawLength: 13,
  teethLength: 8,
  lipsLength: 5,
  jawOffset: 8,
  teethOffset: 5,
  lipsOffset: 3
};
var inputConfig = [
  { id: "jawLength", type: "int", title: "Jaw Length", defval: 13, min: 1 },
  { id: "teethLength", type: "int", title: "Teeth Length", defval: 8, min: 1 },
  { id: "lipsLength", type: "int", title: "Lips Length", defval: 5, min: 1 },
  { id: "jawOffset", type: "int", title: "Jaw Offset", defval: 8 },
  { id: "teethOffset", type: "int", title: "Teeth Offset", defval: 5 },
  { id: "lipsOffset", type: "int", title: "Lips Offset", defval: 3 }
];
var plotConfig = [
  { id: "plot0", title: "Jaw", color: "#2962FF", lineWidth: 1, offset: 8 },
  { id: "plot1", title: "Teeth", color: "#E91E63", lineWidth: 1, offset: 5 },
  { id: "plot2", title: "Lips", color: "#66BB6A", lineWidth: 1, offset: 3 }
];
var metadata = {
  title: "Williams Alligator",
  shortTitle: "Alligator",
  overlay: true
};
function study(inputs) {
  const { jawLength, jawOffset, teethLength, teethOffset, lipsLength, lipsOffset } = { ...defaultInputs, ...inputs };
  const offsets = [jawOffset, teethOffset, lipsOffset];
  return {
    init() {
      const rmas = [taStep.rma(jawLength), taStep.rma(teethLength), taStep.rma(lipsLength)];
      const s = { rmas, values: [[], [], []], lines: [[], [], []], steps: rmas, vars: {}, lists: [], series: [] };
      s.series = [...s.values, ...s.lines];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hl2 = (b.high + b.low) / 2;
      for (let k = 0; k < 3; k++) {
        const v = s.rmas[k].step(hl2);
        const values = s.values[k];
        const line = s.lines[k];
        values[i] = v;
        const offset = offsets[k];
        if (offset >= 0) {
          line[i] = { time: b.time, value: i >= offset ? values[i - offset] ?? NaN : NaN };
        } else {
          line[i] = { time: b.time, value: NaN };
          const j = i + offset;
          if (j >= 0)
            line[j] = { time: bars[j].time, value: v ?? NaN };
        }
      }
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.lines[0].slice(),
          "plot1": s.lines[1].slice(),
          "plot2": s.lines[2].slice()
        }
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
var WilliamsAlligator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WilliamsAlligator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
