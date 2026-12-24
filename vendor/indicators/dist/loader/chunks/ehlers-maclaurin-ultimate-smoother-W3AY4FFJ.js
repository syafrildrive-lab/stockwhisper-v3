import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-maclaurin-ultimate-smoother.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  plotType: "Original SuperSmoother",
  length: 30,
  hpLength: 10,
  src: "close",
  colorMode: "Normal",
  smartColor: true,
  intensityMultiplier: 1,
  colorMono: "#2196F3",
  colorUp: "#4CAF50",
  colorDown: "#F44336"
};
var inputConfig = [
  {
    id: "plotType",
    type: "string",
    title: "Plot Type",
    defval: "Original SuperSmoother",
    options: ["Original SuperSmoother", "Maclaurin SuperSmoother"]
  },
  { id: "length", type: "int", title: "Length", defval: 30 },
  { id: "hpLength", type: "int", title: "hpLength", defval: 10 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "colorMode", type: "string", title: "Color Mode", defval: "Normal", options: ["Normal", "Intensity"] },
  { id: "smartColor", type: "bool", title: "Colorize", defval: true },
  {
    id: "intensityMultiplier",
    type: "float",
    title: "Intensity Multiplier",
    defval: 1,
    min: 0.1,
    max: 5,
    step: 0.1,
    group: "Color Settings"
  },
  { id: "colorMono", type: "color", title: "Colours", defval: "#2196F3" },
  { id: "colorUp", type: "color", title: "Up colour", defval: "#4CAF50" },
  { id: "colorDown", type: "color", title: "Down colour", defval: "#F44336" }
];
var plotConfig = [
  { id: "plot0", title: "SuperSmoother Plot", color: "#2196F3", lineWidth: 2 }
];
var metadata = {
  title: "Ehlers Maclaurin Ultimate Smoother [CT]",
  shortTitle: "EMSS [CT]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
function power(base, exponent) {
  let result = 1;
  for (let i = 1; i <= exponent; i++)
    result = result * base;
  return result;
}
function factorial(n) {
  let result = 1;
  for (let i = 1; i <= n; i++)
    result = result * i;
  return result;
}
function approxSin(x) {
  const term1 = x;
  const term2 = -1 * power(x, 3) / factorial(3);
  const term3 = power(x, 5) / factorial(5);
  const term4 = -1 * power(x, 7) / factorial(7);
  const term5 = power(x, 9) / factorial(9);
  return term1 + term2 + term3 + term4 + term5;
}
function approxCos(x) {
  const term1 = 1;
  const term2 = -1 * power(x, 2) / factorial(2);
  const term3 = power(x, 4) / factorial(4);
  const term4 = -1 * power(x, 6) / factorial(6);
  const term5 = power(x, 8) / factorial(8);
  return term1 + term2 + term3 + term4 + term5;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, hpLength } = cfg;
  const value = barSource(cfg.src);
  const a1 = Math.exp(-1.414 * Math.PI / length);
  const c2 = 2 * a1 * Math.cos(1.414 * Math.PI / length);
  const c3 = -a1 * a1;
  const c1 = (1 + c2 - c3) / 4;
  const pi = 2 * Math.asin(1);
  const twoPiPrd = 2 * pi / hpLength;
  const alpha1 = (approxCos(twoPiPrd) + approxSin(twoPiPrd) - 1) / approxCos(twoPiPrd);
  const ea1 = Math.exp(-1.414 * pi / length);
  const ec2 = 2 * ea1 * approxCos(1.414 * pi / length);
  const ec3 = -ea1 * ea1;
  const ec1 = (1 + ec2 - ec3) / 4;
  const noAtr = !cfg.smartColor || cfg.colorMode === "Normal";
  const plotOriginal = cfg.plotType === "Original SuperSmoother";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = noAtr ? null : taStep.atr(14);
      const s = {
        atr,
        src: [],
        us: [],
        hp: [],
        usEnh: [],
        clrMa: [],
        plot0: [],
        barColors: [],
        steps: atr ? [atr] : [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.src, s.us, s.hp, s.usEnh, s.clrMa, s.plot0, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { src, us, hp, usEnh, clrMa } = s;
      src[i] = value(b) ?? NaN;
      us[i] = src[i];
      if (i >= 4) {
        us[i] = (1 - c1) * src[i] + (2 * c1 - c2) * src[i - 1] - (c1 + c3) * src[i - 2] + c2 * nz(us[i - 1]) + c3 * nz(us[i - 2]);
      }
      hp[i] = (1 - alpha1 / 2) * (src[i] - nz(i > 0 ? src[i - 1] : NaN)) + (1 - alpha1) * nz(i > 0 ? hp[i - 1] : NaN);
      usEnh[i] = hp[i];
      if (i >= 4) {
        usEnh[i] = (1 - ec1) * hp[i] + (2 * ec1 - ec2) * hp[i - 1] - (ec1 + ec3) * hp[i - 2] + ec2 * nz(usEnh[i - 1]) + ec3 * nz(usEnh[i - 2]);
      }
      const atr = s.atr ? s.atr.step(b.high, b.low, b.close) ?? NaN : NaN;
      const prev = i > 0 ? us[i - 1] : NaN;
      if (!cfg.smartColor) {
        clrMa[i] = cfg.colorMono;
      } else if (cfg.colorMode === "Normal") {
        clrMa[i] = gt(us[i], prev) ? cfg.colorUp : lt(us[i], prev) ? cfg.colorDown : i > 0 ? clrMa[i - 1] : void 0;
      } else {
        const change = us[i] - prev;
        const normalized = change / atr * 10;
        const strength = Math.abs(normalized) * 255 * cfg.intensityMultiplier;
        clrMa[i] = gt(change, 0) ? String(color.rgb(0, Math.min(strength, 255), 0, 70)) : String(color.rgb(Math.min(strength, 255), 0, 0, 70));
      }
      const v = plotOriginal ? us[i] : usEnh[i];
      const c = i > 0 ? clrMa[i - 1] : void 0;
      s.plot0[i] = { time: b.time, value: Number.isFinite(v) ? v : NaN, ...c !== void 0 ? { color: c } : {} };
      s.barColors[i] = {
        time: b.time,
        color: clrMa[i] === void 0 ? "rgba(0, 0, 0, 0.7)" : String(color.new(clrMa[i], 30))
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice()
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
var EhlersMaclaurinUltimateSmoother = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EhlersMaclaurinUltimateSmoother,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
