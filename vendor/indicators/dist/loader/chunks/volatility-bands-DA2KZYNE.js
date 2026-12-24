import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-bands.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var UPPER_OUTER = String(color.rgb(255, 82, 82, 90));
var LOWER_OUTER = String(color.rgb(0, 230, 119, 90));
var UPPER_INNER = String(color.rgb(255, 82, 82, 69));
var LOWER_INNER = String(color.rgb(0, 230, 119, 69));
var plotConfig = [
  { id: "plot0", title: "UMA", color: color.lime, lineWidth: 1 },
  { id: "plot1", title: "Volatility Band", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Volatility Band", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Volatility Deviation Band 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Volatility Deviation Band 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Volatility Deviation Band 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Volatility Deviation Band 2", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Volatility Bands",
  shortTitle: "VB",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (x, y) => Number.isFinite(x) ? x : y;
function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  return 1 - Math.exp(-1 * Math.pow(x, 2)) * (0.254829592 * t - 0.284496736 * Math.pow(t, 2) + 1.421413741 * Math.pow(t, 3) - 1.453152027 * Math.pow(t, 4) + 1.061405429 * Math.pow(t, 5));
}
function dev(v, k, input, mu) {
  const d = Math.pow(input - mu, 2);
  const x = Math.abs(input - nz(v.prevInput[k], input));
  const b0 = erf(x);
  v.variance[k] = b0 * d + (1 - b0) * nz(v.variance[k], d);
  v.prevInput[k] = input;
  return Math.sqrt(v.variance[k]);
}
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study() {
  return {
    init() {
      const s = {
        plots: Array.from({ length: 7 }, () => []),
        steps: [],
        vars: { prevInput: new Array(6).fill(NaN), variance: new Array(6).fill(NaN), out: NaN, prevClose: NaN, prevUma: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const c = bars[i].close;
      const time = bars[i].time;
      const prevClose = i > 0 ? v.prevClose : NaN;
      const b0 = erf(Math.abs(Math.log(c / nz(prevClose, c))));
      const out = b0 * c + (1 - b0) * nz(v.out, c);
      v.out = out;
      v.prevClose = c;
      const mid = Math.log(out);
      const hi = Math.log(bars[i].high);
      const lo = Math.log(bars[i].low);
      const u0Band = mid + dev(v, 0, hi, mid);
      const d0Band = mid - dev(v, 1, lo, mid);
      let tempD = Math.min(Math.abs(hi - u0Band), Math.abs(hi - d0Band));
      const u1BandD = eq(Math.abs(hi - u0Band), tempD) ? u0Band : d0Band;
      const u1Band = u0Band + dev(v, 2, hi, u1BandD);
      tempD = Math.min(Math.abs(lo - d0Band), Math.abs(lo - u0Band));
      const d1BandD = eq(Math.abs(lo - d0Band), tempD) ? d0Band : u0Band;
      const d1Band = d0Band - dev(v, 3, lo, d1BandD);
      tempD = Math.min(Math.abs(hi - u1Band), Math.abs(hi - d0Band), Math.abs(hi - mid));
      const u2BandD = eq(Math.abs(hi - u1Band), tempD) ? u1Band : eq(Math.abs(hi - d0Band), tempD) ? d0Band : mid;
      const u2Band = u1Band + dev(v, 4, hi, u2BandD);
      tempD = Math.min(Math.abs(lo - d1Band), Math.abs(lo - u0Band), Math.abs(lo - mid));
      const d2BandD = eq(Math.abs(lo - d1Band), tempD) ? d1Band : eq(Math.abs(lo - u0Band), tempD) ? u0Band : mid;
      const d2Band = d1Band - dev(v, 5, lo, d2BandD);
      const prev = i > 0 ? v.prevUma : NaN;
      v.prevUma = out;
      const col = gt(out, prev) ? color.lime : gt(prev, out) ? color.red : color.navy;
      const p = s.plots;
      p[0][i] = { time, value: fin(out), color: col };
      p[1][i] = { time, value: fin(Math.exp(u0Band)) };
      p[2][i] = { time, value: fin(Math.exp(d0Band)) };
      p[3][i] = { time, value: fin(Math.exp(u2Band)) };
      p[4][i] = { time, value: fin(Math.exp(u1Band)) };
      p[5][i] = { time, value: fin(Math.exp(d1Band)) };
      p[6][i] = { time, value: fin(Math.exp(d2Band)) };
    },
    copyVars: (v) => ({ ...v, prevInput: v.prevInput.slice(), variance: v.variance.slice() }),
    result(s) {
      const fill = (plot1, plot2, c) => ({ plot1, plot2, options: { color: c } });
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          fill("plot4", "plot1", UPPER_OUTER),
          // fill(cloud_uuu_2, uuu)
          fill("plot5", "plot2", LOWER_OUTER),
          // fill(cloud_ddd_1, ddd)
          fill("plot3", "plot4", UPPER_INNER),
          // fill(cloud_uuu_1, cloud_uuu_2)
          fill("plot5", "plot6", LOWER_INNER)
          // fill(cloud_ddd_1, cloud_ddd_2)
        ]
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var VolatilityBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolatilityBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
