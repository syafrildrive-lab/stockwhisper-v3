import {
  WindowExtreme,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/iv-rank-vixfix-hv-proxy.ts
var defaultInputs = {
  ivSource: "VIXFix",
  lookbackIVR: 252,
  hvLen: 30,
  vixLen: 22,
  vixMult: 2
};
var inputConfig = [
  { id: "ivSource", type: "string", title: "IV Source (proxy)", defval: "VIXFix", options: ["VIXFix", "HV(30)"] },
  { id: "lookbackIVR", type: "int", title: "IVR Lookback (trading days ~1y)", defval: 252, min: 60 },
  { id: "hvLen", type: "int", title: "HV length (if HV mode)", defval: 30, min: 10 },
  { id: "vixLen", type: "int", title: "VIXFix length", defval: 22, min: 10 },
  { id: "vixMult", type: "float", title: "VIXFix stdev multiplier", defval: 2, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "IV Rank %", color: "#2962FF", lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_0", price: 0, title: "0%", color: "#787B86", linestyle: "dashed", linewidth: 1 },
  { id: "hline_50", price: 50, title: "50%", color: "#787B86", linestyle: "dashed", linewidth: 1 },
  { id: "hline_100", price: 100, title: "100%", color: "#787B86", linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "IV Rank (tasty-style) \u2014 VIXFix / HV Proxy",
  shortTitle: "IV Rank (tasty-style) \u2014 VIXFix / HV Proxy",
  overlay: false
};
var EPS = 1e-10;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const vixFix = cfg.ivSource === "VIXFix";
  return {
    init() {
      const hh = vixFix ? new WindowExtreme(false, cfg.vixLen) : null;
      const st = new WindowStdev(vixFix ? cfg.vixLen : cfg.hvLen);
      const ivHi = new WindowExtreme(false, cfg.lookbackIVR);
      const ivLo = new WindowExtreme(true, cfg.lookbackIVR);
      const s = { hh, st, ivHi, ivLo, plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.steps = [...hh ? [hh] : [], st, ivHi, ivLo];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      let iv;
      if (vixFix) {
        const hh = s.hh.step(b.high);
        const st = s.st.step(b.low);
        const raw = 100 * (hh - close) / hh;
        iv = Math.max(raw, cfg.vixMult * st);
      } else {
        const r = i > 0 ? Math.log(close / bars[i - 1].close) : NaN;
        iv = s.st.step(r) * Math.sqrt(252) * 100;
      }
      const ivHi = s.ivHi.step(iv);
      const ivLo = s.ivLo.step(iv);
      const ivRange = ivHi - ivLo;
      const ivr = ne(ivRange, 0) ? 100 * (iv - ivLo) / ivRange : NaN;
      s.plot0[i] = { time: b.time, value: Number.isFinite(ivr) ? ivr : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: hlineConfig.map((h) => ({
          value: h.price,
          options: { title: h.title, color: h.color, linestyle: h.linestyle, linewidth: h.linewidth }
        }))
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
var IvRankVixFixHvProxy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IvRankVixFixHvProxy,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
