import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bollinger-awesome-alert.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "BBAWE Alert", message: "BBAWE Alert close={{close}}" },
  { id: "alert1", title: "BBAWE Sell", message: "SELL close={{close}}" },
  { id: "alert2", title: "BBAWE Buy", message: "BUY close={{close}}" }
];
var defaultInputs = {
  bbUseEma: false,
  bbFilter: false,
  sqzFilter: false,
  bbLength: 20,
  bbMult: 2,
  fastMaLen: 3,
  aoSlow: 34,
  aoFast: 5,
  sqzLength: 100,
  sqzThreshold: 50
};
var inputConfig = [
  { id: "bbUseEma", type: "bool", title: "Use EMA for Bollinger Band", defval: false },
  { id: "bbFilter", type: "bool", title: "Filter Buy/Sell with BB", defval: false },
  { id: "sqzFilter", type: "bool", title: "Filter Buy/Sell with BB squeeze", defval: false },
  { id: "bbLength", type: "int", title: "Bollinger Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "Base Multiplier", defval: 2, min: 0.5, step: 0.1 },
  { id: "fastMaLen", type: "int", title: "Fast EMA length", defval: 3, min: 2 },
  { id: "aoSlow", type: "int", title: "Awesome Length Slow", defval: 34, min: 1 },
  { id: "aoFast", type: "int", title: "Awesome Length Fast", defval: 5, min: 1 },
  { id: "sqzLength", type: "int", title: "BB Relative Squeeze Length", defval: 100, min: 5 },
  { id: "sqzThreshold", type: "int", title: "BB Squeeze Threshold %", defval: 50, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Basis Line", color: "#F44336", lineWidth: 2 },
  { id: "plot1", title: "Upper Band Inner", color: "#2196F3", lineWidth: 1 },
  { id: "plot2", title: "Lower Band Inner", color: "#2196F3", lineWidth: 1 },
  { id: "plot3", title: "Hide Sqz Upper", color: "#FFFFFF", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Hide Sqz Lower", color: "#FFFFFF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Fast EMA", color: "#000000", lineWidth: 2 }
];
var metadata = {
  title: "Bollinger Awesome Alert R1.1",
  shortTitle: "BBAWE",
  overlay: true
};
function study(inputs) {
  const { bbUseEma, bbFilter, sqzFilter, bbLength, bbMult, fastMaLen, aoSlow, aoFast, sqzLength, sqzThreshold } = { ...defaultInputs, ...inputs };
  const hl2 = barSource("hl2");
  const warmup = Math.max(bbLength, aoSlow);
  return {
    init() {
      const basis = bbUseEma ? taStep.ema(bbLength) : new WindowSma(bbLength);
      const s = {
        basis,
        dev: new WindowStdev(bbLength),
        // Fast EMA
        fast: taStep.ema(fastMaLen),
        // ATR(14) for squeeze band offset
        atr: taStep.atr(14),
        // Awesome Oscillator: SMA(hl2, fast) - SMA(hl2, slow)
        aoFastMa: new WindowSma(aoFast),
        aoSlowMa: new WindowSma(aoSlow),
        avgSpreadPine: new WindowSma(sqzLength),
        basisArr: [],
        fastArr: [],
        aoArr: [],
        spreadArr: [],
        plots: [[], [], [], [], [], []],
        sqzFillColors: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.basis, s.dev, s.fast, s.atr, s.aoFastMa, s.aoSlowMa, s.avgSpreadPine];
      s.lists = [s.markers, ...s.times];
      s.series = [s.basisArr, s.fastArr, s.aoArr, s.spreadArr, ...s.plots, s.sqzFillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const basis = s.basis.step(close);
      const dev = s.dev.step(close) * bbMult;
      const upper = basis + dev;
      const lower = basis - dev;
      const fast = s.fast.step(close);
      const atr14 = s.atr.step(b.high, b.low, close);
      const v = hl2(b);
      const ao = s.aoFastMa.step(v) - s.aoSlowMa.step(v);
      s.basisArr[i] = basis;
      s.fastArr[i] = fast;
      s.aoArr[i] = ao;
      const aoPrev = i > 0 ? s.aoArr[i - 1] : null;
      let aoDir;
      if (ao == null || aoPrev == null)
        aoDir = 0;
      else if (ao >= 0)
        aoDir = ao > aoPrev ? 1 : 2;
      else
        aoDir = ao > aoPrev ? -1 : -2;
      const spread = upper != null && lower != null ? upper - lower : 0;
      s.spreadArr[i] = spread;
      let avgSpread;
      if (i < sqzLength - 1)
        avgSpread = 0;
      else {
        let sum = 0;
        for (let j = 0; j < sqzLength; j++)
          sum += s.spreadArr[i - j];
        avgSpread = sum / sqzLength;
      }
      const bbSqueeze = avgSpread !== 0 ? spread / avgSpread * 100 : 0;
      const offset = (atr14 ?? 0) * 0.5;
      const sqzUpper = upper != null ? upper + offset : NaN;
      const sqzLower = lower != null ? lower - offset : NaN;
      const hide = i < warmup;
      s.plots[0][i] = { time, value: hide || basis == null ? NaN : basis };
      s.plots[1][i] = { time, value: hide || upper == null ? NaN : upper };
      s.plots[2][i] = { time, value: hide || lower == null ? NaN : lower };
      s.plots[3][i] = { time, value: hide || isNaN(sqzUpper) ? NaN : sqzUpper };
      s.plots[4][i] = { time, value: hide || isNaN(sqzLower) ? NaN : sqzLower };
      s.plots[5][i] = { time, value: i < fastMaLen || fast == null ? NaN : fast };
      if (hide)
        s.sqzFillColors[i] = "rgba(0,0,0,0)";
      else if (bbSqueeze > sqzThreshold)
        s.sqzFillColors[i] = "rgba(255,255,255,0.50)";
      else
        s.sqzFillColors[i] = "rgba(33,150,243,0.50)";
      if (i >= warmup + 1) {
        const fastCur = fast;
        const fastPrev = s.fastArr[i - 1];
        const basisCur = basis;
        const basisPrev = s.basisArr[i - 1];
        if (!(fastCur == null || fastPrev == null || basisCur == null || basisPrev == null)) {
          const crossUp = fastPrev <= basisPrev && fastCur > basisCur;
          const crossDown = fastPrev >= basisPrev && fastCur < basisCur;
          if (crossUp && close > basisCur && Math.abs(aoDir) === 1) {
            if (!bbFilter || close < (upper ?? Infinity)) {
              if (!sqzFilter || bbSqueeze > sqzThreshold) {
                s.markers.push({ time, position: "belowBar", shape: "arrowUp", color: "#4CAF50", text: "Buy" });
              }
            }
          }
          if (crossDown && close < basisCur && Math.abs(aoDir) === 2) {
            if (!bbFilter || close > (lower ?? -Infinity)) {
              if (!sqzFilter || bbSqueeze > sqzThreshold) {
                s.markers.push({ time, position: "aboveBar", shape: "arrowDown", color: "#F44336", text: "Sell" });
              }
            }
          }
        }
      }
      const num = (x) => x ?? NaN;
      const avgSpreadPine = s.avgSpreadPine.step(num(upper) - num(lower));
      let aoAbs;
      if (isNaN(num(ao)))
        aoAbs = NaN;
      else
        aoAbs = i > 0 && ao > num(s.aoArr[i - 1]) ? 1 : 2;
      const squeezeOk = !sqzFilter || (num(upper) - num(lower)) / avgSpreadPine * 100 > sqzThreshold;
      const pf = i > 0 ? s.fastArr[i - 1] ?? NaN : NaN;
      const pb = i > 0 ? s.basisArr[i - 1] ?? NaN : NaN;
      const fv = fast ?? NaN;
      const bv = basis ?? NaN;
      const xUnder = fv < bv && pf >= pb;
      const xOver = fv > bv && pf <= pb;
      const breakDown = xUnder && close < num(basis) && aoAbs === 2 && (!bbFilter || close > num(lower)) && squeezeOk;
      const breakUp = xOver && close > num(basis) && aoAbs === 1 && (!bbFilter || close < num(upper)) && squeezeOk;
      const any = breakDown || breakUp;
      s.flags[0][i] = any;
      s.flags[1][i] = breakDown;
      s.flags[2][i] = breakUp;
      if (any)
        s.times[0].push(time);
      if (breakDown)
        s.times[1].push(time);
      if (breakUp)
        s.times[2].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const sqzFillColors = s.sqzFillColors.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice(), "plot4": p[4].slice(), "plot5": p[5].slice() },
        fills: [
          // fill(ubi, lbi) -- center channel silver transp 90
          { plot1: "plot1", plot2: "plot2", options: { color: "rgba(192,192,192,0.10)" } },
          // fill(ubi, usqzi) -- squeeze indication upper band, dynamic white/blue transp 50
          { plot1: "plot1", plot2: "plot3", options: { color: "rgba(33,150,243,0.50)" }, colors: sqzFillColors },
          // fill(lbi, lsqzi) -- squeeze indication lower band, dynamic white/blue transp 50
          { plot1: "plot2", plot2: "plot4", options: { color: "rgba(33,150,243,0.50)" }, colors: sqzFillColors }
        ],
        markers: s.markers.slice(),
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
var BollingerAwesomeAlert = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  BollingerAwesomeAlert,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
