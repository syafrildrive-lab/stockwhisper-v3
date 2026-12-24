import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/elliptic-curve-sar.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  a: 0,
  b: 1,
  xP: 2,
  yP: 3,
  initialAcc: 0.02,
  maxAcc: 0.2
};
var inputConfig = [
  { id: "a", type: "float", title: "Curve parameter a", defval: 0, step: 0.1 },
  { id: "b", type: "float", title: "Curve parameter b", defval: 1, step: 0.1 },
  { id: "xP", type: "float", title: "Base point x", defval: 2, step: 0.1 },
  { id: "yP", type: "float", title: "Base point y", defval: 3, step: 0.1 },
  { id: "initialAcc", type: "float", title: "Initial acceleration", defval: 0.02, min: 0, max: 0.1, step: 0.01 },
  { id: "maxAcc", type: "float", title: "Max acceleration", defval: 0.2, min: 0, max: 1, step: 0.01 }
];
var plotConfig = [
  { id: "plot0", title: "EC-SAR", color: color.blue, lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Extreme Point", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "Elliptic Curve SAR",
  shortTitle: "Elliptic Curve SAR",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { a, xP, yP, initialAcc, maxAcc } = cfg;
  const addPToQ = (v) => {
    const qx = v.qx;
    const qy = v.qy;
    let slope;
    let x3;
    if (eq(qx, xP) && eq(qy, yP)) {
      slope = (3 * qx * qx + a) / (2 * qy);
      x3 = slope * slope - 2 * qx;
    } else {
      slope = (yP - qy) / (xP - qx);
      x3 = slope * slope - qx - xP;
    }
    const y3 = slope * (qx - x3) - qy;
    v.qx = x3;
    v.qy = y3;
  };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const upBg = String(color.new(color.green, 90));
  const downBg = String(color.new(color.red, 90));
  return {
    init() {
      const s = {
        plot0: [],
        plot1: [],
        markers: [],
        bgColors: [],
        steps: [],
        vars: { trend: 1, EP: 0, SAR: 0, qx: xP, qy: yP },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low, close } = bars[i];
      let reversalUp = false;
      let reversalDown = false;
      if (i === 1) {
        if (gt(close, bars[0].close)) {
          v.trend = 1;
          v.EP = bars[0].high;
          v.SAR = bars[0].low;
        } else {
          v.trend = -1;
          v.EP = bars[0].low;
          v.SAR = bars[0].high;
        }
        v.qx = xP;
        v.qy = yP;
      }
      if (i > 1) {
        if (v.trend === 1) {
          if (gt(close, v.SAR)) {
            addPToQ(v);
            const acceleration = initialAcc + (maxAcc - initialAcc) * (Math.atan(v.qy) + Math.PI / 2) / Math.PI;
            v.SAR = v.SAR + acceleration * (v.EP - v.SAR);
            v.SAR = gt(v.SAR, low) ? low : v.SAR;
            v.EP = Math.max(v.EP, high);
          } else {
            reversalDown = true;
            v.trend = -1;
            v.SAR = v.EP;
            v.EP = low;
            v.qx = xP;
            v.qy = yP;
          }
        } else if (lt(close, v.SAR)) {
          addPToQ(v);
          const acceleration = initialAcc + (maxAcc - initialAcc) * (Math.atan(v.qy) + Math.PI / 2) / Math.PI;
          v.SAR = v.SAR + acceleration * (v.EP - v.SAR);
          v.SAR = lt(v.SAR, high) ? high : v.SAR;
          v.EP = Math.min(v.EP, low);
        } else {
          reversalUp = true;
          v.trend = 1;
          v.SAR = v.EP;
          v.EP = high;
          v.qx = xP;
          v.qy = yP;
        }
      }
      const t = bars[i].time;
      s.plot0[i] = { time: t, value: fin(v.SAR), color: v.trend === 1 ? color.blue : color.red };
      s.plot1[i] = { time: t, value: fin(v.EP) };
      if (reversalUp)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      if (reversalDown)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      s.bgColors.push({ time: t, color: v.trend === 1 ? upBg : downBg });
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
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var EllipticCurveSar = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EllipticCurveSar,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
