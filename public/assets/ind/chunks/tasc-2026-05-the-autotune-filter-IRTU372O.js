import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2026-05-the-autotune-filter.ts
var defaultInputs = {
  source: "close",
  window: 20,
  output: "Tuned band-pass filter"
};
var inputConfig = [
  { id: "source", type: "source", title: "Source:", defval: "close" },
  { id: "window", type: "int", title: "Window:", defval: 20, min: 3 },
  {
    id: "output",
    type: "string",
    title: "Output:",
    defval: "Tuned band-pass filter",
    options: ["High-pass filter", "Min. correlation", "Dominant cycle", "Tuned band-pass filter"]
  }
];
var plotConfig = [
  { id: "plot0", title: "Series", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "TASC 2026.05 The AutoTune Filter",
  shortTitle: "AutoTune",
  overlay: false
};
var nz = (x, y = 0) => isNaN(x) ? y : x;
function rollingSumAt(x, i, len) {
  if (i < len - 1)
    return NaN;
  let s = 0;
  for (let j = i - len + 1; j <= i; j++)
    s += x[j];
  return s;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const w = cfg.window;
  const value = barSource(cfg.source);
  const wc = 1.414 * Math.PI / w;
  const q = Math.exp(-wc);
  const c1 = 2 * q * Math.cos(wc);
  const c2 = q * q;
  const a0 = 0.25 * (1 + c1 + c2);
  const bw = 0.25;
  const acf = new Array(w).fill(NaN);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        hp: [],
        hp2: [],
        sx: [],
        sxx: [],
        minCorr: [],
        dc: [],
        bp: [],
        plot: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.src, s.hp, s.hp2, s.sx, s.sxx, s.minCorr, s.dc, s.bp, s.plot];
      return s;
    },
    bar(st, b, bars) {
      const { src, hp, sx, sxx, minCorr, dc, bp } = st;
      src[b] = value(bars[b]);
      const sAt = (i) => i >= 0 ? src[i] : NaN;
      let res = 0;
      if (b >= 4) {
        res = a0 * (src[b] - 2 * src[b - 1] + src[b - 2]) + c1 * nz(hp[b - 1]) - c2 * nz(hp[b - 2]);
      }
      hp[b] = res;
      st.hp2[b] = res * res;
      sx[b] = rollingSumAt(hp, b, w);
      sxx[b] = rollingSumAt(st.hp2, b, w);
      const h = (j) => j >= 0 ? hp[j] : NaN;
      for (let i = 0; i < w; i++) {
        const lag = i + 1;
        let sxy = NaN;
        if (b - lag >= 0) {
          sxy = 0;
          for (let j = 0; j < w; j++)
            sxy += h(b - j) * h(b - lag - j);
        }
        const sy = b - lag >= 0 ? sx[b - lag] : NaN;
        const syy = b - lag >= 0 ? sxx[b - lag] : NaN;
        const cov = w * sxy - sx[b] * sy;
        const vx = w * sxx[b] - sx[b] * sx[b];
        const vy = w * syy - sy * sy;
        const den = Math.sqrt(vx * vy);
        const corr = den === 0 ? NaN : cov / den;
        acf[i] = nz(corr, 1);
      }
      let mc = acf[0];
      for (let i = 1; i < w; i++)
        if (acf[i] < mc)
          mc = acf[i];
      minCorr[b] = mc;
      let d = (acf.indexOf(mc) + 1) * 2;
      const prev = b > 0 ? dc[b - 1] : NaN;
      if (!isNaN(prev))
        d = Math.min(Math.max(d, prev - 2), prev + 2);
      dc[b] = d;
      const w0 = 2 * Math.PI / dc[b];
      const l1 = Math.cos(w0);
      const g1 = Math.cos(w0 * bw);
      const s1 = 1 / g1 - Math.sqrt(1 / (g1 * g1) - 1);
      let r = 0;
      if (b >= 3) {
        r = 0.5 * (1 - s1) * (sAt(b) - sAt(b - 2)) + l1 * (1 + s1) * nz(bp[b - 1]) - s1 * nz(bp[b - 2]);
      }
      bp[b] = r;
      const out = cfg.output === "High-pass filter" ? hp : cfg.output === "Min. correlation" ? minCorr : cfg.output === "Dominant cycle" ? dc : bp;
      st.plot[b] = { time: bars[b].time, value: out[b] };
    },
    result(st) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: st.plot.slice() },
        // hline(0, title = "Zero line"): Pine default colour, dashed, width 1
        hlines: [{ value: 0, options: { title: "Zero line", color: "#787B86", linestyle: "dashed", linewidth: 1 } }]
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
var TascAutoTuneFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TascAutoTuneFilter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
