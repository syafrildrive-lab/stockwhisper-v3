import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fourier-series-model-of-the-market.ts
var defaultInputs = {
  src: "close",
  period: 20,
  bandwidth: 0.1,
  numHarmonics: 3,
  showWave: true,
  colorWave: "#FF5933",
  showRoc: true,
  colorRoc: "#3A6DFF",
  showZeroLine: true,
  colorZeroLine: "#4DB8FF",
  showThreshold: true,
  colorThresholdTop: "#FFB340",
  colorThresholdBottom: "#A6FF4D",
  thresholdMode: "MAD",
  thresholdPeriod: 50,
  thresholdMultiplier: 1.5,
  thresholdPercentile: 90
};
var G_MODEL = "\u300B FOURIER SERIES MODEL     \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500     ";
var G_DISP = "\u300B DISPLAY SETTINGS     \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500     ";
var G_DIAG = "\u300B DIAGNOSTICS     \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500     ";
var inputConfig = [
  {
    id: "src",
    type: "source",
    title: "Source",
    defval: "close",
    group: G_MODEL,
    tooltip: "Price series to decompose into harmonic components"
  },
  {
    id: "period",
    type: "int",
    title: "Period",
    defval: 20,
    min: 6,
    max: 100,
    step: 1,
    group: G_MODEL,
    tooltip: "Base period for fundamental harmonic. Higher harmonics divide this period (e.g., harmonic 2 = period/2)"
  },
  {
    id: "bandwidth",
    type: "float",
    title: "Bandwidth",
    defval: 0.1,
    min: 0.05,
    max: 0.5,
    step: 0.05,
    group: G_MODEL,
    tooltip: "Bandpass filter selectivity. Lower = narrower passband, more precise harmonic isolation (0.05-0.5)"
  },
  {
    id: "numHarmonics",
    type: "int",
    title: "Harmonics",
    defval: 3,
    min: 1,
    max: 20,
    step: 1,
    group: G_MODEL,
    tooltip: "Number of harmonic components to extract. More harmonics capture finer detail but increase computation"
  },
  { id: "showWave", type: "bool", title: "Wave outputs", defval: true, group: G_DISP, inline: "DISP1" },
  {
    id: "colorWave",
    type: "color",
    title: "",
    defval: "#FF5933",
    group: G_DISP,
    inline: "DISP1",
    tooltip: "Show/hide the composite Fourier wave output"
  },
  { id: "showRoc", type: "bool", title: "Quadrature (Rate of Change)", defval: true, group: G_DISP, inline: "DISP2" },
  {
    id: "colorRoc",
    type: "color",
    title: "",
    defval: "#3A6DFF",
    group: G_DISP,
    inline: "DISP2",
    tooltip: "Show/hide the quadrature component (90\xB0 phase; scaled rate-of-change)"
  },
  { id: "showZeroLine", type: "bool", title: "Zero Line", defval: true, group: G_DISP, inline: "DISP3" },
  {
    id: "colorZeroLine",
    type: "color",
    title: "",
    defval: "#4DB8FF",
    group: G_DISP,
    inline: "DISP3",
    tooltip: "Show/hide zero reference line"
  },
  {
    id: "showThreshold",
    type: "bool",
    title: "Dynamic Threshold",
    defval: true,
    group: G_DIAG,
    inline: "DIAG1",
    tooltip: "Show/hide dynamic threshold bands for identifying significant wave behavior"
  },
  { id: "colorThresholdTop", type: "color", title: "", defval: "#FFB340", group: G_DIAG, inline: "DIAG1" },
  { id: "colorThresholdBottom", type: "color", title: "", defval: "#A6FF4D", group: G_DIAG, inline: "DIAG1" },
  {
    id: "thresholdMode",
    type: "string",
    title: "Threshold Mode",
    defval: "MAD",
    options: ["MAD", "Standard Deviation", "Percentile Rank"],
    group: G_DIAG,
    tooltip: "MAD (outlier-resistant), Standard deviation (volatility-sensitive), or Percentile rank (fixed probability)"
  },
  {
    id: "thresholdPeriod",
    type: "int",
    title: "Period",
    defval: 50,
    min: 2,
    max: 200,
    step: 1,
    group: G_DIAG,
    tooltip: "Lookback period for threshold calculations (2-200)"
  },
  {
    id: "thresholdMultiplier",
    type: "float",
    title: "Multiplier (k)",
    defval: 1.5,
    min: 0,
    max: 5,
    step: 0.1,
    group: G_DIAG,
    tooltip: "Scaling factor (k) for MAD/Standard deviation modes"
  },
  {
    id: "thresholdPercentile",
    type: "float",
    title: "Percentile (%)",
    defval: 90,
    min: 0,
    max: 100,
    step: 0.5,
    group: G_DIAG,
    tooltip: "Percentile of |wave| for threshold. E.g., 90% means only 10% of values exceed (0-100%)"
  }
];
var plotConfig = [
  { id: "plot0", title: "Wave", color: "#FF5933", lineWidth: 2, visible: "showWave" },
  { id: "plot1", title: "Rate of Change", color: "#3A6DFF", lineWidth: 1, visible: "showRoc" },
  { id: "plot2", title: "Threshold +", color: "#FFB340", lineWidth: 1, visible: "showThreshold" },
  { id: "plot3", title: "Threshold -", color: "#A6FF4D", lineWidth: 1, visible: "showThreshold" }
];
var metadata = {
  title: "Fourier Series Model of the Market",
  shortTitle: "FSMM",
  overlay: false
};
var TWO_PI = 2 * Math.PI;
var FOUR_PI = 4 * Math.PI;
var MAD_SCALE = 0.6745;
var PercentileNearestRankStep = class {
  values = [];
  bars = [];
  count = 0;
  pending = NaN;
  stepped = false;
  len;
  rank;
  constructor(length, percentage) {
    this.len = length;
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  /** Position of `v` in the sorted window (after the values it is not greater than or equal to) */
  insertAt(v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    return k;
  }
  step(v) {
    this.stepped = true;
    this.pending = v;
    const i = this.count;
    if (i < this.len - 1)
      return NaN;
    const k = this.insertAt(v);
    let old = -1;
    if (i >= this.len) {
      const at = this.bars.indexOf(i - this.len);
      old = at < k ? at : at + 1;
    }
    const r = this.rank - 1;
    const idx = old >= 0 && r >= old ? r + 1 : r;
    return idx === k ? v : idx < k ? this.values[idx] : this.values[idx - 1];
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const i = this.count++;
    const v = this.pending;
    const k = this.insertAt(v);
    this.values.splice(k, 0, v);
    this.bars.splice(k, 0, i);
    if (i >= this.len) {
      const old = this.bars.indexOf(i - this.len);
      this.values.splice(old, 1);
      this.bars.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { period, bandwidth, numHarmonics } = cfg;
  const value = barSource(cfg.src);
  const nz = (v) => isNaN(v) ? 0 : v;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const rateScale = period / TWO_PI;
  const quadScale = period / FOUR_PI;
  const pr = cfg.showThreshold && cfg.thresholdMode !== "MAD" && cfg.thresholdMode !== "Standard Deviation";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const harmonics = [];
      for (let i = 0; i <= numHarmonics - 1; i++) {
        const angularFreq = TWO_PI / (period / (i + 1));
        const freqCos = Math.cos(angularFreq);
        const bandwidthCos = Math.cos(bandwidth * angularFreq);
        const discriminant = 1 / (bandwidthCos * bandwidthCos) - 1;
        const damping = 1 / bandwidthCos - Math.sqrt(discriminant);
        harmonics.push({
          value: 0,
          prev1: 0,
          prev2: 0,
          energy: 0,
          coefA: 0.5 * (1 - damping),
          coefB: freqCos * (1 + damping),
          coefC: damping
        });
      }
      const s = {
        source: [],
        wave: [],
        dev: cfg.showThreshold && !pr ? new WindowStdev(cfg.thresholdPeriod) : null,
        rank: pr ? new PercentileNearestRankStep(cfg.thresholdPeriod, cfg.thresholdPercentile) : null,
        plots: [[], [], [], []],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {
          harmonics,
          energyBuffer: new Array(numHarmonics * period).fill(0),
          ringIndex: 0,
          prevWave: NaN,
          prevThreshold: NaN
        },
        lists: [],
        series: []
      };
      if (s.dev)
        s.steps.push(s.dev);
      if (s.rank)
        s.steps.push(s.rank);
      s.lists = [...s.times];
      s.series = [s.source, s.wave, ...s.plots, ...s.flags];
      return s;
    },
    copyVars: (v) => ({
      ...v,
      harmonics: v.harmonics.map((h) => ({ ...h })),
      energyBuffer: v.energyBuffer.slice()
    }),
    bar(s, k, bars) {
      const b = bars[k];
      const time = b.time;
      const v = s.vars;
      const src = value(b);
      s.source[k] = src;
      const input = nz(src) - nz(k >= 2 ? s.source[k - 2] : NaN);
      let w = 0;
      let prevEnergy = 0;
      const { harmonics, energyBuffer } = v;
      for (let i = 0; i < harmonics.length; i++) {
        const h = harmonics[i];
        const value2 = h.coefA * input + h.coefB * h.prev1 - h.coefC * h.prev2;
        const rate = rateScale * (value2 - h.prev1);
        const energy = value2 * value2 + rate * rate;
        h.prev2 = h.prev1;
        h.prev1 = value2;
        h.value = value2;
        const idx = i * period + v.ringIndex;
        const oldEnergy = energyBuffer[idx];
        energyBuffer[idx] = energy;
        h.energy += energy - oldEnergy;
        if (i === 0)
          w = h.value;
        else
          w += Math.sqrt(h.energy / prevEnergy) * h.value;
        prevEnergy = h.energy;
      }
      v.ringIndex = (v.ringIndex + 1) % period;
      s.wave[k] = w;
      const roc = quadScale * (w - nz(k >= 2 ? s.wave[k - 2] : NaN));
      let threshold = NaN;
      if (cfg.showThreshold) {
        if (cfg.thresholdMode === "MAD")
          threshold = cfg.thresholdMultiplier * (MAD_SCALE * s.dev.step(w));
        else if (cfg.thresholdMode === "Standard Deviation")
          threshold = cfg.thresholdMultiplier * s.dev.step(w);
        else
          threshold = s.rank.step(Math.abs(w));
      }
      s.plots[0][k] = { time, value: cfg.showWave ? fin(w) : NaN, color: cfg.colorWave };
      s.plots[1][k] = { time, value: cfg.showRoc ? fin(roc) : NaN, color: cfg.colorRoc };
      s.plots[2][k] = { time, value: cfg.showThreshold ? fin(threshold) : NaN, color: cfg.colorThresholdTop };
      s.plots[3][k] = { time, value: cfg.showThreshold ? fin(-threshold) : NaN, color: cfg.colorThresholdBottom };
      const pw = k > 0 ? v.prevWave : NaN;
      const pt = k > 0 ? v.prevThreshold : NaN;
      const f0 = cfg.showThreshold && w > threshold && pw <= pt;
      const f1 = cfg.showThreshold && w < -threshold && pw >= -pt;
      const f2 = w > 0 && pw <= 0;
      const f3 = w < 0 && pw >= 0;
      v.prevWave = w;
      v.prevThreshold = threshold;
      s.flags[0][k] = f0;
      s.flags[1][k] = f1;
      s.flags[2][k] = f2;
      s.flags[3][k] = f3;
      if (f0)
        s.times[0].push(time);
      if (f1)
        s.times[1].push(time);
      if (f2)
        s.times[2].push(time);
      if (f3)
        s.times[3].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice()
        },
        // hline(showZeroLine ? 0 : na, 'Zero', colorZeroLine, display = showZeroLine ? display.all : display.none)
        hlines: cfg.showZeroLine ? [{ value: 0, options: { title: "Zero", color: cfg.colorZeroLine, linestyle: "dashed" } }] : [],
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
  { id: "alert0", title: "FSMM: Above +Threshold", message: "FSMM: wave crossed above +threshold" },
  { id: "alert1", title: "FSMM: Below -Threshold", message: "FSMM: wave crossed below -threshold" },
  { id: "alert2", title: "FSMM: Above Zero", message: "FSMM: wave crossed above zero" },
  { id: "alert3", title: "FSMM: Below Zero", message: "FSMM: wave crossed below zero" }
];
var FourierSeriesModelOfTheMarket = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FourierSeriesModelOfTheMarket,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
