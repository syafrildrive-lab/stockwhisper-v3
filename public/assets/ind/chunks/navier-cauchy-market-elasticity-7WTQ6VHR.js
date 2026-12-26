import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/navier-cauchy-market-elasticity.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "High Stress", message: "Market under high tension" },
  { id: "alert1", title: "High Compression", message: "Market under high compression" },
  { id: "alert2", title: "Extreme High Stress", message: "Market under extreme tension" },
  { id: "alert3", title: "Extreme Compression", message: "Market under extreme compression" }
];
var defaultInputs = {
  displayStyle: "Advanced",
  smoothingPeriod: 3,
  showBands: true,
  showZones: true,
  showGradient: true,
  showGlow: true,
  showMomentumRibbon: false,
  showExtremeDots: true,
  reducedOpacity: true,
  lengthDisplacement: 14,
  lengthElasticity: 30,
  poissonRatio: 0.3,
  stressMultiplier: 100,
  colorScheme: "Modern"
};
var G_DISPLAY = "Display Settings";
var G_ADVANCED = "Advanced Mode Options";
var G_CORE = "Elasticity Parameters";
var G_COLORS = "Color Settings";
var inputConfig = [
  { id: "displayStyle", type: "string", title: "Display Style", defval: "Advanced", options: ["Histogram", "Line", "Both", "Advanced"], group: G_DISPLAY },
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 3, min: 1, group: G_DISPLAY, tooltip: "Number of periods for moving average smoothing (1 = no smoothing)" },
  { id: "showBands", type: "bool", title: "Show Reference Bands", defval: true, group: G_DISPLAY, tooltip: "Display upper and lower reference bands for extreme values" },
  { id: "showZones", type: "bool", title: "Show Background Zones", defval: true, group: G_DISPLAY, tooltip: "Color background based on stress levels" },
  { id: "showGradient", type: "bool", title: "Enable Gradient Effects", defval: true, group: G_DISPLAY, tooltip: "Use gradient coloring for smoother transitions" },
  { id: "showGlow", type: "bool", title: "Show Glow Effect", defval: true, group: G_ADVANCED, tooltip: "Enable glow effect in advanced mode" },
  { id: "showMomentumRibbon", type: "bool", title: "Show Momentum Ribbon", defval: false, group: G_ADVANCED, tooltip: "Display momentum ribbon overlay" },
  { id: "showExtremeDots", type: "bool", title: "Show Extreme Dots", defval: true, group: G_ADVANCED, tooltip: "Mark extreme values with dots" },
  { id: "reducedOpacity", type: "bool", title: "Reduced Opacity Mode", defval: true, group: G_ADVANCED, tooltip: "Use more subtle colors in advanced mode" },
  { id: "lengthDisplacement", type: "int", title: "Displacement Length", defval: 14, min: 1, group: G_CORE, tooltip: "The lookback period for measuring price displacement (strain)" },
  { id: "lengthElasticity", type: "int", title: "Elasticity Length", defval: 30, min: 1, group: G_CORE, tooltip: "The period for calculating market elasticity based on volatility" },
  { id: "poissonRatio", type: "float", title: "Poisson Ratio", defval: 0.3, min: 0, max: 0.5, step: 0.05, group: G_CORE, tooltip: "Theoretical ratio of lateral to axial strain (0.3 is standard for most markets)" },
  { id: "stressMultiplier", type: "float", title: "Stress Multiplier", defval: 100, min: 1, group: G_CORE, tooltip: "Scaling factor to make stress values more visible" },
  { id: "colorScheme", type: "string", title: "Color Scheme", defval: "Modern", options: ["Modern", "Classic", "Neon", "Ocean", "Fire"], group: G_COLORS }
];
var SCHEMES = {
  Modern: ["#26D0CE", "#1A9B9A", "#E06B9D", "#B84A7D"],
  Classic: ["#00C176", "#009959", "#FF6B6B", "#DE4747"],
  Neon: ["#00FF88", "#00CC66", "#FF1744", "#D50000"],
  Ocean: ["#00B4D8", "#0077B6", "#F72585", "#B5179E"],
  Fire: ["#FFB700", "#FF8C00", "#DC2F02", "#9D0208"]
};
var NEUTRAL_COLOR = "#7B8794";
var ZERO_LINE_COLOR = String(color.new("#FFFFFF", 80));
var BANDS_COLOR = String(color.new("#FFFFFF", 90));
var BANDS2_COLOR = String(color.new("#FFFFFF", 70));
var plotConfig = [
  { id: "plot0", title: "Stress Histogram", color: "#26D0CE", lineWidth: 3, style: "histogram" },
  { id: "plot1", title: "Stress Line", color: "#26D0CE", lineWidth: 2, style: "line" },
  { id: "plot2", title: "Stress Glow", color: String(color.new("#26D0CE", 85)), lineWidth: 9, style: "line" },
  { id: "plot3", title: "Upper Band", color: BANDS_COLOR, lineWidth: 1, style: "line" },
  { id: "plot4", title: "Lower Band", color: BANDS_COLOR, lineWidth: 1, style: "line" },
  { id: "plot5", title: "Upper Band 2", color: BANDS2_COLOR, lineWidth: 1 },
  { id: "plot6", title: "Lower Band 2", color: BANDS2_COLOR, lineWidth: 1 },
  { id: "plot7", title: "Momentum Ribbon", color: String(color.new("#26D0CE", 90)), lineWidth: 1, style: "area" },
  { id: "plot8", title: "Extreme High Line", color: String(color.new("#1A9B9A", 70)), lineWidth: 1, style: "linebr" },
  { id: "plot9", title: "Extreme Low Line", color: String(color.new("#B84A7D", 70)), lineWidth: 1, style: "linebr" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: ZERO_LINE_COLOR, linestyle: "solid", linewidth: 1 }
];
var fillConfig = [
  { id: "fill_bands", plot1: "plot3", plot2: "plot4", color: String(color.new(NEUTRAL_COLOR, 98)), title: "Band Fill" }
];
var metadata = {
  title: "Navier-Cauchy Market Elasticity [PhenLabs]",
  shortTitle: "NCME - PhenLabs",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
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
var ExactStdev = class {
  len;
  sums;
  squares;
  constructor(length) {
    this.len = Math.floor(length);
    this.sums = new ExactSum(length);
    this.squares = new ExactSum(length);
  }
  step(value) {
    const len = this.len;
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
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
var ExactSma = class {
  len;
  sum;
  constructor(length) {
    this.len = Math.floor(length);
    this.sum = new ExactSum(length);
  }
  step(value) {
    return this.sum.step(value) / this.len;
  }
  commit() {
    this.sum.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const adv = cfg.displayStyle === "Advanced";
  const [bullishColor, bullishStrongColor, bearishColor, bearishStrongColor] = SCHEMES[cfg.colorScheme] ?? SCHEMES.Modern;
  const nu = cfg.poissonRatio;
  const L = cfg.lengthDisplacement;
  const baseOpacity = adv && cfg.reducedOpacity ? 70 : 100;
  const stressColor = (value, thr, thr2) => {
    if (cfg.showGradient) {
      const ratio = Math.min(Math.abs(value) / thr2, 1);
      if (gt(value, 0)) {
        return gt(value, thr) ? color.from_gradient(ratio, 0, 1, bullishColor, bullishStrongColor) : color.from_gradient(ratio, 0, 1, String(color.new(bullishColor, 50)), bullishColor);
      }
      return lt(value, -thr) ? color.from_gradient(ratio, 0, 1, bearishColor, bearishStrongColor) : color.from_gradient(ratio, 0, 1, String(color.new(bearishColor, 50)), bearishColor);
    }
    return gt(value, 0) ? gt(value, thr) ? bullishStrongColor : bullishColor : lt(value, -thr) ? bearishStrongColor : bearishColor;
  };
  const showHist = cfg.displayStyle === "Histogram" || cfg.displayStyle === "Both" || adv;
  const histScale = adv ? 50 : 75;
  const showLine = cfg.displayStyle === "Line" || cfg.displayStyle === "Both" || adv;
  const showGlowEffect = adv && showLine && cfg.showGlow;
  const showSecondaryBands = adv && cfg.showBands;
  const showDots = adv && cfg.showExtremeDots;
  const showMomentum = adv && cfg.showMomentumRibbon;
  const zoneOpacity = adv ? 98 : 95;
  const extremeHighColor = String(color.new(bullishStrongColor, 70));
  const extremeLowColor = String(color.new(bearishStrongColor, 70));
  const fillColor = cfg.showBands ? String(color.new(NEUTRAL_COLOR, adv ? 98 : 95)) : "transparent";
  return {
    init() {
      const s = {
        sdClose: new ExactStdev(cfg.lengthElasticity),
        smaClose: new ExactSma(cfg.lengthElasticity),
        smooth: new ExactSma(cfg.smoothingPeriod),
        avgAbs: new ExactSma(20),
        dev50: new ExactStdev(50),
        devBand: new ExactStdev(cfg.lengthElasticity),
        change: taStep.change(1),
        smoothed: [],
        upperBand: [],
        plots: Array.from({ length: 10 }, () => []),
        markers: [],
        bgColors: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sdClose, s.smaClose, s.smooth, s.avgAbs, s.dev50, s.devBand, s.change];
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.smoothed, s.upperBand, ...s.plots, ...s.flags];
      return s;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const c = b.close;
      const sdClose = st.sdClose.step(c);
      const smaClose = st.smaClose.step(c);
      const old = i - L >= 0 ? bars[i - L].close : NaN;
      const priceStrain = (c - old) / old;
      const volatility = sdClose / smaClose;
      const youngsModulus = 1 / volatility;
      const lambda = youngsModulus * nu / ((1 + nu) * (1 - 2 * nu));
      const mu = youngsModulus / (2 * (1 + nu));
      const normalStress = (lambda + 2 * mu) * priceStrain;
      const stressValue = normalStress * cfg.stressMultiplier;
      const s = st.smooth.step(stressValue);
      const absSmoothed = Math.abs(s);
      const avgStress = st.avgAbs.step(absSmoothed);
      const normalized = s / (eq(avgStress, 0) ? 1 : avgStress);
      const stressDev = st.dev50.step(s);
      const ub = st.devBand.step(s) * 2;
      const momentum = st.change.step(s);
      st.smoothed[i] = s;
      st.upperBand[i] = ub;
      const t = b.time;
      const thr = 1.5 * stressDev;
      const thr2 = 2.5 * stressDev;
      const opacity = Math.min(Math.max(absSmoothed / thr2 * baseOpacity, 30), baseOpacity);
      const sc = stressColor(s, thr, thr2);
      const sizeMultiplier = adv ? Math.max(0.5, Math.min(2, Math.abs(normalized))) : 1;
      const lb = -ub;
      const ub2 = ub * 1.5;
      const lb2 = lb * 1.5;
      const topZone = gt(s, ub2);
      const highZone = gt(s, ub) && le(s, ub2);
      const lowZone = lt(s, lb) && ge(s, lb2);
      const bottomZone = lt(s, lb2);
      if (cfg.showZones) {
        const bg = topZone ? String(color.new(bullishStrongColor, zoneOpacity)) : highZone ? String(color.new(bullishColor, zoneOpacity + 2)) : lowZone ? String(color.new(bearishColor, zoneOpacity + 2)) : bottomZone ? String(color.new(bearishStrongColor, zoneOpacity)) : null;
        if (bg !== null)
          st.bgColors.push({ time: t, color: bg });
      }
      const histOpacity = adv ? 100 - opacity + 20 : 100 - opacity;
      const p = st.plots;
      p[0][i] = {
        time: t,
        value: showHist ? fin(normalized * histScale * sizeMultiplier) : NaN,
        color: String(color.new(sc, histOpacity))
      };
      p[1][i] = { time: t, value: showLine ? fin(s) : NaN, color: sc };
      p[2][i] = { time: t, value: showGlowEffect ? fin(s) : NaN, color: String(color.new(sc, 85)) };
      p[3][i] = { time: t, value: cfg.showBands ? fin(ub) : NaN };
      p[4][i] = { time: t, value: cfg.showBands ? fin(lb) : NaN };
      p[5][i] = { time: t, value: showSecondaryBands ? fin(ub2) : NaN };
      p[6][i] = { time: t, value: showSecondaryBands ? fin(lb2) : NaN };
      if (showDots && gt(s, ub2) && Number.isFinite(s)) {
        st.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: s,
          shape: "circle",
          color: String(color.new(bullishStrongColor, 30)),
          size: "tiny",
          id: "shape0"
        });
      }
      if (showDots && lt(s, lb2) && Number.isFinite(s)) {
        st.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: s,
          shape: "circle",
          color: String(color.new(bearishStrongColor, 30)),
          size: "tiny",
          id: "shape1"
        });
      }
      const momentumColor = gt(momentum, 0) ? String(color.new(bullishColor, 90)) : String(color.new(bearishColor, 90));
      p[7][i] = { time: t, value: showMomentum ? fin(s + momentum * 5) : NaN, color: momentumColor };
      p[8][i] = { time: t, value: gt(s, ub2) && adv ? fin(ub2) : NaN, color: extremeHighColor };
      p[9][i] = { time: t, value: lt(s, lb2) && adv ? fin(lb2) : NaN, color: extremeLowColor };
      const ps = i > 0 ? st.smoothed[i - 1] : NaN;
      const pub = i > 0 ? st.upperBand[i - 1] : NaN;
      const plb = -pub;
      const flags = [
        s > ub && ps <= pub,
        s < lb && ps >= plb,
        s > ub * 1.5 && ps <= pub * 1.5,
        s < lb * 1.5 && ps >= plb * 1.5
      ];
      for (let k = 0; k < 4; k++) {
        st.flags[k][i] = flags[k];
        if (flags[k])
          st.times[k].push(t);
      }
    },
    result(st, bars) {
      const n = bars.length;
      const p = st.plots;
      const plots = {};
      for (let k = 0; k < 10; k++)
        plots[`plot${k}`] = p[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 0, options: { title: "Zero Line", color: ZERO_LINE_COLOR, linestyle: "solid", linewidth: 1 } }
        ],
        fills: [{ plot1: "plot3", plot2: "plot4", options: { title: "Band Fill", color: fillColor }, colors: new Array(n).fill(fillColor) }],
        markers: st.markers.slice(),
        bgColors: st.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, st.times, st.flags.map((f) => n > 0 && f[n - 1]))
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
var NavierCauchyMarketElasticity = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  NavierCauchyMarketElasticity,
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
