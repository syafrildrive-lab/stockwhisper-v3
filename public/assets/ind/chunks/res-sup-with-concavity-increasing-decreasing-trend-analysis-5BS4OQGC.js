import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/res-sup-with-concavity-increasing-decreasing-trend-analysis.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "hlc3",
  rangeAccuracy: 5e-3
};
var inputConfig = [
  { id: "src", type: "source", title: "src", defval: "hlc3" },
  { id: "rangeAccuracy", type: "float", title: "Range Accuracy", defval: 5e-3 }
];
var RED = String(color.new(color.red, 0));
var GREEN = String(color.new(color.green, 0));
var plotConfig = [
  { id: "plot0", title: "Resistance", color: RED, lineWidth: 1 },
  { id: "plot1", title: "Support", color: GREEN, lineWidth: 1 },
  { id: "plot2", title: "First Derivative", color: color.yellow, lineWidth: 3 },
  { id: "plot3", title: "Second Derivative", color: color.orange, lineWidth: 3 }
];
var metadata = {
  title: "Res/Sup",
  shortTitle: "Res/Sup",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var YELLOW_BG = String(color.new(color.yellow, 90));
var BLACK_BG = String(color.new(color.black, 90));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const vari = cfg.rangeAccuracy;
  const margin = 1e-3;
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const hlc3 = (b) => (b.high + b.low + b.close) / 3;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        dSma: new WindowSma(50),
        d2Sma: new WindowSma(10),
        resHi: new WindowExtreme(false, 20),
        supLo: new WindowExtreme(true, 20),
        lin: taStep.linreg(10, 0),
        res: [],
        sup: [],
        d: [],
        delsrc: [],
        linReg: [],
        rangeEnd: [],
        p0: [],
        p1: [],
        p2: [],
        p3: [],
        fillColors: [],
        bgColors: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.dSma, s.d2Sma, s.resHi, s.supLo, s.lin];
      s.lists = [s.markers];
      s.series = [s.res, s.sup, s.d, s.delsrc, s.linReg, s.rangeEnd, s.p0, s.p1, s.p2, s.p3, s.fillColors, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = value(b);
      const h3 = hlc3(b);
      const d = s.dSma.step(b.high);
      s.d[i] = d;
      const d2 = s.d2Sma.step(h3);
      let r = s.resHi.step(b.high);
      for (let k = 1; k <= 19; k++) {
        const rk = at(s.res, i - k);
        const upper = k === 19 ? rk + at(s.sup, i - k) * margin : rk + rk * margin;
        if (ge(r, rk - rk * margin) && le(r, upper))
          r = rk;
      }
      s.res[i] = r;
      let sp = s.supLo.step(b.low);
      for (let k = 1; k <= 19; k++) {
        const sk = at(s.sup, i - k);
        if (ge(sp, sk - sk * margin) && le(sp, sk + sk * margin))
          sp = sk;
      }
      s.sup[i] = sp;
      if (ge(b.high, at(s.res, i - 1)) && !isNaN(b.close)) {
        s.markers.push({ time, position: "aboveBar", shape: "xcross", color: RED });
      }
      if (le(b.low, at(s.sup, i - 1)) && !isNaN(b.close)) {
        s.markers.push({ time, position: "belowBar", shape: "xcross", color: GREEN });
      }
      const delsrc = src - at(s.d, i - 50);
      s.delsrc[i] = delsrc;
      const del2src = delsrc - at(s.delsrc, i - 20);
      s.fillColors[i] = gt(delsrc, 0) && gt(del2src, 0) ? "#43D973" : gt(delsrc, 0) || gt(del2src, 0) ? color.white : color.red;
      const l = s.lin.step(src);
      s.linReg[i] = l;
      const l10 = at(s.linReg, i - 10);
      s.rangeEnd[i] = ge(l, l10 - l10 * vari) && le(l, l10 + l10 * vari) ? i - 20 >= 0 ? hlc3(bars[i - 20]) : NaN : NaN;
      let inRange = true;
      for (let j = 0; j <= 5 && inRange; j++)
        inRange = eq(at(s.rangeEnd, i - j), i - 20 - j >= 0 ? hlc3(bars[i - 20 - j]) : NaN);
      s.bgColors[i] = { time, color: inRange ? YELLOW_BG : BLACK_BG };
      s.p0[i] = { time, value: r, color: RED };
      s.p1[i] = { time, value: sp, color: GREEN };
      s.p2[i] = { time, value: d + b.close * 0.1, color: gt(delsrc, 0) ? color.yellow : "#D10101" };
      s.p3[i] = { time, value: d2 + b.close * 0.12, color: gt(del2src, 0.015899) ? color.orange : color.black };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.p0.slice(), plot1: s.p1.slice(), plot2: s.p2.slice(), plot3: s.p3.slice() },
        fills: [{ plot1: "plot2", plot2: "plot3", colors: s.fillColors.slice() }],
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
var ResSupWithConcavity = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ResSupWithConcavity,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
