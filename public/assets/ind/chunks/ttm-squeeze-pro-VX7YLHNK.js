import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ttm-squeeze-pro.ts
import { taStep } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  bbLength: 20,
  bbMult: 2,
  kcLength: 20,
  kcMult1: 1,
  kcMult2: 1.5,
  kcMult3: 2,
  src: "close",
  detectSqzStart: true,
  detectSqzFire: true
};
var inputConfig = [
  { id: "bbLength", type: "int", title: "BB Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "BB MultFactor", defval: 2, min: 0.01, step: 0.5 },
  { id: "kcLength", type: "int", title: "KC Length", defval: 20, min: 1 },
  { id: "kcMult1", type: "float", title: "KC Mult 1 (Tight)", defval: 1, min: 0.01, step: 0.5 },
  { id: "kcMult2", type: "float", title: "KC Mult 2 (Normal)", defval: 1.5, min: 0.01, step: 0.5 },
  { id: "kcMult3", type: "float", title: "KC Mult 3 (Wide)", defval: 2, min: 0.01, step: 0.5 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "detectSqzStart", type: "bool", title: "Alert Price Action Squeeze", defval: true },
  { id: "detectSqzFire", type: "bool", title: "Alert Squeeze Firing", defval: true }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ORANGE = "#FF9800";
var RED = "#FF5252";
var BLACK = "#363A45";
var GREEN = "#4CAF50";
var AQUA = "#00BCD4";
var BLUE = "#2962ff";
var YELLOW = "#FFEB3B";
var plotConfig = [
  { id: "plot0", title: "Momentum", color: "#2962ff", lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "SQZ", color: "#2962ff", lineWidth: 3, style: "circles" }
];
var metadata = {
  title: "TTM Squeeze Pro",
  shortTitle: "TTMSqzPro",
  overlay: false
};
function study(inputs) {
  const { bbLength, bbMult, kcLength, kcMult1, kcMult2, kcMult3, src, detectSqzStart, detectSqzFire } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(bbLength, kcLength);
  const ge = (x, y) => !Number.isNaN(x) && !Number.isNaN(y) && !lt(x, y);
  const le = (x, y) => !Number.isNaN(x) && !Number.isNaN(y) && !gt(x, y);
  const inside = (lowerBB, upperBB, kcBasis, devKC, mult) => ge(lowerBB, kcBasis - devKC * mult) || le(upperBB, kcBasis + devKC * mult);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const bbBasis = new WindowSma(bbLength);
      const bbDev = new WindowStdev(bbLength);
      const hh = new WindowExtreme(false, kcLength);
      const ll = new WindowExtreme(true, kcLength);
      const kcSma = new WindowSma(kcLength);
      const trSma = new WindowSma(kcLength);
      const linreg = taStep.linreg(kcLength, 0);
      const s = {
        bbBasis,
        bbDev,
        hh,
        ll,
        kcSma,
        trSma,
        linreg,
        val: [],
        noSqz: [],
        momData: [],
        sqzData: [],
        alertCalls: [],
        steps: [bbBasis, bbDev, hh, ll, kcSma, trSma, linreg],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.alertCalls];
      s.series = [s.val, s.noSqz, s.momData, s.sqzData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const x = value(b);
      const basis = s.bbBasis.step(x);
      const dev = s.bbDev.step(x) * bbMult;
      const upperBB = basis + dev;
      const lowerBB = basis - dev;
      const donchianMid = (s.hh.step(b.high) + s.ll.step(b.low)) / 2;
      const smaClose = s.kcSma.step(x);
      const midline = (donchianMid + smaClose) / 2;
      const v = s.linreg.step(x - midline);
      s.val[i] = v;
      if (i < warmup || isNaN(v))
        s.momData[i] = { time, value: NaN };
      else {
        const p = i > 0 ? s.val[i - 1] : NaN;
        const prev = Number.isNaN(p) ? 0 : p;
        s.momData[i] = { time, value: v, color: gt(v, 0) ? gt(v, prev) ? AQUA : BLUE : lt(v, prev) ? RED : YELLOW };
      }
      const kcBasis = smaClose;
      const tr = i > 0 ? Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)) : NaN;
      const devKC = s.trSma.step(tr);
      const noSqz = lt(lowerBB, kcBasis - devKC * kcMult3) || gt(upperBB, kcBasis + devKC * kcMult3);
      s.noSqz[i] = noSqz;
      const color = inside(lowerBB, upperBB, kcBasis, devKC, kcMult1) ? ORANGE : inside(lowerBB, upperBB, kcBasis, devKC, kcMult2) ? RED : inside(lowerBB, upperBB, kcBasis, devKC, kcMult3) ? BLACK : GREEN;
      s.sqzData[i] = { time, value: 0, color };
      const prevNoSqz = i > 0 && s.noSqz[i - 1];
      if (detectSqzStart && prevNoSqz && !noSqz) {
        s.alertCalls.push({ time, message: "Squeeze Started", freq: "once_per_bar" });
      } else if (detectSqzFire && noSqz && !prevNoSqz) {
        s.alertCalls.push({ time, message: "Squeeze Fired", freq: "once_per_bar" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.momData.slice(), "plot1": s.sqzData.slice() },
        alertCalls: s.alertCalls.slice()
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
var TTMSqueezePro = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  TTMSqueezePro,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
