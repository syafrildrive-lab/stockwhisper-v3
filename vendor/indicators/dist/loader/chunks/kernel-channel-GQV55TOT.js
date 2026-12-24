import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kernel-channel.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "hlc3",
  winLength: 100,
  bandwidth: 1,
  kernelType: "Epanechnikov",
  bandType: "Kernel StdDev",
  bandMult: 2,
  showBands: true,
  useBarColor: false,
  showSqueeze: true,
  highlightDev: false,
  squeezeLookback: 100,
  squeezePct: 20,
  colUp: "#00ff00",
  colDown: "#ff0000",
  sqzCol: "#ffeb3b26"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "winLength", type: "int", title: "Window Length", defval: 100, min: 2 },
  { id: "bandwidth", type: "float", title: "Bandwidth (locality)", defval: 1, min: 0.1, step: 0.1 },
  { id: "kernelType", type: "string", title: "Kernel Type", defval: "Epanechnikov", options: ["Epanechnikov", "Triangular", "Laplacian", "Cosine"] },
  { id: "bandType", type: "string", title: "Band Type", defval: "Kernel StdDev", options: ["Kernel ATR", "Kernel StdDev"] },
  { id: "bandMult", type: "float", title: "Band Multiplier", defval: 2, min: 0, step: 0.1 },
  { id: "showBands", type: "bool", title: "Show Bands", defval: true },
  { id: "useBarColor", type: "bool", title: "Color Bars By Regime", defval: false },
  { id: "showSqueeze", type: "bool", title: "Highlight Squeeze Periods", defval: true },
  { id: "highlightDev", type: "bool", title: "Highlight Price Devation from Channel", defval: false },
  { id: "squeezeLookback", type: "int", title: "Squeeze Lookback", defval: 100 },
  { id: "squeezePct", type: "float", title: "Squeeze Percentile", defval: 20, min: 1, step: 1 },
  { id: "colUp", type: "color", title: "Long Color", defval: "#00ff00" },
  { id: "colDown", type: "color", title: "Short Color", defval: "#ff0000" },
  { id: "sqzCol", type: "color", title: "Squeeze Color", defval: "#ffeb3b26" }
];
var plotConfig = [
  { id: "plot0", title: "Kernel Midline", color: "#00ff00", lineWidth: 3 },
  { id: "plot1", title: "Upper Band", color: "#00ff00", lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: "#00ff00", lineWidth: 1 }
];
var plotCandleConfig = [{ id: "barColoring", title: "Bar Coloring" }];
var metadata = {
  title: "Kernel Channel [BackQuant]",
  shortTitle: "Kernel Channel [BackQuant]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function kernelWeight(idx, length, bw, ktype) {
  const uRaw = length > 1 ? idx / (length - 1) : 0;
  const u = uRaw / bw;
  const uClamp = Math.min(1, Math.max(0, u));
  if (ktype === "Epanechnikov")
    return 1 - Math.pow(uClamp, 2);
  if (ktype === "Triangular")
    return 1 - uClamp;
  if (ktype === "Laplacian")
    return Math.exp(-Math.abs(u));
  return 0.5 * (1 + Math.cos(Math.PI * uClamp));
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const len = cfg.winLength;
  const w = Array.from({ length: len }, (_v, i) => kernelWeight(i, len, cfg.bandwidth, cfg.kernelType));
  const nzAt = (s, j) => j >= 0 && !isNaN(s[j]) ? s[j] : 0;
  const kernelMu = (s, i) => {
    let num = 0;
    let den = 0;
    for (let k = 0; k < len; k++) {
      num += w[k] * nzAt(s, i - k);
      den += w[k];
    }
    return den !== 0 ? num / den : NaN;
  };
  const kernelStddev = (s, i, mean) => {
    let num = 0;
    let den = 0;
    for (let k = 0; k < len; k++) {
      const diff = nzAt(s, i - k) - mean;
      num += w[k] * diff * diff;
      den += w[k];
    }
    return den !== 0 ? Math.sqrt(num / den) : NaN;
  };
  const sqLen = cfg.squeezeLookback;
  const colFlat = color.gray;
  const fillOf = new Map([cfg.colUp, cfg.colDown, colFlat].map((c) => [c, String(color.new(c, 80))]));
  const devUp = String(color.new(cfg.colUp, 80));
  const devDown = String(color.new(cfg.colDown, 80));
  const compressedCol = String(color.new(color.gray, 60));
  const flags = [false, false, false, false, false, false];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const tr = taStep.tr(true);
      const s = {
        tr,
        src: [],
        trs: [],
        midline: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fill: [],
        calls: [],
        bgColors: [],
        candles: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [tr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.calls, s.bgColors, s.candles, ...s.times];
      s.series = [s.src, s.trs, s.midline, s.plot0, s.plot1, s.plot2, s.fill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      s.src[i] = value(b);
      s.trs[i] = s.tr.step(b.high, b.low, b.close);
      const mid = kernelMu(s.src, i);
      const width = cfg.bandType === "Kernel ATR" ? kernelMu(s.trs, i) : isNaN(mid) ? NaN : kernelStddev(s.src, i, mid);
      s.midline[i] = mid;
      const bad = isNaN(mid) || isNaN(width);
      const upper = bad ? NaN : mid + width * cfg.bandMult;
      const lower = bad ? NaN : mid - width * cfg.bandMult;
      const relWidth = isNaN(width) || eq(mid, 0) ? NaN : width / Math.abs(mid);
      let inSqueeze = false;
      if (cfg.showSqueeze && !isNaN(relWidth)) {
        const calls = s.calls;
        calls.push(relWidth);
        const m = calls.length - 1;
        if (i >= sqLen) {
          let count = 0;
          let rank = 0;
          const cur = calls[m];
          for (let k = 0; k < sqLen; k++) {
            const v = m - k >= 0 ? calls[m - k] : 0;
            count += 1;
            if (lt(v, cur))
              rank += 1;
          }
          const frac = count > 0 ? 100 * rank / count : NaN;
          inSqueeze = !isNaN(frac) && le(frac, cfg.squeezePct);
        }
      }
      const prev = i > 0 ? s.midline[i - 1] : NaN;
      const rising = gt(mid, prev);
      const falling = lt(mid, prev);
      const midColor = rising ? cfg.colUp : falling ? cfg.colDown : colFlat;
      s.plot0[i] = { time: t, value: mid, color: midColor };
      s.plot1[i] = { time: t, value: cfg.showBands ? upper : NaN, color: midColor };
      s.plot2[i] = { time: t, value: cfg.showBands ? lower : NaN, color: midColor };
      s.fill[i] = fillOf.get(midColor);
      const c = b.close;
      if (cfg.showSqueeze && inSqueeze)
        s.bgColors.push({ time: t, color: cfg.sqzCol, id: "bgcolor0" });
      if (cfg.highlightDev && gt(c, upper))
        s.bgColors.push({ time: t, color: devUp, id: "bgcolor1" });
      if (cfg.highlightDev && lt(c, lower))
        s.bgColors.push({ time: t, color: devDown, id: "bgcolor2" });
      if (cfg.useBarColor) {
        let barCol;
        if (gt(c, upper) && rising)
          barCol = color.lime;
        else if (lt(c, lower) && falling)
          barCol = color.red;
        else if (ge(c, mid) && le(c, upper) && rising)
          barCol = color.teal;
        else if (le(c, mid) && ge(c, lower) && falling)
          barCol = color.maroon;
        else if (cfg.showSqueeze && inSqueeze)
          barCol = compressedCol;
        else
          barCol = color.orange;
        s.candles.push({
          time: t,
          open: b.open,
          high: b.high,
          low: b.low,
          close: c,
          color: barCol,
          wickColor: barCol,
          borderColor: barCol
        });
      }
      const pc = i > 0 ? bars[i - 1].close : NaN;
      flags[0] = rising;
      flags[1] = falling;
      flags[2] = c > mid && pc <= prev;
      flags[3] = c < mid && pc >= prev;
      flags[4] = lt(c, upper);
      flags[5] = lt(c, lower);
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Kernel Channel Fill" }, colors: s.fill.slice() }],
        bgColors: s.bgColors.slice(),
        // the plotcandle output is always declared; its candles are drawn only with useBarColor (display.none else)
        plotCandles: { barColoring: s.candles.slice() },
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
  { id: "alert0", title: "Kernel Channel Long", message: "Kernel Channel Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Kernel Channel Short", message: "Kernel Channel Short {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "Price Crossed Kernel Channel Midline", message: "Price Crossed Kernel Channel Midline {{exchange}}:{{ticker}}" },
  { id: "alert3", title: "Price Crossed Kernel Channel Midline", message: "Price Crossed Kernel Channel Midline {{exchange}}:{{ticker}}" },
  { id: "alert4", title: "Price Above Kernel Channel Upper", message: "Price Above Kernel Channel Upper {{exchange}}:{{ticker}}" },
  { id: "alert5", title: "Price Below Kernel Channel Lower", message: "Price Below Kernel Channel Lower {{exchange}}:{{ticker}}" }
];
var KernelChannel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  alertConditions
};
export {
  KernelChannel,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
