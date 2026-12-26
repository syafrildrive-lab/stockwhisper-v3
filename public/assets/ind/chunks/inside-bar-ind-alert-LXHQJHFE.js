import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/inside-bar-ind-alert.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Inside Bar (Body-based) Ind/Alert",
  shortTitle: "Inside Bar (Body-based) Ind/Alert",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var bodyHigh = (bars, k) => k >= 0 ? Math.max(bars[k].open, bars[k].close) : NaN;
var bodyLow = (bars, k) => k >= 0 ? Math.min(bars[k].open, bars[k].close) : NaN;
function study() {
  return {
    init() {
      const s = { markers: [], barColors: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const curBodyHigh = bodyHigh(bars, i);
      const curBodyLow = bodyLow(bars, i);
      const prevBodyHigh = bodyHigh(bars, i - 1);
      const prevBodyLow = bodyLow(bars, i - 1);
      const isInsideBody = lt(curBodyHigh, prevBodyHigh) && gt(curBodyLow, prevBodyLow);
      const bodyStatus = ge(bars[i].close, bars[i].open) ? 1 : -1;
      const insideSignal = isInsideBody ? bodyStatus : 0;
      if (insideSignal === 1)
        s.barColors.push({ time: t, color: color.green });
      if (insideSignal === -1)
        s.barColors.push({ time: t, color: color.red });
      if (insideSignal === 1)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleUp", color: color.green });
      if (insideSignal === -1)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleDown", color: color.red });
      const motherBodyHigh = bodyHigh(bars, i - 2);
      const motherBodyLow = bodyLow(bars, i - 2);
      const curInMother = lt(curBodyHigh, motherBodyHigh) && gt(curBodyLow, motherBodyLow);
      const prevInMother = lt(prevBodyHigh, motherBodyHigh) && gt(prevBodyLow, motherBodyLow);
      const doubleInside = curInMother && prevInMother;
      if (doubleInside) {
        s.markers.push({ time: t, position: "aboveBar", shape: "circle", color: color.orange, size: "tiny" });
      }
      const inside = insideSignal !== 0;
      s.flags[0][i] = inside;
      s.flags[1][i] = doubleInside;
      if (inside)
        s.times[0].push(t);
      if (doubleInside)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(isInsideBarMade) / alertcondition(doubleInside)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Inside Bar (Body)", message: "Inside Bar (body) came up!" },
  { id: "alert1", title: "Next Candle Also Inside Bar (Body)", message: "Two-in-a-row: current and previous bar inside mother body" }
];
var InsideBarIndAlert = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  InsideBarIndAlert,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
