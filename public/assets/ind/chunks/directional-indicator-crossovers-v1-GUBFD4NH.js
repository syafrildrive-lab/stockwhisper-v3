import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/directional-indicator-crossovers-v1.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  dilen: 20,
  adxLen: 20,
  sMethod: "EMA",
  showFill: true,
  showMarks: true,
  showADX: false,
  useAdxFilt: false,
  adxThr: 20
};
var inputConfig = [
  { id: "dilen", type: "int", title: "DI Length", defval: 20, min: 1 },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 20, min: 1 },
  { id: "sMethod", type: "string", title: "Smoothing", defval: "EMA", options: ["EMA", "Wilder"] },
  { id: "showFill", type: "bool", title: "Shade Control Zones", defval: true },
  { id: "showMarks", type: "bool", title: "Mark Crossovers", defval: true },
  { id: "showADX", type: "bool", title: "Show ADX Line", defval: false },
  { id: "useAdxFilt", type: "bool", title: "Filter Crossovers by ADX", defval: false },
  { id: "adxThr", type: "float", title: "ADX Threshold", defval: 20, min: 0 }
];
var plotConfig = [
  { id: "plot0", title: "+DI", color: color.lime, lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "-DI", color: color.red, lineWidth: 2, style: "stepline" },
  { id: "plot2", title: "ADX", color: String(color.new(color.white, 0)), lineWidth: 2, visible: "showADX" }
];
var metadata = {
  title: "Directional Indicator Crossovers v1[JopAlgo]",
  shortTitle: "DIXV1",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const smooth = (len) => cfg.sMethod === "EMA" ? taStep.ema(len) : taStep.rma(len);
  const bullFill = String(color.new(color.lime, 85));
  const bearFill = String(color.new(color.red, 85));
  const white = String(color.new(color.white, 0));
  return {
    init() {
      const s = {
        tr: taStep.tr(false),
        den: smooth(cfg.dilen),
        sPlus: smooth(cfg.dilen),
        sMinus: smooth(cfg.dilen),
        sDx: smooth(cfg.adxLen),
        plusDI: [],
        minusDI: [],
        plot0: [],
        plot1: [],
        plot2: [],
        bullColors: [],
        bearColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.tr, s.den, s.sPlus, s.sMinus, s.sDx];
      s.lists = [s.markers, ...s.times];
      s.series = [s.plusDI, s.minusDI, s.plot0, s.plot1, s.plot2, s.bullColors, s.bearColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? -(b.low - bars[i - 1].low) : NaN;
      const plusDM = gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = gt(down, up) && gt(down, 0) ? down : 0;
      const sTr = s.den.step(s.tr.step(b.high, b.low, b.close));
      const den = isNaN(sTr) ? NaN : Math.max(sTr, 1e-10);
      const plusDI = 100 * s.sPlus.step(plusDM) / den;
      const minusDI = 100 * s.sMinus.step(minusDM) / den;
      s.plusDI[i] = plusDI;
      s.minusDI[i] = minusDI;
      const sumDI = plusDI + minusDI;
      const dx = eq(sumDI, 0) ? 0 : Math.abs(plusDI - minusDI) / sumDI;
      const adx = 100 * s.sDx.step(dx);
      const bullX = i > 0 && plusDI > minusDI && s.plusDI[i - 1] <= s.minusDI[i - 1];
      const bearX = i > 0 && minusDI > plusDI && s.minusDI[i - 1] <= s.plusDI[i - 1];
      const sigBull = cfg.useAdxFilt ? bullX && gt(adx, cfg.adxThr) : bullX;
      const sigBear = cfg.useAdxFilt ? bearX && gt(adx, cfg.adxThr) : bearX;
      if (cfg.showMarks && sigBull) {
        s.markers.push({ time: b.time, position: "top", shape: "circle", color: color.lime, size: "tiny" });
      }
      if (cfg.showMarks && sigBear) {
        s.markers.push({ time: b.time, position: "bottom", shape: "circle", color: color.red, size: "tiny" });
      }
      [sigBull, sigBear].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
      s.plot0[i] = { time: b.time, value: plusDI, color: color.lime };
      s.plot1[i] = { time: b.time, value: minusDI, color: color.red };
      s.plot2[i] = { time: b.time, value: adx, color: white };
      s.bullColors[i] = cfg.showFill && gt(plusDI, minusDI) ? bullFill : "transparent";
      s.bearColors[i] = cfg.showFill && gt(minusDI, plusDI) ? bearFill : "transparent";
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.bullColors.slice() },
          { plot1: "plot1", plot2: "plot0", colors: s.bearColors.slice() }
        ],
        markers: s.markers.slice(),
        // alertcondition(sigBull, "Bullish DI Crossover") / alertcondition(sigBear, "Bearish DI Crossover")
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
  { id: "alert0", title: "Bullish DI Crossover", message: "Bullish DI crossover (+DI over -DI)." },
  { id: "alert1", title: "Bearish DI Crossover", message: "Bearish DI crossover (-DI over +DI)." }
];
var DirectionalIndicatorCrossoversV1 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DirectionalIndicatorCrossoversV1,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
