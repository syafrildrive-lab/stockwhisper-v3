import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-support-resistance.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  left: 50,
  right: 25,
  quickRight: 5
};
var inputConfig = [
  { id: "left", type: "int", title: "Left Bars", defval: 50, min: 1 },
  { id: "right", type: "int", title: "Right Bars", defval: 25, min: 1 },
  { id: "quickRight", type: "int", title: "Quick Right", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "level1", title: "Quick Res", color: "#26A69A", lineWidth: 1 },
  { id: "level2", title: "Quick Sup", color: "#26A69A", lineWidth: 1 },
  { id: "level3", title: "Res 1", color: "#26A69A", lineWidth: 1 },
  { id: "level4", title: "Sup 1", color: "#26A69A", lineWidth: 1 },
  { id: "level5", title: "Res 2", color: "#26A69A", lineWidth: 1 },
  { id: "level6", title: "Sup 2", color: "#26A69A", lineWidth: 1 },
  { id: "level7", title: "Res 3", color: "#26A69A", lineWidth: 1 },
  { id: "level8", title: "Sup 3", color: "#26A69A", lineWidth: 1 }
];
var metadata = {
  title: "Automatic Support & Resistance",
  shortTitle: "Auto S/R",
  overlay: true
};
var GREEN = "#26A69A";
var RED = "#EF5350";
function study(inputs) {
  const { left, right, quickRight } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ph = new PivotStep(left, right, true);
      const pl = new PivotStep(left, right, false);
      const qph = new PivotStep(left, quickRight, true);
      const qpl = new PivotStep(left, quickRight, false);
      const levels = [0, 0, 0, 0, 1, 1, 2, 2].map((occ) => taStep.valuewhen(occ));
      const s = {
        ph,
        pl,
        qph,
        qpl,
        levels,
        plotData: levels.map(() => []),
        steps: [ph, pl, qph, qpl, ...levels],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plotData;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const pivotHighCond = !isNaN(s.ph.step(i, close));
      const pivotLowCond = !isNaN(s.pl.step(i, close));
      const quickPivotHighCond = !isNaN(s.qph.step(i, close));
      const quickPivotLowCond = !isNaN(s.qpl.step(i, close));
      const closeQuick = i >= quickRight ? bars[i - quickRight].close : NaN;
      const closeRight = i >= right ? bars[i - right].close : NaN;
      const conds = [
        quickPivotHighCond,
        quickPivotLowCond,
        pivotHighCond,
        pivotLowCond,
        pivotHighCond,
        pivotLowCond,
        pivotHighCond,
        pivotLowCond
      ];
      for (let k = 0; k < 8; k++) {
        const v = s.levels[k].step(conds[k], k < 2 ? closeQuick : closeRight);
        s.plotData[k][i] = {
          time: b.time,
          value: isNaN(v) ? NaN : v,
          color: !isNaN(v) ? close >= v ? GREEN : RED : void 0
        };
      }
    },
    result(s) {
      const p = s.plotData;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          level1: p[0].slice(),
          level2: p[1].slice(),
          level3: p[2].slice(),
          level4: p[3].slice(),
          level5: p[4].slice(),
          level6: p[5].slice(),
          level7: p[6].slice(),
          level8: p[7].slice()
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
var AutoSupportResistance = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AutoSupportResistance,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
