import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/lunar-phase.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Lunar Phase", color: color.yellow, lineWidth: 2 }
];
var metadata = {
  title: "Lunar Phase (LUNAR)",
  shortTitle: "LUNAR",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function lunar(timeMs) {
  const jd = timeMs / 864e5 + 24405875e-1;
  const T = (jd - 2451545) / 36525;
  const Lp = (218.3164477 + 481267.88123421 * T - 15786e-7 * T * T + T * T * T / 538841 - T * T * T * T / 65194e3) % 360;
  const D = (297.8501921 + 445267.1114034 * T - 18819e-7 * T * T + T * T * T / 545868 - T * T * T * T / 113065e3) % 360;
  const M = (357.5291092 + 35999.0502909 * T - 1536e-7 * T * T + T * T * T / 2449e4) % 360;
  const Mp = (134.9633964 + 477198.8675055 * T + 87414e-7 * T * T + T * T * T / 69699 - T * T * T * T / 14712e3) % 360;
  const F = (93.272095 + 483202.0175233 * T - 36539e-7 * T * T - T * T * T / 3526e3 + T * T * T * T / 86331e4) % 360;
  const DRad = D * Math.PI / 180;
  const MRad = M * Math.PI / 180;
  const MpRad = Mp * Math.PI / 180;
  const FRad = F * Math.PI / 180;
  const dL = 6288.016 * Math.sin(MpRad) + 1274.242 * Math.sin(2 * DRad - MpRad) + 658.314 * Math.sin(2 * DRad) + 214.818 * Math.sin(2 * MpRad) + 186.986 * Math.sin(MRad) + 109.154 * Math.sin(2 * FRad);
  const LMoon = Lp + dL / 1e6;
  const LSun = (280.46646 + 36000.76983 * T + 3032e-7 * T * T) % 360;
  const phaseAngle = (LMoon - LSun) % 360 * Math.PI / 180;
  return (1 - Math.cos(phaseAngle)) / 2;
}
function mark(markers, time, price, text) {
  markers.push({
    time,
    position: "atPriceMiddle",
    price,
    shape: "circle",
    color: "transparent",
    text,
    textColor: color.white,
    size: "tiny"
  });
}
function study() {
  return {
    init() {
      const s = { phase: [], plot0: [], markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.phase, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const p = lunar(b.time * 1e3);
      s.phase[i] = p;
      s.plot0[i] = { time: b.time, value: p, color: color.yellow };
      if (i < 1)
        return;
      const phase = s.phase;
      const p1 = phase[i - 1];
      const d1 = p - p1;
      const d1Prev = i >= 2 ? p1 - phase[i - 2] : NaN;
      const newMoon = lt(p, 0.1) && lt(p1, 0.1) && gt(d1, 0) && lt(d1Prev, 0);
      const firstQuarter = lt(p1, 0.5) && ge(p, 0.5) && gt(d1, 0);
      const fullMoon = gt(p, 0.88) && gt(p1, 0.88) && le(d1, 0) && ge(d1Prev, 0);
      const lastQuarter = gt(p1, 0.5) && le(p, 0.5) && lt(d1, 0);
      const time = bars[i - 1].time;
      if (isNaN(p1))
        return;
      if (newMoon)
        mark(s.markers, time, p1, "\u{1F311}");
      if (firstQuarter)
        mark(s.markers, time, p1, "\u{1F313}");
      if (fullMoon)
        mark(s.markers, time, p1, "\u{1F315}");
      if (lastQuarter)
        mark(s.markers, time, p1, "\u{1F317}");
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
var LunarPhase = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LunarPhase,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
