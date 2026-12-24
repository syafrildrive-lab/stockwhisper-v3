import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sr-levels-breaks.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  toggleBreaks: true,
  leftBars: 15,
  rightBars: 15,
  volumeThresh: 20
};
var inputConfig = [
  { id: "toggleBreaks", type: "bool", title: "Show Breaks", defval: true },
  { id: "leftBars", type: "int", title: "Left Bars ", defval: 15 },
  { id: "rightBars", type: "int", title: "Right Bars", defval: 15 },
  { id: "volumeThresh", type: "int", title: "Volume Threshold", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "Resistance", color: "#FF0000", lineWidth: 3 },
  { id: "plot1", title: "Support", color: "#233dee", lineWidth: 3 }
];
var metadata = {
  title: "Support and Resistance Levels with Breaks",
  shortTitle: "S/R Breaks",
  overlay: true
};
var RED = "#FF5252";
var GREEN = "#4CAF50";
function study(inputs) {
  const { toggleBreaks, leftBars, rightBars, volumeThresh } = { ...defaultInputs, ...inputs };
  const shift = rightBars + 1;
  return {
    init() {
      const ema5 = taStep.ema(5);
      const ema10 = taStep.ema(10);
      const phStep = new PivotStep(leftBars, rightBars, true);
      const plStep = new PivotStep(leftBars, rightBars, false);
      const s = {
        ema5,
        ema10,
        phStep,
        plStep,
        phArr: [],
        plArr: [],
        highUse: [],
        lowUse: [],
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema5, ema10, phStep, plStep],
        vars: { lastHigh: NaN, lastLow: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.phArr, s.plArr, s.highUse, s.lowUse, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const e5 = s.ema5.step(volume) ?? NaN;
      const e10 = s.ema10.step(volume) ?? NaN;
      const osc = 100 * (e5 - e10) / e10;
      s.phArr[i] = s.phStep.step(i, b.high);
      s.plArr[i] = s.plStep.step(i, b.low);
      const ph = i > 0 ? s.phArr[i - 1] : NaN;
      const pl = i > 0 ? s.plArr[i - 1] : NaN;
      if (ph != null && !isNaN(ph))
        v.lastHigh = ph;
      if (pl != null && !isNaN(pl))
        v.lastLow = pl;
      s.highUse[i] = v.lastHigh;
      s.lowUse[i] = v.lastLow;
      let supportBroken = false;
      let resistanceBroken = false;
      if (i >= 1) {
        const { open, high, low, close } = b;
        const prevClose = bars[i - 1].close;
        const crossOver = close > s.highUse[i] && prevClose <= s.highUse[i - 1];
        const crossUnder = close < s.lowUse[i] && prevClose >= s.lowUse[i - 1];
        const volPass = osc > volumeThresh;
        supportBroken = crossUnder && volPass;
        resistanceBroken = crossOver && volPass;
        if (toggleBreaks) {
          if (crossUnder && !(open - close < high - open) && volPass) {
            s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: RED, text: "B", id: "shape0", textColor: "#FFFFFF", size: "tiny" });
          }
          if (crossOver && !(open - low > close - open) && volPass) {
            s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: GREEN, text: "B", id: "shape1", textColor: "#FFFFFF", size: "tiny" });
          }
          if (crossOver && open - low > close - open) {
            s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: GREEN, text: "Bull Wick", id: "shape2", textColor: "#FFFFFF", size: "tiny" });
          }
          if (crossUnder && open - close < high - open) {
            s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: RED, text: "Bear Wick", id: "shape3", textColor: "#FFFFFF", size: "tiny" });
          }
        }
      }
      const flags = [supportBroken, resistanceBroken];
      for (let k2 = 0; k2 < 2; k2++) {
        s.flags[k2][i] = flags[k2];
        if (flags[k2])
          s.times[k2].push(b.time);
      }
      s.plot0[i] = { time: b.time, value: NaN };
      s.plot1[i] = { time: b.time, value: NaN };
      const k = i - shift;
      if (k >= 0) {
        const time = bars[k].time;
        const level = (arr, col) => {
          const changed = i > 0 && arr[i] - arr[i - 1] !== 0 && !isNaN(arr[i] - arr[i - 1]);
          return { time, value: arr[i], color: changed ? "transparent" : col };
        };
        s.plot0[k] = level(s.highUse, "#FF0000");
        s.plot1[k] = level(s.lowUse, "#233dee");
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Support Broken", message: "Support Broken" },
  { id: "alert1", title: "Resistance Broken", message: "Resistance Broken" }
];
var SRLevelsBreaks = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SRLevelsBreaks,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
