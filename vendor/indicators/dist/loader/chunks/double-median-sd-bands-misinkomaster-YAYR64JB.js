import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/double-median-sd-bands-misinkomaster.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 27,
  mul: 1.4,
  src: "ohlc4",
  bias: true
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 27, min: 2, step: 1, group: "DMSDB | MisinkoMaster" },
  { id: "mul", type: "float", title: "Band Multiplier", defval: 1.4, min: 0, step: 0.01, group: "DMSDB | MisinkoMaster" },
  { id: "src", type: "source", title: "src", defval: "ohlc4", group: "DMSDB | MisinkoMaster" },
  { id: "bias", type: "bool", title: "Use Biased SD?", defval: true, group: "DMSDB | MisinkoMaster" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: color.white, lineWidth: 2 },
  { id: "plot1", title: "Lower Band", color: color.white, lineWidth: 2 }
];
var metadata = {
  title: "Double Median SD Bands | MisinkoMaster",
  shortTitle: "DMSDB | MisinkoMaster",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const hlen = Math.abs(Math.round(cfg.len / 2));
  const sqrtlen = Math.abs(Math.round(Math.sqrt(cfg.len)));
  const upLine = String(color.rgb(143, 0, 209));
  const upFill = String(color.rgb(143, 0, 209, 60));
  const downLine = String(color.rgb(255, 191, 0));
  const downFill = String(color.rgb(255, 191, 0, 60));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      let sd;
      if (cfg.bias) {
        sd = new WindowStdev(cfg.len);
      } else {
        const m = taStep.stdev();
        sd = { step: (v) => m.step(v, cfg.len, false), commit: () => m.commit() };
      }
      const mu = taStep.median(hlen);
      const ml = taStep.median(hlen);
      const dmu = taStep.median(sqrtlen);
      const dml = taStep.median(sqrtlen);
      const lx = taStep.crossover();
      const sx = taStep.crossunder();
      const s = {
        sd,
        mu,
        ml,
        dmu,
        dml,
        lx,
        sx,
        plot0: [],
        plot1: [],
        fillColors: [],
        // var col = color.white; var colT = color.white
        steps: [sd, mu, ml, dmu, dml, lx, sx],
        vars: { col: color.white, colT: color.white },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const sd = s.sd.step(src);
      const sdbu = src + sd * cfg.mul;
      const sdbl = src - sd * cfg.mul;
      const dmsdbu = s.dmu.step(s.mu.step(sdbu));
      const dmsdbl = s.dml.step(s.ml.step(sdbl));
      const l = s.lx.step(src, dmsdbu);
      const sh = s.sx.step(src, dmsdbl);
      const v = s.vars;
      if (l && !sh) {
        v.col = upLine;
        v.colT = upFill;
      }
      if (sh) {
        v.col = downLine;
        v.colT = downFill;
      }
      s.plot0[i] = { time: b.time, value: dmsdbu, color: v.col };
      s.plot1[i] = { time: b.time, value: dmsdbl, color: v.col };
      s.fillColors[i] = v.colT;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fillColors.slice() }]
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
var DoubleMedianSdBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DoubleMedianSdBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
