import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adjusted-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 42,
  rsiSmoothLen: 34,
  len: 34,
  smoothFact: 0.2
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 42 },
  { id: "rsiSmoothLen", type: "int", title: "RSI Smoothing Length", defval: 34 },
  { id: "len", type: "int", title: "Smoothing Length", defval: 34 },
  { id: "smoothFact", type: "float", title: "Smoothing Factor", defval: 0.2, min: 0.1, max: 1, step: 0.05 }
];
var BULL = color.rgb(49, 133, 228);
var BEAR = color.rgb(132, 3, 158);
var plotConfig = [
  { id: "plot0", title: "Adjusted RSI", color: BULL, lineWidth: 2 },
  { id: "plot1", title: "Adjusted RSI Thin", color: BULL, lineWidth: 1 },
  { id: "plot2", title: "Adjusted RSI Glow", color: String(color.new(BULL, 80)), lineWidth: 8 },
  { id: "plot3", title: "Adjusted RSI Fill Line", color: BULL, lineWidth: 3 },
  { id: "plot4", title: "Zero", color: BULL, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Adjusted RSI - [JTCAPITAL]",
  shortTitle: "Adjusted RSI - [JTCAPITAL]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const f = cfg.smoothFact;
  const glowBull = String(color.new(BULL, 80));
  const glowBear = String(color.new(BEAR, 80));
  return {
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLen),
        sma: new WindowSma(cfg.rsiSmoothLen),
        lowRSI: new WindowExtreme(true, cfg.len),
        highRSI: new WindowExtreme(false, cfg.len),
        lowS: new WindowExtreme(true, cfg.len),
        highS: new WindowExtreme(false, cfg.len),
        finalLine: [],
        lineColor: [],
        plot0: [],
        plot2: [],
        plot4: [],
        steps: [],
        vars: { normRSI: NaN, s1: NaN, norm: NaN, s2: NaN, prevFinal: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.sma, s.lowRSI, s.highRSI, s.lowS, s.highS];
      s.series = [s.finalLine, s.lineColor, s.plot0, s.plot2, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const adjRSI = Math.min(Math.max(s.sma.step(s.rsi.step(bars[i].close) - 50), -10), 10);
      const lowRSI = s.lowRSI.step(adjRSI);
      const highRSI = s.highRSI.step(adjRSI);
      const range1 = highRSI - lowRSI;
      v.normRSI = gt(range1, 0) ? (adjRSI - lowRSI) / range1 * 100 : isNaN(v.normRSI) ? 0 : v.normRSI;
      v.s1 = isNaN(v.s1) ? v.normRSI : v.s1 + f * (v.normRSI - v.s1);
      const smooth1 = v.s1;
      const lowS = s.lowS.step(smooth1);
      const highS = s.highS.step(smooth1);
      const range2 = highS - lowS;
      v.norm = gt(range2, 0) ? (smooth1 - lowS) / range2 * 100 : isNaN(v.norm) ? 0 : v.norm;
      v.s2 = isNaN(v.s2) ? v.norm : v.s2 + f * (v.norm - v.s2);
      const finalLine = v.s2 - 50;
      const up = i > 0 && ge(finalLine, v.prevFinal);
      v.prevFinal = finalLine;
      const lineColor = up ? BULL : BEAR;
      s.finalLine[i] = finalLine;
      s.lineColor[i] = lineColor;
      s.plot0[i] = { time, value: finalLine, color: lineColor };
      s.plot2[i] = { time, value: finalLine, color: up ? glowBull : glowBear };
      s.plot4[i] = { time, value: 0, color: lineColor };
    },
    result(s, bars) {
      const n = bars.length;
      const line = () => s.plot0.map((p) => ({ ...p }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: line(),
          plot2: s.plot2.slice(),
          plot3: line(),
          plot4: s.plot4.slice()
        },
        fills: [
          // fill(plot1, plot12, top_value = finalLine, bottom_value = 0, top_color = lineColor,
          //      bottom_color = color.new(color.black, 100))
          {
            plot1: "plot3",
            plot2: "plot4",
            options: { title: "Adjusted RSI Fill" },
            gradient: {
              topValue: s.finalLine.slice(),
              bottomValue: new Array(n).fill(0),
              topColor: s.lineColor.slice(),
              bottomColor: new Array(n).fill(String(color.new(color.black, 100)))
            }
          }
        ]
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
var AdjustedRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdjustedRsi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
