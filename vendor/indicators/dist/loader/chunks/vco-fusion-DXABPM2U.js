import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vco-fusion.ts
import { taStep, color } from "oakscriptjs";
var BULL = "rgb(6, 162, 47)";
var BEAR = "rgb(207, 23, 23)";
var defaultInputs = {
  length: 10,
  scale: 200,
  overbought: 25,
  oversold: -25,
  smoothLen1: 7,
  maLen1: 5,
  smoothLen2: 10,
  maLen2: 5,
  bullCircleUpper: 20,
  bullCircleLower: 1,
  bearCircleUpper: -1,
  bearCircleLower: -20,
  histPeakUpper: 3,
  histPeakLower: -3,
  showDivergence: true,
  pivotLength: 2,
  colBullMain: BULL,
  colBearMain: BEAR,
  bullDivColor: BULL,
  bearDivColor: BEAR,
  divTextColor: color.white,
  colOB: BEAR,
  colOS: BULL,
  useDynamicLevels: true,
  minTransp: 85,
  maxTransp: 10,
  levelLineWidth: 4
};
var inputConfig = [
  { id: "length", type: "int", title: "Volatility Window", defval: 10, min: 1, group: "Channel / Oscillator" },
  { id: "scale", type: "float", title: "Band Scaling (%)", defval: 200, min: 100, step: 5, group: "Channel / Oscillator" },
  { id: "overbought", type: "float", title: "Overbought Level", defval: 25, step: 0.1, group: "Channel / Oscillator" },
  { id: "oversold", type: "float", title: "Oversold Level", defval: -25, step: 0.1, group: "Channel / Oscillator" },
  { id: "smoothLen1", type: "int", title: "Smoothing 1 (EMA)", defval: 7, min: 1, group: "MA1 / MA2" },
  { id: "maLen1", type: "int", title: "MA 1 Length (SMA)", defval: 5, min: 1, group: "MA1 / MA2" },
  { id: "smoothLen2", type: "int", title: "Smoothing 2 (EMA)", defval: 10, min: 1, group: "MA1 / MA2" },
  { id: "maLen2", type: "int", title: "MA 2 Length (SMA)", defval: 5, min: 1, group: "MA1 / MA2" },
  { id: "bullCircleUpper", type: "float", title: "Bull Signal \u2013 Upper Filter Level", defval: 20, step: 0.5, group: "SIGNALS" },
  { id: "bullCircleLower", type: "float", title: "Bull Signal \u2013 Lower Filter Level", defval: 1, step: 0.5, group: "SIGNALS" },
  { id: "bearCircleUpper", type: "float", title: "Bear Signal \u2013 Upper Filter Level", defval: -1, step: 0.5, group: "SIGNALS" },
  { id: "bearCircleLower", type: "float", title: "Bear Signal \u2013 Lower Filter Level", defval: -20, step: 0.5, group: "SIGNALS" },
  { id: "histPeakUpper", type: "float", title: "Histogram Peak Down Level (diamonds)", defval: 3, step: 0.5, group: "SIGNALS" },
  { id: "histPeakLower", type: "float", title: "Histogram Peak Up Level (diamonds)", defval: -3, step: 0.5, group: "SIGNALS" },
  { id: "showDivergence", type: "bool", title: "Show Divergences on MA1", defval: true, group: "Divergences" },
  { id: "pivotLength", type: "int", title: "Pivot Lookback (left/right)", defval: 2, min: 1, group: "Divergences" },
  { id: "colBullMain", type: "color", title: "Bull Color (MA lines / hist / gradient / labels)", defval: BULL, group: "Colors" },
  { id: "colBearMain", type: "color", title: "Bear Color (MA lines / hist / gradient / labels)", defval: BEAR, group: "Colors" },
  { id: "bullDivColor", type: "color", title: "Bullish Divergence", defval: BULL, group: "Colors" },
  { id: "bearDivColor", type: "color", title: "Bearish Divergence", defval: BEAR, group: "Colors" },
  { id: "divTextColor", type: "color", title: "Divergence Text", defval: color.white, group: "Colors" },
  { id: "colOB", type: "color", title: "Overbought Color", defval: BEAR, group: "Colors" },
  { id: "colOS", type: "color", title: "Oversold Color", defval: BULL, group: "Colors" },
  { id: "useDynamicLevels", type: "bool", title: "OB/OS Lines", defval: true, group: "Colors" },
  { id: "minTransp", type: "int", title: "Min. Transparency (weak signal)", defval: 85, min: 0, max: 100, group: "Colors" },
  { id: "maxTransp", type: "int", title: "Max. Transparency (strong signal)", defval: 10, min: 0, max: 100, group: "Colors" },
  { id: "levelLineWidth", type: "int", title: "OB/OS Line Thickness", defval: 4, min: 1, max: 6, group: "Colors" }
];
var plotConfig = [
  { id: "plot0", title: "Overbought", color: BEAR, lineWidth: 4 },
  { id: "plot1", title: "Oversold", color: BULL, lineWidth: 4 },
  { id: "plot2", title: "MA 1", color: BULL, lineWidth: 2 },
  { id: "plot3", title: "MA 2", color: BULL, lineWidth: 2 },
  { id: "plot4", title: "MA 1 Fill Edge", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "MA 2 Fill Edge", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Zero Fill Edge", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot7", title: "Histogram MA1-MA2", color: String(color.new(BULL, 60)), lineWidth: 1, style: "area" },
  { id: "plot8", title: "Bull Div point", color: BULL, lineWidth: 2 },
  { id: "plot9", title: "Bear Div point", color: BEAR, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: color.gray, linestyle: "dashed" }
];
var metadata = {
  title: "VCO Fusion",
  shortTitle: "VCO Fusion",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ExactSum = class {
  len;
  values = [];
  p = new Float64Array(64);
  pn = 0;
  q = new Float64Array(64);
  qn = 0;
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  constructor(length) {
    this.len = Math.floor(length);
  }
  add(x) {
    const q = this.q;
    const n = this.qn;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = q[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        q[i++] = lo;
      x = hi;
    }
    if (i === q.length) {
      const grown = new Float64Array(q.length * 2);
      grown.set(q);
      this.q = grown;
    }
    this.q[i] = x;
    this.qn = i + 1;
  }
  round() {
    const p = this.q;
    let n = this.qn;
    if (n === 0)
      return 0;
    let hi = p[--n];
    while (n > 0) {
      const x = hi;
      const y = p[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && p[n - 1] < 0 || lo > 0 && p[n - 1] > 0)) {
          const y2 = lo * 2;
          const x2 = hi + y2;
          if (y2 === x2 - hi)
            hi = x2;
        }
        break;
      }
    }
    return hi;
  }
  /** The sum with `x` on this bar (an na value keeps the previous sum) */
  step(x) {
    const len = this.len;
    this.stepped = len >= 1;
    if (!this.stepped)
      return NaN;
    if (x === void 0 || x === null || !Number.isFinite(x)) {
      this.pending = NaN;
      this.next = this.last;
      return this.last;
    }
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    const p = this.p;
    const q = this.q;
    for (let k = 0; k < this.pn; k++)
      q[k] = p[k];
    this.qn = this.pn;
    const count = this.values.length;
    if (count >= len)
      this.add(-this.values[count - len]);
    this.add(x);
    this.pending = x;
    this.next = count + 1 >= len ? this.round() : NaN;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (Number.isNaN(this.pending))
      return;
    this.values.push(this.pending);
    const p = this.p;
    this.p = this.q;
    this.pn = this.qn;
    this.q = p;
  }
};
var ExactSma = class {
  sum;
  len;
  constructor(length) {
    taStep.sma().step(NaN, length);
    this.sum = new ExactSum(length);
    this.len = Math.floor(length);
  }
  step(x) {
    return this.sum.step(x) / this.len;
  }
  commit() {
    this.sum.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const triangleOffset = 6;
  const circleOffset = 2;
  const ma1PeakTransp = 55;
  const masGradientTransp = 30;
  const lb = cfg.pivotLength;
  const remap = (val, inMin, inMax, outMin, outMax) => outMin + (val - inMin) * (outMax - outMin) / (inMax - inMin);
  const pineRound = (x) => Math.sign(x) * Math.round(Math.abs(x));
  const obColor = (m1) => {
    if (!cfg.useDynamicLevels)
      return cfg.colOB;
    const rawDist = cfg.overbought - m1;
    const clamped = Math.max(0, Math.min(rawDist, cfg.overbought));
    return String(color.new(cfg.colOB, pineRound(remap(clamped, 0, cfg.overbought, cfg.maxTransp, cfg.minTransp))));
  };
  const osColor = (m1) => {
    if (!cfg.useDynamicLevels)
      return cfg.colOS;
    const rawDist = m1 - cfg.oversold;
    const clamped = Math.max(0, Math.min(rawDist, -cfg.oversold));
    return String(color.new(cfg.colOS, pineRound(remap(clamped, 0, -cfg.oversold, cfg.maxTransp, cfg.minTransp))));
  };
  const cBullPeak = String(color.new(cfg.colBullMain, ma1PeakTransp));
  const cBearPeak = String(color.new(cfg.colBearMain, ma1PeakTransp));
  const cBullZero = String(color.new(cfg.colBullMain, 100));
  const cBearZero = String(color.new(cfg.colBearMain, 100));
  const histBull = String(color.new(cfg.colBullMain, 60));
  const histBear = String(color.new(cfg.colBearMain, 60));
  const noDiv = String(color.new(color.white, 100));
  const bullLabel = String(color.new(cfg.bullDivColor, 40));
  const bearLabel = String(color.new(cfg.bearDivColor, 40));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const gradient = () => ({ topValue: [], bottomValue: [], topColor: [], bottomColor: [] });
  return {
    init() {
      const s = {
        midStep: new ExactSma(cfg.length),
        rangeStep: new ExactSma(cfg.length),
        bodyStep: new ExactSma(cfg.length),
        ema1: taStep.ema(cfg.smoothLen1),
        ema2: taStep.ema(cfg.smoothLen2),
        sma1: new ExactSma(cfg.maLen1),
        sma2: new ExactSma(cfg.maLen2),
        ph: new PivotStep(lb, lb, true),
        pl: new PivotStep(lb, lb, false),
        ma1: [],
        ma2: [],
        hist: [],
        plots: Array.from({ length: 8 }, () => []),
        bullLine: [],
        bearLine: [],
        trendColors: [],
        gradTop: gradient(),
        gradBottom: gradient(),
        plOsc: [],
        plLow: [],
        phOsc: [],
        phHigh: [],
        markers: [],
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: { trendUp: true },
        lists: [],
        series: []
      };
      s.steps = [s.midStep, s.rangeStep, s.bodyStep, s.ema1, s.ema2, s.sma1, s.sma2, s.ph, s.pl];
      s.lists = [s.plOsc, s.plLow, s.phOsc, s.phHigh, s.markers, ...s.times];
      const g = (x) => [x.topValue, x.bottomValue, x.topColor, x.bottomColor];
      s.series = [s.ma1, s.ma2, s.hist, ...s.plots, s.trendColors, ...g(s.gradTop), ...g(s.gradBottom), ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const t = b.time;
      const midSma = s.midStep.step((b.high + b.low) / 2);
      const avgRange = s.rangeStep.step(b.high - b.low);
      const avgBody = s.bodyStep.step(Math.abs(b.close - b.open));
      const off = avgRange * cfg.scale / 100 * (1 + avgBody / Math.max(avgRange, 1e-10));
      const upperBand = midSma + off;
      const lowerBand = midSma - off;
      const bandWidth = Math.max(upperBand - lowerBand, 1e-10);
      const rawBaseOsc = 100 * (b.close - lowerBand) / bandWidth - 50;
      const osc = Math.max(Math.min(rawBaseOsc, 100), -100);
      const m1 = s.sma1.step(s.ema1.step(osc));
      const m2 = s.sma2.step(s.ema2.step(osc));
      const h = m1 - m2;
      const ma1 = s.ma1;
      const ma2 = s.ma2;
      ma1[i] = m1;
      ma2[i] = m2;
      s.hist[i] = h;
      const up = i > 0 && m1 > m2 && ma1[i - 1] <= ma2[i - 1];
      const down = i > 0 && m1 < m2 && ma1[i - 1] >= ma2[i - 1];
      const crossoverLevel = (lvl) => i > 0 && m1 > lvl && ma1[i - 1] <= lvl;
      const crossunderLevel = (lvl) => i > 0 && m1 < lvl && ma1[i - 1] >= lvl;
      const o = i - lb >= 0 ? ma1[i - lb] : NaN;
      let plFound = false;
      let phFound = false;
      let bullCond = false;
      let bearCond = false;
      if (cfg.showDivergence) {
        const lowLb = i - lb >= 0 ? bars[i - lb].low : NaN;
        const highLb = i - lb >= 0 ? bars[i - lb].high : NaN;
        plFound = !isNaN(s.pl.step(i, m1));
        if (plFound) {
          s.plOsc.push(o);
          s.plLow.push(lowLb);
        }
        const vwPlOsc = s.plOsc.length >= 2 ? s.plOsc[s.plOsc.length - 2] : NaN;
        const vwPlLow = s.plLow.length >= 2 ? s.plLow[s.plLow.length - 2] : NaN;
        bullCond = lt(lowLb, vwPlLow) && gt(o, vwPlOsc) && plFound;
        phFound = !isNaN(s.ph.step(i, m1));
        if (phFound) {
          s.phOsc.push(o);
          s.phHigh.push(highLb);
        }
        const vwPhOsc = s.phOsc.length >= 2 ? s.phOsc[s.phOsc.length - 2] : NaN;
        const vwPhHigh = s.phHigh.length >= 2 ? s.phHigh[s.phHigh.length - 2] : NaN;
        bearCond = gt(highLb, vwPhHigh) && lt(o, vwPhOsc) && phFound;
      }
      if (up)
        v.trendUp = true;
      if (down)
        v.trendUp = false;
      const trendColor = v.trendUp ? cfg.colBullMain : cfg.colBearMain;
      s.trendColors[i] = String(color.new(trendColor, masGradientTransp));
      const p = s.plots;
      p[0][i] = { time: t, value: cfg.useDynamicLevels ? cfg.overbought : NaN, color: obColor(m1) };
      p[1][i] = { time: t, value: cfg.useDynamicLevels ? cfg.oversold : NaN, color: osColor(m1) };
      p[2][i] = { time: t, value: fin(m1), color: trendColor };
      p[3][i] = { time: t, value: fin(m2), color: trendColor };
      p[4][i] = { time: t, value: fin(m1) };
      p[5][i] = { time: t, value: fin(m2) };
      p[6][i] = { time: t, value: 0 };
      p[7][i] = { time: t, value: fin(h), color: ge(h, 0) ? histBull : histBear };
      const pos = gt(m1, 0);
      const neg = lt(m1, 0);
      const gT = s.gradTop;
      const gB = s.gradBottom;
      gT.topValue[i] = pos ? m1 : NaN;
      gT.bottomValue[i] = pos ? 0 : NaN;
      gT.topColor[i] = pos ? cBullPeak : null;
      gT.bottomColor[i] = pos ? cBullZero : null;
      gB.topValue[i] = neg ? 0 : NaN;
      gB.bottomValue[i] = neg ? m1 : NaN;
      gB.topColor[i] = neg ? cBearZero : null;
      gB.bottomColor[i] = neg ? cBearPeak : null;
      const h1 = i >= 1 ? s.hist[i - 1] : NaN;
      const h2 = i >= 2 ? s.hist[i - 2] : NaN;
      const histTurnDown = lt(h, h1) && gt(h1, h2) && gt(h1, cfg.histPeakUpper);
      const histTurnUp = gt(h, h1) && lt(h1, h2) && lt(h1, cfg.histPeakLower);
      if (histTurnDown && !isNaN(h)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: h, shape: "diamond", color: cfg.colBearMain, size: "tiny", id: "shape0" });
      }
      if (histTurnUp && !isNaN(h)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: h, shape: "diamond", color: cfg.colBullMain, size: "tiny", id: "shape1" });
      }
      const longSignal = crossoverLevel(cfg.oversold);
      const shortSignal = crossunderLevel(cfg.overbought);
      if (longSignal) {
        s.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: cfg.oversold - triangleOffset,
          shape: "triangleUp",
          color: cfg.colBullMain,
          size: "tiny",
          id: "shape2"
        });
      }
      if (shortSignal) {
        s.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: cfg.overbought + triangleOffset,
          shape: "triangleDown",
          color: cfg.colBearMain,
          size: "tiny",
          id: "shape3"
        });
      }
      const bullCrossSignal = up && ge(m1, cfg.bullCircleLower) && le(m1, cfg.bullCircleUpper);
      const bearCrossSignal = down && ge(m1, cfg.bearCircleLower) && le(m1, cfg.bearCircleUpper);
      if (bullCrossSignal) {
        s.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: cfg.oversold - circleOffset,
          shape: "circle",
          color: cfg.colBullMain,
          size: "tiny",
          id: "shape4"
        });
      }
      if (bearCrossSignal) {
        s.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: cfg.overbought + circleOffset,
          shape: "circle",
          color: cfg.colBearMain,
          size: "tiny",
          id: "shape5"
        });
      }
      const f = s.flags;
      f[0][i] = longSignal;
      f[1][i] = shortSignal;
      f[2][i] = bullCrossSignal;
      f[3][i] = bearCrossSignal;
      f[4][i] = histTurnUp;
      f[5][i] = histTurnDown;
      f[6][i] = cfg.showDivergence && bullCond;
      f[7][i] = cfg.showDivergence && bearCond;
      for (let k = 0; k < 8; k++)
        if (f[k][i])
          s.times[k].push(t);
      if (i - lb >= 0) {
        const tp = bars[i - lb].time;
        s.bullLine[i - lb] = {
          time: tp,
          value: cfg.showDivergence && plFound ? fin(o) : NaN,
          color: bullCond ? cfg.bullDivColor : noDiv
        };
        s.bearLine[i - lb] = {
          time: tp,
          value: cfg.showDivergence && phFound ? fin(o) : NaN,
          color: bearCond ? cfg.bearDivColor : noDiv
        };
        if (cfg.showDivergence && bullCond && !isNaN(o)) {
          s.markers.push({
            time: tp,
            position: "atPriceBottom",
            price: o,
            shape: "labelUp",
            color: bullLabel,
            text: "Bull Div",
            textColor: cfg.divTextColor,
            size: "tiny",
            id: "shape6"
          });
        }
        if (cfg.showDivergence && bearCond && !isNaN(o)) {
          s.markers.push({
            time: tp,
            position: "atPriceTop",
            price: o,
            shape: "labelDown",
            color: bearLabel,
            text: "Bear Div",
            textColor: cfg.divTextColor,
            size: "tiny",
            id: "shape7"
          });
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      const shifted = Math.max(0, n - lb);
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      plots.plot8 = s.bullLine.slice(0, shifted);
      plots.plot9 = s.bearLine.slice(0, shifted);
      const g = (x) => ({
        topValue: x.topValue.slice(),
        bottomValue: x.bottomValue.slice(),
        topColor: x.topColor.slice(),
        bottomColor: x.bottomColor.slice()
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [{ value: 0, options: { title: "Zero", color: color.gray, linestyle: "dashed" } }],
        fills: [
          // fill(pMA1, pZero, top_value = ma1 > 0 ? ma1 : na, bottom_value = ma1 > 0 ? 0 : na, c_bull_peak -> c_bull_zero)
          { plot1: "plot4", plot2: "plot6", gradient: g(s.gradTop) },
          // fill(pZero, pMA1, top_value = ma1 < 0 ? 0 : na, bottom_value = ma1 < 0 ? ma1 : na, c_bear_zero -> c_bear_peak)
          { plot1: "plot6", plot2: "plot4", gradient: g(s.gradBottom) },
          // fill(pMA1, pMA2, color.new(trendUp ? colBullMain : colBearMain, 30))
          { plot1: "plot4", plot2: "plot5", colors: s.trendColors.slice() }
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
var alertConditions = [
  { id: "alert0", title: "Long Signal", message: "VCO Long Signal \u2013 MA1 crossed above Oversold" },
  { id: "alert1", title: "Short Signal", message: "VCO Short Signal \u2013 MA1 crossed below Overbought" },
  { id: "alert2", title: "Bull Cross (Range Filter)", message: "VCO Bull Cross \u2013 MA1 crossed above MA2 in bull range" },
  { id: "alert3", title: "Bear Cross (Range Filter)", message: "VCO Bear Cross \u2013 MA1 crossed below MA2 in bear range" },
  { id: "alert4", title: "Histogram Peak Up", message: "VCO Histogram turned UP (bullish wave turn)" },
  { id: "alert5", title: "Histogram Peak Down", message: "VCO Histogram turned DOWN (bearish wave turn)" },
  { id: "alert6", title: "Bullish Divergence", message: "VCO Bullish Divergence detected on MA1" },
  { id: "alert7", title: "Bearish Divergence", message: "VCO Bearish Divergence detected on MA1" }
];
var VcoFusion = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  alertConditions
};
export {
  VcoFusion,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
