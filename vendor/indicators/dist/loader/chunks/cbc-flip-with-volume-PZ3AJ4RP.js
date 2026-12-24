import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cbc-flip-with-volume.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  volLen: 50
};
var inputConfig = [
  { id: "volLen", type: "int", title: "Volume MA Lookback", defval: 50, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Bull in Control (% gain)", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Bear in Control (% gain)", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "CBC Flip with Volume [Pt]",
  shortTitle: "CBC Flip[Pt]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullNormal = String(color.rgb(120, 206, 176));
  const bearNormal = String(color.rgb(228, 102, 102));
  const bullStrong = String(color.rgb(0, 200, 100));
  const bearStrong = String(color.rgb(200, 50, 50));
  const bgBullStrong = String(color.new(color.green, 40));
  const bgBullNormal = String(color.new(color.green, 80));
  const bgBearStrong = String(color.new(color.red, 40));
  const bgBearNormal = String(color.new(color.red, 80));
  return {
    init() {
      const avgVol = new WindowSma(cfg.volLen);
      const s = {
        avgVol,
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        bgColors: [],
        steps: [avgVol],
        vars: { cbc: false, cbcOpen: 0 },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.bgColors];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const volHigh = gt(volume, s.avgVol.step(volume));
      const prevCbc = v.cbc;
      const prevLow = i > 0 ? bars[i - 1].low : NaN;
      const prevHigh = i > 0 ? bars[i - 1].high : NaN;
      const prevVol = i > 0 ? bars[i - 1].volume ?? NaN : NaN;
      if (v.cbc && lt(b.close, prevLow) && lt(b.close, b.open) && gt(volume, prevVol)) {
        v.cbc = false;
        v.cbcOpen = b.open;
      }
      if (!v.cbc && gt(b.close, prevHigh) && gt(b.close, b.open) && gt(volume, prevVol)) {
        v.cbc = true;
        v.cbcOpen = b.open;
      }
      const cbc = v.cbc;
      const cbcOpen = v.cbcOpen;
      const bullFlip = cbc && !prevCbc;
      const bearFlip = !cbc && prevCbc;
      s.flags[0][i] = bullFlip;
      s.flags[1][i] = bearFlip;
      if (bullFlip)
        s.times[0].push(t);
      if (bearFlip)
        s.times[1].push(t);
      if (bullFlip && !volHigh) {
        s.markers.push({ id: "shape0", time: t, position: "belowBar", shape: "triangleUp", color: bullNormal, size: "tiny" });
      }
      if (bearFlip && !volHigh) {
        s.markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "triangleDown", color: bearNormal, size: "tiny" });
      }
      if (bullFlip && volHigh) {
        s.markers.push({ id: "shape2", time: t, position: "belowBar", shape: "triangleUp", color: bullStrong, size: "small" });
      }
      if (bearFlip && volHigh) {
        s.markers.push({ id: "shape3", time: t, position: "aboveBar", shape: "triangleDown", color: bearStrong, size: "small" });
      }
      if (bullFlip)
        s.bgColors.push({ time: t, color: volHigh ? bgBullStrong : bgBullNormal });
      else if (bearFlip)
        s.bgColors.push({ time: t, color: volHigh ? bgBearStrong : bgBearNormal });
      const bull = cbc && gt(b.close, cbcOpen) ? (b.close - cbcOpen) / cbcOpen * 100 : 0;
      const bear = !cbc && lt(b.close, cbcOpen) ? (b.close - cbcOpen) / cbcOpen * -100 : 0;
      s.plot0[i] = { time: t, value: Number.isFinite(bull) ? bull : NaN };
      s.plot1[i] = { time: t, value: Number.isFinite(bear) ? bear : NaN };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(cbc and not prevCbc, 'Bull Flip') / alertcondition(not cbc and prevCbc, 'Bear Flip')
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
  { id: "alert0", title: "Bull Flip", message: "CBC Flip: Bulls in control" },
  { id: "alert1", title: "Bear Flip", message: "CBC Flip: Bears in control" }
];
var CbcFlipWithVolume = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CbcFlipWithVolume,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
