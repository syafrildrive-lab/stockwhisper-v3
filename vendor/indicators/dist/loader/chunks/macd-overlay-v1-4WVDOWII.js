import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-overlay-v1.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  calcMode: "Classic",
  showSignals: true,
  gateByWeak: true,
  expansionOnlyOn: true,
  weakSensitivity: "Auto",
  showRibbon: true,
  showBarTint: true,
  showWeakMk: true,
  weakOnlyOnSignals: false,
  showChannel: false,
  channelK: 0.75,
  stylePreset: "Normal",
  fastLen: 12,
  slowLen: 26,
  sigLen: 9,
  src: "close",
  maType: "EMA",
  sigType: "EMA",
  vwapSrc: "hlc3",
  vwapFastL: 12,
  vwapSlowL: 26
};
var inputConfig = [
  { id: "calcMode", type: "string", title: "Calculation Mode", defval: "Classic", options: ["Classic", "VW", "Compare"], group: "Mode" },
  { id: "showSignals", type: "bool", title: "Show Signal Cross Markers", defval: true, group: "Signals" },
  { id: "gateByWeak", type: "bool", title: "Gate triangles by Weakness", defval: true, group: "Signals" },
  { id: "expansionOnlyOn", type: "bool", title: "Expansion-Only (Impulse/Squeeze)", defval: true, group: "Signals" },
  { id: "weakSensitivity", type: "string", title: "Sensitivity", defval: "Auto", options: ["Off", "Auto", "Strict"], group: "Weakness" },
  { id: "showRibbon", type: "bool", title: "Show Ribbon (Fast vs Slow)", defval: true, group: "Display" },
  { id: "showBarTint", type: "bool", title: "Show Candle Tint", defval: true, group: "Display" },
  { id: "showWeakMk", type: "bool", title: "Show Weakness Markers", defval: true, group: "Display" },
  { id: "weakOnlyOnSignals", type: "bool", title: "Only evaluate Weakness on signal bars", defval: false, group: "Advanced" },
  { id: "showChannel", type: "bool", title: "Show Channel (k \xD7 |MACD| of primary)", defval: false, group: "Advanced" },
  { id: "channelK", type: "float", title: "Channel Multiplier k", defval: 0.75, step: 0.05, min: 0, group: "Advanced" },
  { id: "stylePreset", type: "string", title: "Style Preset", defval: "Normal", options: ["Subtle", "Normal", "Bold"], group: "Advanced" },
  { id: "fastLen", type: "int", title: "Fast Length", defval: 12, min: 1, group: "Classic MACD" },
  { id: "slowLen", type: "int", title: "Slow Length", defval: 26, min: 1, group: "Classic MACD" },
  { id: "sigLen", type: "int", title: "Signal Smoothing", defval: 9, min: 1, group: "Classic MACD" },
  { id: "src", type: "source", title: "Source (Classic)", defval: "close", group: "Classic MACD" },
  { id: "maType", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"], group: "Classic MACD" },
  { id: "sigType", type: "string", title: "Signal Line MA Type", defval: "EMA", options: ["SMA", "EMA"], group: "Classic MACD" },
  { id: "vwapSrc", type: "source", title: "VWAP Source", defval: "hlc3", group: "Rolling VWAP (value baseline)" },
  { id: "vwapFastL", type: "int", title: "RVWAP Fast Length", defval: 12, min: 2, group: "Rolling VWAP (value baseline)" },
  { id: "vwapSlowL", type: "int", title: "RVWAP Slow Length", defval: 26, min: 2, group: "Rolling VWAP (value baseline)" }
];
var BULL_BASE = String(color.rgb(38, 166, 154));
var BEAR_BASE = String(color.rgb(255, 82, 82));
var GHOST_TEAL = String(color.new(color.teal, 0));
var GHOST_PINK = String(color.new(color.fuchsia, 0));
var NOTE_DOT = String(color.new(color.gray, 0));
var FAST_COL = String(color.new(color.aqua, 0));
var SLOW_COL = String(color.new(color.orange, 0));
var plotConfig = [
  { id: "plot0", title: "Primary Fast", color: FAST_COL, lineWidth: 1 },
  { id: "plot1", title: "Primary Slow", color: SLOW_COL, lineWidth: 1 },
  { id: "plot2", title: "Ghost Fast (VW-MACD)", color: GHOST_TEAL, lineWidth: 1 },
  { id: "plot3", title: "Ghost Slow (VW-MACD)", color: GHOST_PINK, lineWidth: 1 },
  { id: "plot4", title: "Channel Upper", color: NOTE_DOT, lineWidth: 1 },
  { id: "plot5", title: "Channel Lower", color: NOTE_DOT, lineWidth: 1 }
];
var metadata = {
  title: "MACD Overlay v1 [JopAlgo]",
  shortTitle: "MACDOV1",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var PRESETS = {
  Subtle: { fillStrongTr: 80, fillWeakTr: 92, barExpTr: 90, barConTr: 94, ghostAlpha: 85, weakFadeTr: 70 },
  Bold: { fillStrongTr: 60, fillWeakTr: 78, barExpTr: 75, barConTr: 88, ghostAlpha: 80, weakFadeTr: 40 },
  Normal: { fillStrongTr: 70, fillWeakTr: 88, barExpTr: 85, barConTr: 92, ghostAlpha: 85, weakFadeTr: 60 }
};
var WindowSum = class {
  p = new Float64Array(16);
  n = 0;
  q = new Float64Array(16);
  qn = 0;
  values = [];
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    this.len = Math.floor(length);
  }
  /** Adds x to the partials q (count qn), exactly */
  add(x) {
    let q = this.q;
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
      this.q = q = grown;
    }
    q[i] = x;
    this.qn = i + 1;
  }
  /** The exact sum of the partials q rounded once (round half to even) */
  round() {
    const q = this.q;
    let n = this.qn;
    if (n === 0)
      return 0;
    let hi = q[--n];
    while (n > 0) {
      const x = hi;
      const y = q[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && q[n - 1] < 0 || lo > 0 && q[n - 1] > 0)) {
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
  /** The sum with `value` (na: the sum of the earlier values), NaN before `length` values */
  step(value) {
    this.stepped = true;
    this.pending = value;
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    this.q.set(this.p.subarray(0, this.n));
    this.qn = this.n;
    const count = this.values.length;
    if (!Number.isFinite(value))
      return count > 0 && count >= this.len ? this.round() : NaN;
    if (count >= this.len)
      this.add(-this.values[count - this.len]);
    this.add(value);
    return count + 1 >= this.len ? this.round() : NaN;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    if (!Number.isFinite(this.pending))
      return;
    const p = this.p;
    this.p = this.q;
    this.n = this.qn;
    this.q = p;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
var WindowSma = class {
  sum;
  len;
  constructor(length) {
    this.sum = new WindowSum(length);
    this.len = Math.floor(length);
  }
  step(value) {
    return this.sum.step(value) / this.len;
  }
  commit() {
    this.sum.commit();
  }
};
var WindowStdev = class {
  sums;
  squares;
  len;
  constructor(length) {
    this.sums = new WindowSum(length);
    this.squares = new WindowSum(length);
    this.len = Math.floor(length);
  }
  step(value) {
    const len = this.len;
    const sum = this.sums.step(value);
    const sq = this.squares.step(Number.isFinite(value) ? value * value : NaN);
    if (len <= 0)
      return NaN;
    const mean = sum / len;
    const v = sq / len - mean * mean;
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const style = cfg.stylePreset === "Subtle" ? PRESETS.Subtle : cfg.stylePreset === "Bold" ? PRESETS.Bold : PRESETS.Normal;
  const srcOf = barSource(cfg.src);
  const vwapSrcOf = barSource(cfg.vwapSrc);
  const fMa = (l, type) => {
    return type === "SMA" ? new WindowSma(l) : taStep.ema(l);
  };
  const rvwap = (rv, src, volume, len) => {
    const vm = rv.vol.step(volume);
    const pm = rv.pv.step(src * volume);
    const volSum = isNaN(vm) ? NaN : vm * len;
    const pvSum = isNaN(pm) ? NaN : pm * len;
    return !isNaN(volSum) && Math.abs(volSum) > EPS && !isNaN(pvSum) ? pvSum / volSum : NaN;
  };
  const isCompare = cfg.calcMode === "Compare";
  const classicPrimary = cfg.calcMode === "Classic" || isCompare;
  const useWeak = cfg.weakSensitivity !== "Off";
  const isStrict = cfg.weakSensitivity === "Strict";
  const volLen = 100;
  const fadeUpCol = String(color.new(BULL_BASE, style.weakFadeTr));
  const fadeDownCol = String(color.new(BEAR_BASE, style.weakFadeTr));
  return {
    fullRunReason: () => isBarSource(cfg.src) && isBarSource(cfg.vwapSrc) ? null : "source of another study",
    init() {
      const s = {
        fastMaC: fMa(cfg.fastLen, cfg.maType),
        slowMaC: fMa(cfg.slowLen, cfg.maType),
        signalCMa: fMa(cfg.sigLen, cfg.sigType),
        signalVMa: fMa(cfg.sigLen, cfg.sigType),
        fastRv: { vol: new WindowSma(cfg.vwapFastL), pv: new WindowSma(cfg.vwapFastL) },
        slowRv: { vol: new WindowSma(cfg.vwapSlowL), pv: new WindowSma(cfg.vwapSlowL) },
        atr: taStep.atr(14),
        rvMean: new WindowSma(20),
        means: Array.from({ length: 7 }, () => new WindowSma(volLen)),
        sds: Array.from({ length: 7 }, () => new WindowStdev(volLen)),
        macdP: [],
        signalP: [],
        histP: [],
        isExpanding: [],
        crossUp: [],
        crossDown: [],
        plots: Array.from({ length: 6 }, () => []),
        fillColors: [],
        ghostColors: [],
        barColors: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        lists: [],
        series: [],
        vars: { weakCD: 0 }
      };
      s.steps = [
        s.fastMaC,
        s.slowMaC,
        s.signalCMa,
        s.signalVMa,
        s.fastRv.vol,
        s.fastRv.pv,
        s.slowRv.vol,
        s.slowRv.pv,
        s.atr,
        s.rvMean,
        ...s.means,
        ...s.sds
      ];
      s.lists = [s.barColors, s.markers, ...s.times];
      s.series = [
        s.macdP,
        s.signalP,
        s.histP,
        s.isExpanding,
        s.crossUp,
        s.crossDown,
        ...s.plots,
        s.fillColors,
        s.ghostColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const mean = (k, x) => s.means[k].step(x);
      const sd = (k, x) => s.sds[k].step(x);
      const src = srcOf(b);
      const fastMaC = s.fastMaC.step(src);
      const slowMaC = s.slowMaC.step(src);
      const macdC = fastMaC - slowMaC;
      const signalC = s.signalCMa.step(macdC);
      const vwapSrc = vwapSrcOf(b);
      const fastVW = rvwap(s.fastRv, vwapSrc, volume, cfg.vwapFastL);
      const slowVW = rvwap(s.slowRv, vwapSrc, volume, cfg.vwapSlowL);
      const macdV = fastVW - slowVW;
      const signalV = s.signalVMa.step(macdV);
      const macdP = classicPrimary ? macdC : macdV;
      const signalP = classicPrimary ? signalC : signalV;
      const histP = macdP - signalP;
      const fastP = classicPrimary ? fastMaC : fastVW;
      const slowP = classicPrimary ? slowMaC : slowVW;
      s.macdP[i] = macdP;
      s.signalP[i] = signalP;
      s.histP[i] = histP;
      const isBull = ge(macdP, 0);
      const isExpanding = i > 0 && gt(histP, s.histP[i - 1]);
      s.isExpanding[i] = isExpanding;
      const expFlip = i > 0 ? isExpanding !== s.isExpanding[i - 1] : false;
      const crossUp = i > 0 && macdP > signalP && s.macdP[i - 1] <= s.signalP[i - 1];
      const crossDown = i > 0 && macdP < signalP && s.macdP[i - 1] >= s.signalP[i - 1];
      s.crossUp[i] = crossUp;
      s.crossDown[i] = crossDown;
      const signalProx = crossUp || crossDown || i > 0 && (s.crossUp[i - 1] || s.crossDown[i - 1]);
      const prev = i > 0 && !isNaN(bars[i - 1].close) ? bars[i - 1].close : b.close;
      const tr = max(b.high - b.low, max(Math.abs(b.high - prev), Math.abs(b.low - prev)));
      const atr = s.atr.step(b.high, b.low, b.close);
      const rvMean = s.rvMean.step(volume);
      const rvol = gt(rvMean, 0) ? volume / rvMean : 1;
      const volMean = mean(0, volume);
      const volSd = sd(0, volume);
      const zVol = gt(volSd, 0) ? (volume - volMean) / volSd : 0;
      const bodyEff = gt(tr, 0) ? Math.abs(b.close - b.open) / tr : 0;
      const beMean = mean(1, bodyEff);
      const beSd = sd(1, bodyEff);
      const valueBase = isNaN(slowVW) ? slowMaC : slowVW;
      const distATR = gt(atr, 0) && !isNaN(valueBase) ? Math.abs(b.close - valueBase) / atr : 0;
      const dMean = mean(2, distATR);
      const dSd = sd(2, distATR);
      const rvolMean = mean(3, rvol);
      const rvolSd = sd(3, rvol);
      const atrSafe = gt(atr, 0) ? atr : 1;
      const spreadNorm = gt(atrSafe, 0) ? Math.abs(fastP - slowP) / atrSafe : 0;
      const spreadMean = mean(4, spreadNorm);
      const spreadSd = sd(4, spreadNorm);
      const histDelta = i > 0 ? Math.abs(histP - s.histP[i - 1]) : NaN;
      const hDeltaMean = mean(5, histDelta);
      const hDeltaSd = sd(5, histDelta);
      const burstNorm = gt(atrSafe, 0) ? tr / atrSafe : 0;
      const burstMean = mean(6, burstNorm);
      const burstSd = sd(6, burstNorm);
      const base = isBull ? BULL_BASE : BEAR_BASE;
      s.fillColors[i] = cfg.showRibbon ? String(color.new(base, isExpanding ? style.fillStrongTr : style.fillWeakTr)) : "transparent";
      const mv = isNaN(macdV) ? 0 : macdV;
      s.ghostColors[i] = isCompare ? String(color.new(ge(mv, 0) ? BULL_BASE : BEAR_BASE, style.ghostAlpha)) : "transparent";
      if (cfg.showBarTint)
        s.barColors.push({ time: t, color: String(color.new(base, isExpanding ? style.barExpTr : style.barConTr)) });
      const rvFloorAuto = min(1, rvolMean + -0.385 * rvolSd);
      const beLowAuto = beMean + -0.674 * beSd;
      const dHighAuto = dMean + (isStrict ? 0.842 : 0.674) * dSd;
      const ruleRVOL = lt(rvol, isStrict ? min(1, rvFloorAuto + 0.05) : rvFloorAuto);
      const ruleEVR = ge(zVol, isStrict ? 0.8 : 0.524) && le(bodyEff, beLowAuto);
      const ruleEXT = gt(distATR, dHighAuto) && lt(rvol, 1);
      const upperW = b.high - Math.max(b.open, b.close);
      const lowerW = Math.min(b.open, b.close) - b.low;
      const upBar = ge(b.close, b.open);
      const dirWickFrac = gt(tr, 0) ? upBar ? upperW / tr : lowerW / tr : 0;
      const ruleWICK = isStrict && ge(dirWickFrac, 0.4);
      const weakCount = (ruleRVOL ? 1 : 0) + (ruleEVR ? 1 : 0) + (ruleEXT ? 1 : 0) + (ruleWICK ? 1 : 0);
      const isWeakRaw = useWeak && weakCount >= 2;
      const considerBar = !cfg.weakOnlyOnSignals || signalProx || expFlip;
      const isWeakPre = considerBar && isWeakRaw;
      v.weakCD = Math.max(v.weakCD - 1, 0);
      const isWeakLite = v.weakCD === 0 && isWeakPre || signalProx && isWeakPre;
      v.weakCD = isWeakLite ? 2 : v.weakCD;
      const tightThresh = spreadMean + -0.385 * spreadSd;
      const flatThresh = hDeltaMean + -0.385 * hDeltaSd;
      const burstThresh = burstMean + (isStrict ? 0.842 : 0.524) * burstSd;
      const squeezeCond = le(spreadNorm, tightThresh) && le(histDelta, flatThresh);
      const releaseCond = ge(burstNorm, burstThresh) && (expFlip || signalProx);
      const expansionOk = cfg.expansionOnlyOn ? squeezeCond && releaseCond : true;
      const eligibleLong = cfg.showSignals && crossUp && expansionOk;
      const eligibleShort = cfg.showSignals && crossDown && expansionOk;
      const solidUp = eligibleLong && (cfg.gateByWeak ? !isWeakLite : true);
      const solidDown = eligibleShort && (cfg.gateByWeak ? !isWeakLite : true);
      const fadeUp = eligibleLong && !cfg.gateByWeak && isWeakLite;
      const fadeDown = eligibleShort && !cfg.gateByWeak && isWeakLite;
      const dotUp = cfg.showSignals && crossUp && !expansionOk || cfg.showSignals && crossUp && expansionOk && cfg.gateByWeak && isWeakLite;
      const dotDown = cfg.showSignals && crossDown && !expansionOk || cfg.showSignals && crossDown && expansionOk && cfg.gateByWeak && isWeakLite;
      const f0 = cfg.showSignals && crossUp;
      const f1 = cfg.showSignals && crossDown;
      const f2 = useWeak && isWeakLite;
      s.flags[0][i] = f0;
      s.flags[1][i] = f1;
      s.flags[2][i] = f2;
      if (f0)
        s.times[0].push(t);
      if (f1)
        s.times[1].push(t);
      if (f2)
        s.times[2].push(t);
      const markers = s.markers;
      if (useWeak && cfg.showWeakMk && isWeakLite && upBar)
        markers.push({ time: t, position: "aboveBar", shape: "circle", color: BEAR_BASE, size: "tiny", id: "shape0" });
      if (useWeak && cfg.showWeakMk && isWeakLite && !upBar)
        markers.push({ time: t, position: "belowBar", shape: "circle", color: BULL_BASE, size: "tiny", id: "shape1" });
      if (solidUp)
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: BULL_BASE, size: "tiny", id: "shape2" });
      if (solidDown)
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: BEAR_BASE, size: "tiny", id: "shape3" });
      if (fadeUp)
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: fadeUpCol, size: "tiny", id: "shape4" });
      if (fadeDown)
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: fadeDownCol, size: "tiny", id: "shape5" });
      if (dotUp)
        markers.push({ time: t, position: "belowBar", shape: "circle", color: NOTE_DOT, size: "tiny", id: "shape6" });
      if (dotDown)
        markers.push({ time: t, position: "aboveBar", shape: "circle", color: NOTE_DOT, size: "tiny", id: "shape7" });
      const plots = s.plots;
      plots[0][i] = { time: t, value: cfg.showRibbon ? fastP : NaN, color: FAST_COL };
      plots[1][i] = { time: t, value: cfg.showRibbon ? slowP : NaN, color: SLOW_COL };
      plots[2][i] = { time: t, value: isCompare ? fastVW : NaN, color: GHOST_TEAL };
      plots[3][i] = { time: t, value: isCompare ? slowVW : NaN, color: GHOST_PINK };
      plots[4][i] = { time: t, value: cfg.showChannel ? slowP + cfg.channelK * Math.abs(macdP) : NaN, color: NOTE_DOT };
      plots[5][i] = { time: t, value: cfg.showChannel ? slowP - cfg.channelK * Math.abs(macdP) : NaN, color: NOTE_DOT };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.plots[5].slice()
        },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Primary Ribbon Fill" }, colors: s.fillColors.slice() },
          { plot1: "plot2", plot2: "plot3", options: { title: "Ghost Ribbon Fill" }, colors: s.ghostColors.slice() }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "MACD Signal Cross Up", message: "MACD crossed above Signal (primary)." },
  { id: "alert1", title: "MACD Signal Cross Down", message: "MACD crossed below Signal (primary)." },
  { id: "alert2", title: "Weakness-Lite Flag", message: "Weakness-Lite triggered on this bar." }
];
var MacdOverlayV1 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MacdOverlayV1,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
