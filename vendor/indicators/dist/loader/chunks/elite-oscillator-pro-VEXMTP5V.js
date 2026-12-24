import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/elite-oscillator-pro.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  calcMode: "Stochastic",
  src: "close",
  oscLen: 14,
  smooth1: 3,
  smooth2: 3,
  sigLen: 9,
  obLevel: 70,
  osLevel: 30,
  midLevel: 50,
  bandHi: 55,
  bandLo: 45,
  upBound: 101,
  loBound: 0,
  useBlackBg: true,
  colLine: "#2979FF",
  lineWidth: 2,
  colFill: "#00E676",
  colFillBear: "#FF1744",
  colMid: "#26A69A",
  colBlue: "#2962FF",
  colTeal: "#00BCD4",
  showBand: true,
  dotMode: "Events",
  showGreen: true,
  showRed: true,
  showOrange: true,
  showMagenta: true,
  colGreen: "#00E676",
  colRed: "#FF1744",
  colOrange: "#FF9800",
  colMagenta: "#EC407A",
  dotSize: 3
};
var grpCalc = "OSCILLATOR ENGINE";
var grpLvl = "LEVELS";
var grpStyle = "STYLE";
var grpDots = "SIGNAL DOTS";
var inputConfig = [
  { id: "calcMode", type: "string", title: "Calculation Mode", defval: "Stochastic", options: ["Stochastic", "RSI"], group: grpCalc },
  { id: "src", type: "source", title: "Source", defval: "close", group: grpCalc },
  { id: "oscLen", type: "int", title: "Length", defval: 14, min: 1, group: grpCalc },
  { id: "smooth1", type: "int", title: "Smoothing 1", defval: 3, min: 1, group: grpCalc },
  { id: "smooth2", type: "int", title: "Smoothing 2", defval: 3, min: 1, group: grpCalc },
  { id: "sigLen", type: "int", title: "Signal Line Length", defval: 9, min: 1, group: grpCalc },
  { id: "obLevel", type: "float", title: "Overbought", defval: 70, group: grpLvl },
  { id: "osLevel", type: "float", title: "Oversold", defval: 30, group: grpLvl },
  { id: "midLevel", type: "float", title: "Midline", defval: 50, group: grpLvl },
  { id: "bandHi", type: "float", title: "Neutral Band Top", defval: 55, group: grpLvl },
  { id: "bandLo", type: "float", title: "Neutral Band Bot", defval: 45, group: grpLvl },
  { id: "upBound", type: "float", title: "Upper Bound", defval: 101, group: grpLvl },
  { id: "loBound", type: "float", title: "Lower Bound", defval: 0, group: grpLvl },
  { id: "useBlackBg", type: "bool", title: "Black Background", defval: true, group: grpStyle },
  { id: "colLine", type: "color", title: "Oscillator Line", defval: "#2979FF", group: grpStyle },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, max: 5, group: grpStyle },
  { id: "colFill", type: "color", title: "Hump Fill Bull", defval: "#00E676", group: grpStyle },
  { id: "colFillBear", type: "color", title: "Hump Fill Bear", defval: "#FF1744", group: grpStyle },
  { id: "colMid", type: "color", title: "Midline", defval: "#26A69A", group: grpStyle },
  { id: "colBlue", type: "color", title: "OB / OS Lines", defval: "#2962FF", group: grpStyle },
  { id: "colTeal", type: "color", title: "Bound Lines", defval: "#00BCD4", group: grpStyle },
  { id: "showBand", type: "bool", title: "Show Neutral Band Fill", defval: true, group: grpStyle },
  { id: "dotMode", type: "string", title: "Dot Logic", defval: "Events", options: ["Events", "Zones"], group: grpDots },
  { id: "showGreen", type: "bool", title: "Green \u2014 Overbought", defval: true, group: grpDots },
  { id: "showRed", type: "bool", title: "Red \u2014 Oversold", defval: true, group: grpDots },
  { id: "showOrange", type: "bool", title: "Orange \u2014 Bullish Momentum", defval: true, group: grpDots },
  { id: "showMagenta", type: "bool", title: "Magenta \u2014 Neutral Band", defval: true, group: grpDots },
  { id: "colGreen", type: "color", title: "Green Dot", defval: "#00E676", group: grpDots },
  { id: "colRed", type: "color", title: "Red Dot", defval: "#FF1744", group: grpDots },
  { id: "colOrange", type: "color", title: "Orange Dot", defval: "#FF9800", group: grpDots },
  { id: "colMagenta", type: "color", title: "Magenta Dot", defval: "#EC407A", group: grpDots },
  { id: "dotSize", type: "int", title: "Dot Size", defval: 3, min: 1, max: 6, group: grpDots }
];
var plotConfig = [
  { id: "plot0", title: "Upper Bound 101", color: "#00BCD4", lineWidth: 1 },
  { id: "plot1", title: "Lower Bound 0", color: "#00BCD4", lineWidth: 1 },
  { id: "plot2", title: "Overbought 70", color: "#2962FF", lineWidth: 1 },
  { id: "plot3", title: "Oversold 30", color: "#2962FF", lineWidth: 1 },
  { id: "plot4", title: "Midline 50", color: "#26A69A", lineWidth: 1 },
  { id: "plot5", title: "fillTop", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "fillBase", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot7", title: "fillBearTop", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot8", title: "fillBearBase", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot9", title: "Elite Oscillator", color: "#2979FF", lineWidth: 2 },
  { id: "plot10", title: "Green Dots \u2014 Overbought", color: "#00E676", lineWidth: 3, style: "circles" },
  { id: "plot11", title: "Red Dots \u2014 Oversold", color: "#FF1744", lineWidth: 3, style: "circles" },
  { id: "plot12", title: "Orange Dots \u2014 Bull Momentum", color: "#FF9800", lineWidth: 3, style: "circles" },
  { id: "plot13", title: "Magenta Dots \u2014 Neutral Band", color: "#EC407A", lineWidth: 3, style: "circles" }
];
var hlineConfig = [
  { id: "hline_band_top", price: 55, title: "Band Top 55", color: String(color.new("#26A69A", 65)), linestyle: "dotted" },
  { id: "hline_band_bot", price: 45, title: "Band Bot 45", color: String(color.new("#26A69A", 65)), linestyle: "dotted" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_band_top", plot2: "hline_band_bot", color: String(color.new("#26A69A", 93)), title: "Neutral Band Fill" }
];
var metadata = {
  title: "Elite Oscillator Pro",
  shortTitle: "Elite Oscillator Pro",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var clamp = (x, lo, hi) => isNaN(x) || isNaN(lo) || isNaN(hi) ? NaN : Math.max(lo, Math.min(hi, x));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { upBound, loBound, obLevel, osLevel, midLevel, bandHi, bandLo } = cfg;
  const value = barSource(cfg.src);
  const bgColor = String(color.new("#2a2b2e", 100));
  const obColor = String(color.new(cfg.colBlue, 0));
  const zones = cfg.dotMode === "Zones";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      let base;
      if (cfg.calcMode === "Stochastic") {
        const m = taStep.stoch(cfg.oscLen);
        base = { step: (v, h, l) => m.step(v, h, l), commit: () => m.commit() };
      } else {
        const m = taStep.rsi(cfg.oscLen);
        base = { step: (v) => m.step(v), commit: () => m.commit() };
      }
      const ema1 = taStep.ema(cfg.smooth1);
      const ema2 = taStep.ema(cfg.smooth2);
      const sig = taStep.ema(cfg.sigLen);
      const crosses = [
        taStep.crossover(),
        taStep.crossover(),
        taStep.crossunder(),
        taStep.crossover(),
        taStep.crossunder(),
        taStep.crossunder(),
        taStep.crossunder(),
        taStep.crossover()
      ];
      const s = {
        base,
        ema1,
        ema2,
        sig,
        crosses,
        plots: Array.from({ length: 14 }, () => []),
        bgColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [base, ema1, ema2, sig, ...crosses],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const rawBase = s.base.step(value(b), b.high, b.low);
      const raw = clamp(rawBase, loBound, upBound);
      const oscRaw = s.ema2.step(s.ema1.step(raw));
      const o = clamp(oscRaw, loBound, upBound);
      const signal = clamp(s.sig.step(o), loBound, upBound);
      const c = s.crosses;
      const crossUpSignal = c[0].step(o, signal);
      const enterOB = c[1].step(o, obLevel);
      const enterOS = c[2].step(o, osLevel);
      const crossBandLo = c[3].step(o, bandLo);
      const crossBandHi = c[4].step(o, bandHi);
      const crossDownSignal = c[5].step(o, signal);
      const exitOB = c[6].step(o, obLevel);
      const exitOS = c[7].step(o, osLevel);
      const oscAboveMid = gt(o, midLevel);
      const oscInOB = ge(o, obLevel);
      const oscInOS = le(o, osLevel);
      const oscInNeutral = ge(o, bandLo) && le(o, bandHi);
      const enterNeutral = crossBandLo && le(o, bandHi) || crossBandHi && ge(o, bandLo);
      const bullMomentum = crossUpSignal && oscAboveMid;
      const bearMomentum = crossDownSignal && lt(o, midLevel);
      const flags = [enterOB, enterOS, exitOB, exitOS, bullMomentum, bearMomentum];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      if (cfg.useBlackBg)
        s.bgColors.push({ time: t, color: bgColor });
      const p = s.plots;
      p[0][i] = { time: t, value: upBound, color: cfg.colTeal };
      p[1][i] = { time: t, value: loBound, color: cfg.colTeal };
      p[2][i] = { time: t, value: obLevel, color: obColor };
      p[3][i] = { time: t, value: osLevel, color: obColor };
      p[4][i] = { time: t, value: midLevel, color: cfg.colMid };
      p[5][i] = { time: t, value: isNaN(o) ? NaN : Math.max(o, midLevel) };
      p[6][i] = { time: t, value: midLevel };
      p[7][i] = { time: t, value: midLevel };
      p[8][i] = { time: t, value: isNaN(o) ? NaN : Math.min(o, midLevel) };
      p[9][i] = { time: t, value: o, color: cfg.colLine };
      const greenSig = zones ? oscInOB : enterOB;
      const redSig = zones ? oscInOS : enterOS;
      const magentaSig = zones ? oscInNeutral : enterNeutral;
      p[10][i] = { time: t, value: cfg.showGreen && greenSig ? upBound : NaN, color: cfg.colGreen };
      p[11][i] = { time: t, value: cfg.showRed && redSig ? loBound : NaN, color: cfg.colRed };
      p[12][i] = { time: t, value: cfg.showOrange && bullMomentum ? bandHi : NaN, color: cfg.colOrange };
      p[13][i] = { time: t, value: cfg.showMagenta && magentaSig ? midLevel : NaN, color: cfg.colMagenta };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      const fill = (c) => new Array(n).fill(c);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 3 },
        plots,
        hlines: [
          { value: bandHi, options: { title: "Band Top 55", color: String(color.new(cfg.colMid, 65)), linestyle: "dotted" } },
          { value: bandLo, options: { title: "Band Bot 45", color: String(color.new(cfg.colMid, 65)), linestyle: "dotted" } }
        ],
        fills: [
          // fill(hlHi, hlLo, color = showBand ? color.new(colMid, 93) : na)
          {
            plot1: "hline_band_top",
            plot2: "hline_band_bot",
            options: { title: "Neutral Band Fill" },
            colors: fill(cfg.showBand ? String(color.new(cfg.colMid, 93)) : "transparent")
          },
          // fill(fillTop, fillBase, top_value = upBound, bottom_value = midLevel, color.new(colFill, 14), color.new(colFill, 92))
          {
            plot1: "plot5",
            plot2: "plot6",
            options: { title: "Hump Gradient Bull" },
            gradient: {
              topValue: new Array(n).fill(upBound),
              bottomValue: new Array(n).fill(midLevel),
              topColor: fill(String(color.new(cfg.colFill, 14))),
              bottomColor: fill(String(color.new(cfg.colFill, 92)))
            }
          },
          // fill(fillBearTop, fillBearBase, top_value = midLevel, bottom_value = loBound, color.new(colFillBear, 92), color.new(colFillBear, 14))
          {
            plot1: "plot7",
            plot2: "plot8",
            options: { title: "Hump Gradient Bear" },
            gradient: {
              topValue: new Array(n).fill(midLevel),
              bottomValue: new Array(n).fill(loBound),
              topColor: fill(String(color.new(cfg.colFillBear, 92))),
              bottomColor: fill(String(color.new(cfg.colFillBear, 14)))
            }
          }
        ],
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Overbought", message: "Elite Oscillator: entered overbought zone" },
  { id: "alert1", title: "Oversold", message: "Elite Oscillator: entered oversold zone" },
  { id: "alert2", title: "Exit Overbought", message: "Elite Oscillator: exited overbought zone" },
  { id: "alert3", title: "Exit Oversold", message: "Elite Oscillator: exited oversold zone" },
  { id: "alert4", title: "Bullish Momentum", message: "Elite Oscillator: bullish momentum cross above midline" },
  { id: "alert5", title: "Bearish Momentum", message: "Elite Oscillator: bearish momentum cross below midline" }
];
var EliteOscillatorPro = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions,
  createRun
};
export {
  EliteOscillatorPro,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
