import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2025-02-autocorrelation.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 20,
  useTestSignal: false,
  lagRange: "0-32"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 20 },
  { id: "useTestSignal", type: "bool", title: "Use test signal", defval: false },
  { id: "lagRange", type: "string", title: "Lag range", defval: "0-32", options: ["0-32", "33-65", "66-98"] }
];
var plotConfig = Array.from({ length: 32 }, (_v, k) => ({
  id: `plot${k}`,
  title: "S",
  color: "#2962FF",
  lineWidth: 2,
  display: "pane"
}));
var metadata = {
  title: "TASC 2025.02 Autocorrelation Indicator",
  shortTitle: "ACI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var lt = (a, b) => b - a > EPS;
function rollingSum(x, len, i) {
  if (i < len - 1)
    return NaN;
  let s = 0;
  for (let j = i - len + 1; j <= i; j++)
    s += x[j];
  return s;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = cfg.length;
  const value = barSource(cfg.src);
  const lo = cfg.lagRange === "0-32" ? 0 : cfg.lagRange === "33-65" ? 33 : 66;
  const a1 = Math.exp(-1.414 * Math.PI / length);
  const c2 = 2 * a1 * Math.cos(1.414 * Math.PI / length);
  const c3 = -a1 * a1;
  const c1 = (1 + c2 - c3) / 4;
  const nz = (x) => isNaN(x) ? 0 : x;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        filt: [],
        sq: [],
        sx: [],
        sxx: [],
        plots: Array.from({ length: 32 }, () => []),
        steps: [],
        // var array<float> corr; var array<color> col = #00000000
        vars: { corr: new Array(101).fill(0), col: new Array(101).fill("transparent") },
        lists: [],
        series: []
      };
      s.series = [s.src, s.filt, s.sq, s.sx, s.sxx, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const { src, filt, sx, sxx } = s;
      src[i] = value(bars[i]);
      if (cfg.useTestSignal) {
        filt[i] = Math.sin(2 * Math.PI * i / 30);
      } else {
        let us = src[i];
        if (i >= 4) {
          us = (1 - c1) * src[i] + (2 * c1 - c2) * src[i - 1] - (c1 + c3) * src[i - 2] + c2 * nz(filt[i - 1]) + c3 * nz(filt[i - 2]);
        }
        filt[i] = us;
      }
      s.sq[i] = filt[i] * filt[i];
      sx[i] = rollingSum(filt, length, i);
      sxx[i] = rollingSum(s.sq, length, i);
      const { corr, col } = s.vars;
      const at = (j) => j >= 0 ? filt[j] : NaN;
      for (let l = 0; l <= 99; l++) {
        let sxy = NaN;
        if (l <= i) {
          sxy = 0;
          for (let j = 0; j < length; j++)
            sxy += at(i - length + 1 + j) * at(i - l - length + 1 + j);
        }
        const sy = l <= i ? sx[i - l] : NaN;
        const syy = l <= i ? sxx[i - l] : NaN;
        const ca1 = length * sxx[i] - sx[i] * sx[i];
        const ca2 = length * syy - sy * sy;
        if (gt(ca1, 0) && gt(ca2, 0)) {
          const ca3 = length * sxy - sx[i] * sy;
          corr[l + 1] = ca3 / Math.sqrt(ca1 * ca2);
        }
      }
      for (let l = 1; l <= 99; l++) {
        const c = corr[l + 1];
        if (ge(c, 0))
          col[l] = color.rgb(255 * (1 - c), 255, 0);
        else if (lt(c, 0))
          col[l] = color.rgb(255, 255 * (1 + c), 0);
      }
      const t = bars[i].time;
      for (let k = 0; k < 32; k++)
        s.plots[k][i] = { time: t, value: lo + k + 1, color: col[lo + k] };
    },
    copyVars: (v) => ({ corr: v.corr.slice(), col: v.col.slice() }),
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var TascAutocorrelation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TascAutocorrelation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
