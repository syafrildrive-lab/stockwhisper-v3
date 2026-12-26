import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-adaptive-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  bullishColor: "#2b62fa",
  bearishColor: "#ce9851",
  signalCooldownBars: 10,
  signalMinChange: 1.5,
  baseLength: 14,
  adaptiveSpeed: 0.1,
  lookbackPeriod: 150,
  ensembleSize: 5
};
var inputConfig = [
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#2b62fa", group: "Colors" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ce9851", group: "Colors" },
  { id: "signalCooldownBars", type: "int", title: "Signal Cooldown (bars)", defval: 10, min: 1, max: 50, group: "Signal Settings" },
  { id: "signalMinChange", type: "float", title: "Min Change For New Signal", defval: 1.5, min: 0.5, max: 3, step: 0.1, group: "Signal Settings" },
  { id: "baseLength", type: "int", title: "Base Length", defval: 14, min: 2, group: "AI Core" },
  { id: "adaptiveSpeed", type: "float", title: "Adaptive Speed", defval: 0.1, min: 0.01, max: 0.3, step: 0.01, group: "AI Core" },
  { id: "lookbackPeriod", type: "int", title: "Learning Lookback Period", defval: 150, min: 10, group: "AI Core" },
  { id: "ensembleSize", type: "int", title: "Ensemble Size", defval: 5, min: 2, max: 5, group: "AI Core" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Range Fill Level", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Lower Range Fill Level", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Zero Fill Level", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "AI Oscillator", color: "#2b62fa", lineWidth: 2 },
  { id: "plot4", title: "zero Line", color: String(color.new(color.gray, 100)), lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 6, title: "Upper Range", color: String(color.new(color.gray, 70)), linestyle: "dotted" },
  { id: "hline_lower", price: -6, title: "Lower Range", color: String(color.new(color.gray, 70)), linestyle: "dotted" },
  { id: "hline_zero", price: 0, title: "Zero Line", color: String(color.new(color.gray, 50)), linestyle: "dashed" }
];
var metadata = {
  title: "AI Adaptive Oscillator [PhenLabs]",
  shortTitle: "PhenLabs - AIAO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var WindowExtreme = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
    this.zero = lowest ? -0 : 0;
  }
  vals = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  /** Preferred zeros in the queue */
  zeros = 0;
  pending = NaN;
  stepped = false;
  len;
  zero;
  beats(a, b) {
    return this.lowest ? a < b : a > b;
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (this.bars < this.len - 1 || total === 0)
      return NaN;
    let h = this.head;
    let z = this.zeros;
    if (h < this.ids.length && this.ids[h] < total - this.len) {
      if (Object.is(this.vals[h], this.zero))
        z--;
      h++;
    }
    const has = h < this.ids.length;
    let best;
    if (own) {
      best = has && !this.beats(value, this.vals[h]) ? this.vals[h] : value;
      if (Object.is(value, this.zero))
        z++;
    } else {
      best = this.vals[h];
    }
    return best === 0 && z > 0 ? this.zero : best;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    while (this.ids.length > this.head && this.beats(v, this.vals[this.vals.length - 1])) {
      if (Object.is(this.vals.pop(), this.zero))
        this.zeros--;
      this.ids.pop();
    }
    this.vals.push(v);
    this.ids.push(this.kept);
    if (Object.is(v, this.zero))
      this.zeros++;
    this.kept++;
    while (this.head < this.ids.length && this.ids[this.head] < this.kept - this.len) {
      if (Object.is(this.vals[this.head], this.zero))
        this.zeros--;
      this.head++;
    }
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals.splice(0, this.head);
      this.ids.splice(0, this.head);
      this.head = 0;
    }
  }
};
var CciWindow = class {
  mean = taStep.sma();
  values = [];
  last = 0;
  next = 0;
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    this.next = this.last;
    this.pending = value;
    const len = this.len;
    const mean = this.mean.step(value, len);
    const h = this.values;
    const n = h.length;
    if (Number.isNaN(mean) || n < len - 1)
      return NaN;
    let sum = 0;
    for (let k = 0; k < len; k++)
      sum += Math.abs((k === 0 ? value : h[n - k]) - mean);
    const d = sum / len;
    if (Number.isNaN(d))
      return NaN;
    if (!(Math.abs(d) <= 1e-10))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.baseLength;
  const lookback = cfg.lookbackPeriod;
  const ens = cfg.ensembleSize;
  const size = 3 + (ens >= 4 ? 1 : 0) + (ens >= 5 ? 1 : 0);
  const used = Math.min(ens, size);
  const white = color.white;
  const texts = ["", " ", "+", "++"];
  const bullIds = ["", "shape2", "shape1", "shape0"];
  const bearIds = ["", "shape5", "shape4", "shape3"];
  const gray100 = String(color.new(color.gray, 100));
  const bear95 = String(color.new(cfg.bearishColor, 95));
  const bear30 = String(color.new(cfg.bearishColor, 30));
  const bull95 = String(color.new(cfg.bullishColor, 95));
  const bull30 = String(color.new(cfg.bullishColor, 30));
  const bull85 = String(color.new(cfg.bullishColor, 85));
  const bear85 = String(color.new(cfg.bearishColor, 85));
  const score = [0, 0, 0, 0, 0];
  const osc = [0, 0, 0, 0, 0];
  const confidence = (isSignal, bullish, scoreAvg, vf, lowerThreshold, upperThreshold) => {
    if (!isSignal)
      return 0;
    let agreement = 0;
    for (let k = 0; k < used; k++) {
      if (bullish && gt(osc[k], 0) || !bullish && lt(osc[k], 0))
        agreement = agreement + 1;
    }
    const agreementScore = agreement / ens;
    let strength = bullish ? Math.abs(vf / lowerThreshold) : Math.abs(vf / upperThreshold);
    strength = Math.min(strength, 1.5);
    const conf = scoreAvg * 0.5 + agreementScore * 0.3 + strength * 0.2;
    return ge(conf, 0.8) ? 3 : ge(conf, 0.6) ? 2 : 1;
  };
  return {
    init() {
      const fastLength = Math.round(len * 0.5);
      const s = {
        rsi: taStep.rsi(len),
        cci: new CciWindow(len),
        stoch: taStep.stoch(len),
        emaFast: taStep.ema(fastLength),
        emaSlow: taStep.ema(len),
        macdSignal: taStep.ema(Math.round(len * 0.3)),
        atr: taStep.atr(len),
        change: taStep.change(len),
        volSma: taStep.sma(),
        vmStdev: taStep.stdev(),
        atrSma: taStep.sma(),
        highestVf: new WindowExtreme(false, lookback),
        lowestVf: new WindowExtreme(true, lookback),
        oscs: [[], [], [], [], []],
        hits: [[], [], [], [], []],
        vf: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        upperTop: [],
        lowerBottom: [],
        bullTop: [],
        bullBottom: [],
        bearTop: [],
        bearBottom: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        lists: [],
        series: [],
        vars: {
          prevAi: NaN,
          correct: [0, 0, 0, 0, 0],
          lastBullishLevel: NaN,
          lastBearishLevel: NaN,
          barsSinceLastBullish: 999,
          barsSinceLastBearish: 999
        }
      };
      s.steps = [
        s.rsi,
        s.cci,
        s.stoch,
        s.emaFast,
        s.emaSlow,
        s.macdSignal,
        s.atr,
        s.change,
        s.volSma,
        s.vmStdev,
        s.atrSma,
        s.highestVf,
        s.lowestVf
      ];
      s.lists = [s.markers, ...s.times];
      s.series = [
        ...s.oscs,
        ...s.hits,
        s.vf,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.plot4,
        s.upperTop,
        s.lowerBottom,
        s.bullTop,
        s.bullBottom,
        s.bearTop,
        s.bearBottom,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const volume = b.volume ?? NaN;
      const rsiOsc = (s.rsi.step(close) - 50) / 50;
      const cciOsc = s.cci.step(close) / 200;
      const stochOsc = (s.stoch.step(close, b.high, b.low) - 50) / 50;
      const macdLine = s.emaFast.step(close) - s.emaSlow.step(close);
      const macdSignal = s.macdSignal.step(macdLine);
      const atr = s.atr.step(b.high, b.low, close);
      const macdOsc = (macdLine - macdSignal) / atr;
      const volumeMomentum = s.change.step(close) * volume / s.volSma.step(volume, len);
      const volumeOsc = volumeMomentum / s.vmStdev.step(volumeMomentum, len);
      s.oscs[0][i] = rsiOsc;
      s.oscs[1][i] = cciOsc;
      s.oscs[2][i] = stochOsc;
      s.oscs[3][i] = macdOsc;
      s.oscs[4][i] = volumeOsc;
      const pc = i > 0 ? close - bars[i - 1].close : NaN;
      for (let k = 0; k < 5; k++) {
        let hit = 0;
        if (i > 0) {
          const sp = s.oscs[k][i - 1];
          hit = gt(sp, 0) && gt(pc, 0) || lt(sp, 0) && lt(pc, 0) ? 1 : 0;
        }
        s.hits[k][i] = hit;
        v.correct[k] += hit;
        if (i - lookback >= 0)
          v.correct[k] -= s.hits[k][i - lookback];
      }
      for (let k = 0; k < 5; k++) {
        score[k] = v.correct[k] / lookback;
        osc[k] = s.oscs[k][i];
      }
      let totalScore = 0;
      for (let k = 0; k < size; k++)
        totalScore += score[k];
      totalScore = Math.max(totalScore, 1e-3);
      let ai = 0;
      for (let k = 0; k < used; k++)
        ai = ai + osc[k] * (score[k] / totalScore);
      const volatility = atr / s.atrSma.step(atr, len * 5);
      const alpha = Math.min(0.9, Math.max(0.1, cfg.adaptiveSpeed * volatility));
      ai = ai * alpha + (Number.isFinite(v.prevAi) ? v.prevAi : 0) * (1 - alpha);
      v.prevAi = ai;
      const vf = ai * 6;
      s.vf[i] = vf;
      const upperThreshold = Math.min(6, s.highestVf.step(vf) * 0.8);
      const lowerThreshold = Math.max(-6, s.lowestVf.step(vf) * 0.8);
      v.barsSinceLastBullish = v.barsSinceLastBullish + 1;
      v.barsSinceLastBearish = v.barsSinceLastBearish + 1;
      const v1 = i >= 1 ? s.vf[i - 1] : NaN;
      const v2 = i >= 2 ? s.vf[i - 2] : NaN;
      const bullishPattern = lt(vf, lowerThreshold) && gt(vf, v1) && lt(v1, v2);
      const bearishPattern = gt(vf, upperThreshold) && lt(vf, v1) && gt(v1, v2);
      const bullishSignal = bullishPattern && v.barsSinceLastBullish >= cfg.signalCooldownBars && (isNaN(v.lastBullishLevel) || ge(Math.abs(vf - v.lastBullishLevel), cfg.signalMinChange));
      const bearishSignal = bearishPattern && v.barsSinceLastBearish >= cfg.signalCooldownBars && (isNaN(v.lastBearishLevel) || ge(Math.abs(vf - v.lastBearishLevel), cfg.signalMinChange));
      if (bullishSignal) {
        v.lastBullishLevel = vf;
        v.barsSinceLastBullish = 0;
      }
      if (bearishSignal) {
        v.lastBearishLevel = vf;
        v.barsSinceLastBearish = 0;
      }
      const avgScore = (score[0] + score[1] + score[2] + (ens >= 4 ? score[3] : 0) + (ens >= 5 ? score[4] : 0)) / ens;
      const bullC = confidence(bullishSignal, true, avgScore, vf, lowerThreshold, upperThreshold);
      const bearC = confidence(bearishSignal, false, avgScore, vf, lowerThreshold, upperThreshold);
      if (bullishSignal && !isNaN(vf)) {
        s.markers.push({
          id: bullIds[bullC],
          time: b.time,
          position: "atPriceBottom",
          price: vf,
          shape: "labelUp",
          color: cfg.bullishColor,
          text: texts[bullC],
          textColor: white,
          size: "small"
        });
      }
      if (bearishSignal && !isNaN(vf)) {
        s.markers.push({
          id: bearIds[bearC],
          time: b.time,
          position: "atPriceTop",
          price: vf,
          shape: "labelDown",
          color: cfg.bearishColor,
          text: texts[bearC],
          textColor: white,
          size: "small"
        });
      }
      const t = b.time;
      const pos = gt(vf, 0);
      const neg = lt(vf, 0);
      s.plot0[i] = { time: t, value: 6 };
      s.plot1[i] = { time: t, value: -6 };
      s.plot2[i] = { time: t, value: 0 };
      s.plot3[i] = { time: t, value: Number.isFinite(vf) ? vf : NaN, color: pos ? cfg.bullishColor : cfg.bearishColor };
      s.plot4[i] = { time: t, value: 0, color: gray100 };
      s.upperTop[i] = String(color.from_gradient(vf, -6, 6, bear95, bear30));
      s.lowerBottom[i] = String(color.from_gradient(-vf, -6, 6, bull95, bull30));
      s.bullTop[i] = pos ? bull85 : null;
      s.bullBottom[i] = pos ? cfg.bullishColor : null;
      s.bearTop[i] = neg ? cfg.bearishColor : null;
      s.bearBottom[i] = neg ? bear85 : null;
      const cross = vf > 0 && v1 <= 0 || vf < 0 && v1 >= 0;
      s.flags[0][i] = cross;
      s.flags[1][i] = bullishSignal;
      s.flags[2][i] = bearishSignal;
      if (cross)
        s.times[0].push(t);
      if (bullishSignal)
        s.times[1].push(t);
      if (bearishSignal)
        s.times[2].push(t);
    },
    copyVars: (v) => ({ ...v, correct: v.correct.slice() }),
    result(s, bars) {
      const n = bars.length;
      const full = (x) => new Array(n).fill(x);
      const nulls = () => new Array(n).fill(null);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        hlines: [
          { value: 6, options: { title: "Upper Range", color: String(color.new(color.gray, 70)), linestyle: "dotted" } },
          { value: -6, options: { title: "Lower Range", color: String(color.new(color.gray, 70)), linestyle: "dotted" } },
          { value: 0, options: { title: "Zero Line", color: String(color.new(color.gray, 50)), linestyle: "dashed" } }
        ],
        fills: [
          // fill(z, f, top_value = 6, bottom_value = 3, bottom_color = na,
          //      top_color = color.from_gradient(vf, -6, 6, color.new(bearishColor, 95), color.new(bearishColor, 30)))
          {
            plot1: "plot2",
            plot2: "plot0",
            options: { title: "Upper Zone" },
            gradient: { topValue: full(6), bottomValue: full(3), topColor: s.upperTop.slice(), bottomColor: nulls() }
          },
          // fill(z, negf, top_value = -3, bottom_value = -6, top_color = na,
          //      bottom_color = color.from_gradient(-vf, -6, 6, color.new(bullishColor, 95), color.new(bullishColor, 30)))
          {
            plot1: "plot2",
            plot2: "plot1",
            options: { title: "Lower Zone" },
            gradient: { topValue: full(-3), bottomValue: full(-6), topColor: nulls(), bottomColor: s.lowerBottom.slice() }
          },
          // fill(p1, v1, level, vf, vf > 0 ? color.new(bullishColor, 85) : na, vf > 0 ? bullishColor : na)
          {
            plot1: "plot4",
            plot2: "plot3",
            options: { title: "Bullish Area" },
            gradient: { topValue: full(0), bottomValue: s.vf.slice(), topColor: s.bullTop.slice(), bottomColor: s.bullBottom.slice() }
          },
          // fill(p1, v1, vf, -level, vf < 0 ? bearishColor : na, vf < 0 ? color.new(bearishColor, 85) : na)
          {
            plot1: "plot4",
            plot2: "plot3",
            options: { title: "Bearish Area" },
            gradient: { topValue: s.vf.slice(), bottomValue: full(0), topColor: s.bearTop.slice(), bottomColor: s.bearBottom.slice() }
          }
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
  { id: "alert0", title: "AI Oscillator Zero Line Cross", message: "AI Oscillator crossed the zero line" },
  { id: "alert1", title: "AI Oscillator Bullish Signal", message: "AI Oscillator shows potential bullish move" },
  { id: "alert2", title: "AI Oscillator Bearish Signal", message: "AI Oscillator shows potential bearish move" }
];
var AiAdaptiveOscillator = {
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
  AiAdaptiveOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
