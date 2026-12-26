import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/lgmm-multivariate-poly-latent-states.ts
import { taStep, array, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  trainBars: 252,
  polyDeg: 2,
  nStates: 3,
  stdMult: 2,
  gmmParams: ""
};
var inputConfig = [
  { id: "src", type: "source", title: "Price source", defval: "close" },
  { id: "trainBars", type: "int", title: "Training window", defval: 252, min: 50 },
  { id: "polyDeg", type: "int", title: "Polynomial degree", defval: 2, min: 1, max: 2, step: 1 },
  // Pine options = [1, 2]
  { id: "nStates", type: "int", title: "Hidden states (K\u22643)", defval: 3, min: 1, max: 3 },
  { id: "stdMult", type: "float", title: "Band width (\xD7\u03C3)", defval: 2, min: 0.5 },
  { id: "gmmParams", type: "string", title: "Offline \u03BC,\u03C3 pairs (\u03BC1,\u03C31;\u03BC2,\u03C32; \u2026)", defval: "" }
];
var UPPER_COL = String(color.new(color.green, 0));
var LOWER_COL = String(color.new(color.red, 0));
var FILL_COL = String(color.new(color.gray, 85));
var plotConfig = [
  { id: "plot0", title: "Fair value", color: color.orange, lineWidth: 1 },
  { id: "plot1", title: "Upper band", color: UPPER_COL, lineWidth: 1 },
  { id: "plot2", title: "Lower band", color: LOWER_COL, lineWidth: 1 }
];
var metadata = {
  title: "LGMM (flat buffers) \u2014 multivariate poly + latent states",
  shortTitle: "LGMM (flat buffers) \u2014 multivariate poly + latent states",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var toNumber = (s) => s.trim() === "" ? NaN : Number(s);
function get(arr, i) {
  if (i < 0 || i >= arr.length)
    throw new Error(`Index ${i} is out of bounds, array size is ${arr.length}`);
  return arr[i];
}
function normalPdf(x, mu, sigma) {
  const inv = 1 / (Math.sqrt(2 * Math.PI) * sigma);
  return inv * Math.exp(-Math.pow(x - mu, 2) / (2 * Math.pow(sigma, 2)));
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { trainBars, polyDeg, nStates, stdMult, gmmParams } = cfg;
  const value = barSource(cfg.src);
  const d = (Number(polyDeg) === 1 ? 2 : 3) + nStates;
  const mat = (i, j) => i * d + j;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const sd = taStep.stdev();
      const buyX = taStep.crossover();
      const sellX = taStep.crossunder();
      const s = {
        sd,
        buyX,
        sellX,
        fair: [],
        upper: [],
        lower: [],
        markers: [],
        steps: [sd, buyX, sellX],
        vars: {
          aFlat: new Array(d * d).fill(0),
          // sum x x'
          bVec: new Array(d).fill(0),
          // sum x y
          histFeat: new Array(trainBars * d).fill(NaN),
          histY: new Array(trainBars).fill(NaN),
          ptr: 0,
          seen: 0
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.fair, s.upper, s.lower];
      return s;
    },
    copyVars: (v) => ({ ...v, aFlat: v.aFlat.slice(), bVec: v.bVec.slice(), histFeat: v.histFeat.slice(), histY: v.histY.slice() }),
    bar(s, bi, bars) {
      const v = s.vars;
      const { aFlat, bVec, histFeat, histY } = v;
      const t = bi;
      const p = new Array(nStates).fill(0);
      if (gmmParams.length > 0) {
        const parts = gmmParams.split(";");
        for (let k = 0; k <= Math.min(parts.length - 1, nStates - 1); k++) {
          const f = get(parts, k).split(",");
          const mu = toNumber(get(f, 0));
          const sgRaw = toNumber(get(f, 1));
          const sg = isNaN(sgRaw) ? NaN : Math.max(sgRaw, 1e-6);
          p[k] = normalPdf(t, mu, sg);
        }
      } else {
        const seg = trainBars / nStates;
        for (let k = 0; k <= nStates - 1; k++) {
          const mid = (k + 0.5) * seg;
          const dist = Math.abs(t - (bi - mid));
          p[k] = Math.max(0, 1 - dist / seg);
        }
      }
      const sumP = array.sum(p);
      for (let k = 0; k <= nStates - 1; k++)
        p[k] = p[k] / sumP;
      const x = [1, t];
      if (Number(polyDeg) === 2)
        x.push(t * t);
      for (let k = 0; k <= nStates - 1; k++)
        x.push(p[k]);
      const y = value(bars[bi]);
      const windowFull = v.seen >= trainBars;
      const base = v.ptr * d;
      if (windowFull) {
        const oldY = histY[v.ptr];
        for (let i = 0; i < d; i++) {
          const oldXi = histFeat[base + i];
          if (!isNaN(oldXi)) {
            bVec[i] = bVec[i] - oldXi * oldY;
            for (let j = 0; j < d; j++) {
              const idx = mat(i, j);
              aFlat[idx] = aFlat[idx] - oldXi * histFeat[base + j];
            }
          }
        }
      }
      for (let i = 0; i < d; i++)
        histFeat[base + i] = x[i];
      histY[v.ptr] = y;
      for (let i = 0; i < d; i++) {
        const xi = x[i];
        bVec[i] = bVec[i] + xi * y;
        for (let j = 0; j < d; j++) {
          const idx = mat(i, j);
          aFlat[idx] = aFlat[idx] + xi * x[j];
        }
      }
      v.ptr = (v.ptr + 1) % trainBars;
      v.seen = v.seen + 1;
      let pred = NaN;
      if (v.seen >= trainBars) {
        const a = aFlat.slice();
        const b = bVec.slice();
        for (let k = 0; k < d; k++) {
          let piv = a[mat(k, k)];
          piv = lt(Math.abs(piv), 1e-9) ? 1e-9 : piv;
          const inv = 1 / piv;
          for (let j = 0; j < d; j++) {
            const idx = mat(k, j);
            a[idx] = a[idx] * inv;
          }
          b[k] = b[k] * inv;
          for (let i = 0; i < d; i++) {
            if (i !== k) {
              const factor = a[mat(i, k)];
              if (gt(Math.abs(factor), 1e-12)) {
                for (let j = 0; j < d; j++) {
                  const idx = mat(i, j);
                  a[idx] = a[idx] - factor * a[mat(k, j)];
                }
                b[i] = b[i] - factor * b[k];
              }
            }
          }
        }
        let dot = 0;
        for (let i = 0; i < d; i++)
          dot += b[i] * x[i];
        pred = dot;
      }
      const res = isNaN(pred) ? NaN : y - pred;
      let entropy = 0;
      for (let k = 0; k <= nStates - 1; k++) {
        const pk = p[k];
        entropy -= pk * Math.log(pk + 1e-12);
      }
      const wFac = 1 + entropy / Math.log(nStates);
      const band = s.sd.step(res, trainBars) * wFac;
      const upper = pred + stdMult * band;
      const lower = pred - stdMult * band;
      const buy = s.buyX.step(lower, y);
      const sell = s.sellX.step(upper, y);
      const time = bars[bi].time;
      if (buy)
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: color.green, size: "tiny" });
      if (sell)
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
      s.fair[bi] = { time, value: fin(pred), color: color.orange };
      s.upper[bi] = { time, value: fin(upper), color: UPPER_COL };
      s.lower[bi] = { time, value: fin(lower), color: LOWER_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.fair.slice(), plot1: s.upper.slice(), plot2: s.lower.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { color: FILL_COL } }],
        markers: s.markers.slice()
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
var LgmmMultivariatePolyLatentStates = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LgmmMultivariatePolyLatentStates,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
