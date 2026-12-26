import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-trailing.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  mult: 7.5,
  len: 26,
  smooth: 15,
  gdFactor: -1.2,
  atrLen: 100,
  atrSmooth: 20,
  plotSmooth: 3,
  cloudWidth: 1,
  upcol: "#f23645",
  dncol: "#089981"
};
var inputConfig = [
  { id: "mult", type: "float", title: "Mult", defval: 7.5, min: 1, step: 0.1 },
  { id: "len", type: "int", title: "Len", defval: 26, min: 2 },
  { id: "smooth", type: "int", title: "Smoothness", defval: 15, min: 1, step: 1 },
  { id: "gdFactor", type: "float", title: "GD Factor", defval: -1.2, step: 0.1 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 100, min: 1 },
  { id: "atrSmooth", type: "int", title: "ATR Smoothing", defval: 20, min: 1 },
  { id: "plotSmooth", type: "int", title: "Plot Smoothing", defval: 3, min: 1 },
  { id: "cloudWidth", type: "float", title: "Cloud width", defval: 1, min: 0, step: 0.5 },
  { id: "upcol", type: "color", title: "Bearish Color", defval: "#f23645" },
  { id: "dncol", type: "color", title: "Bullish Color", defval: "#089981" }
];
var CLOUD_LINE = String(color.new(color.gray, 100));
var plotConfig = [
  { id: "plot0", title: "Smart Trailing", color: "#089981", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Cloud", color: CLOUD_LINE, lineWidth: 1, style: "linebr", display: "none" }
];
var metadata = {
  title: "Dynamic Trailing (Zeiierman)",
  shortTitle: "Dynamic Trailing (Zeiierman)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (x) => isNaN(x) ? 0 : x;
var copyExtreme = (e) => ({ buf: e.buf.slice(), ext: e.ext, extBar: e.extBar });
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ring = cfg.len + 1;
  const f = cfg.gdFactor;
  const c1 = -f * f * f;
  const c2 = 3 * f * f + 3 * f * f * f;
  const c3 = -6 * f * f - 3 * f - 3 * f * f * f;
  const c4 = 1 + 3 * f + f * f * f + 3 * f * f;
  const gd = (h, x) => {
    const e1 = h[0].step(x);
    const e2 = h[1].step(e1);
    const e3 = h[2].step(e2);
    return c1 * e3 + c2 * e2 + c3 * e1 + c4 * x;
  };
  const extreme = (e, isLow, i, x) => {
    const buf = e.buf;
    buf[i % ring] = x;
    if (isNaN(e.ext) || i - e.extBar >= cfg.len) {
      e.ext = NaN;
      for (let k = 0; k < cfg.len && i - k >= 0; k++) {
        const v = buf[(i - k) % ring];
        if (!isNaN(v) && (isNaN(e.ext) || (isLow ? v <= e.ext : v >= e.ext))) {
          e.ext = v;
          e.extBar = i - k;
        }
      }
    } else if (isLow ? x < e.ext : x > e.ext) {
      e.ext = x;
      e.extBar = i;
    }
    return i < cfg.len - 1 ? NaN : e.ext;
  };
  const dnFill = String(color.new(cfg.dncol, 80));
  const upFill = String(color.new(cfg.upcol, 80));
  const newExtreme = () => ({ buf: new Array(ring).fill(NaN), ext: NaN, extBar: -1 });
  return {
    init() {
      const s = {
        rawAtr: taStep.sma(),
        atrEma: taStep.ema(cfg.atrSmooth),
        gdHigh: [taStep.hma(cfg.len), taStep.hma(cfg.len), taStep.hma(cfg.len)],
        gdLow: [taStep.hma(cfg.len), taStep.hma(cfg.len), taStep.hma(cfg.len)],
        up: taStep.sma(),
        down: taStep.sma(),
        tAEma: taStep.ema(cfg.plotSmooth),
        tZEma: taStep.ema(cfg.plotSmooth),
        hl2: [],
        atr: [],
        d: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        steps: [],
        vars: { lPrev: NaN, uPrev: NaN, tPrev: NaN, lowest: newExtreme(), highest: newExtreme() },
        lists: [],
        series: []
      };
      s.steps = [s.rawAtr, s.atrEma, ...s.gdHigh, ...s.gdLow, s.up, s.down, s.tAEma, s.tZEma];
      s.series = [s.hl2, s.atr, s.d, s.plot0, s.plot1, s.fillColors];
      return s;
    },
    copyVars: (v) => ({ ...v, lowest: copyExtreme(v.lowest), highest: copyExtreme(v.highest) }),
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const hl2 = (b.high + b.low) / 2;
      s.hl2[i] = hl2;
      const p = i > 0 ? s.hl2[i - 1] : NaN;
      const tr = Math.max(p - Math.min(b.low, p), Math.max(b.high - b.low, p - b.high));
      const raw = s.rawAtr.step(tr, cfg.atrLen) ?? NaN;
      const atr = s.atrEma.step(raw) ?? NaN;
      const atr1 = i > 0 ? s.atr[i - 1] : NaN;
      s.atr[i] = atr;
      let u = hl2 + cfg.mult * atr;
      let l = hl2 - cfg.mult * atr;
      const prevL = nz(v.lPrev);
      const prevU = nz(v.uPrev);
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      l = gt(l, prevL) || lt(close1, prevL) ? l : prevL;
      u = lt(u, prevU) || gt(close1, prevU) ? u : prevU;
      let dir;
      if (isNaN(atr1))
        dir = 1;
      else if (eq(v.tPrev, prevU))
        dir = gt(close, u) ? -1 : 1;
      else
        dir = lt(close, l) ? 1 : -1;
      s.d[i] = dir;
      const t = dir === -1 ? l : u;
      v.lPrev = l;
      v.uPrev = u;
      v.tPrev = t;
      const gdHigh = gd(s.gdHigh, b.high);
      const gdLow = gd(s.gdLow, b.low);
      const up = s.up.step(gdHigh + atr * cfg.mult, cfg.smooth) ?? NaN;
      const down = s.down.step(gdLow - atr * cfg.mult, cfg.smooth) ?? NaN;
      let tA;
      if (gt(close, t)) {
        tA = (t + down + (extreme(v.lowest, true, i, close) + atr)) / 3;
      } else {
        tA = (t + up + (extreme(v.highest, false, i, close) + atr)) / 3;
      }
      const tZ = gt(close, tA) ? tA + atr * cfg.cloudWidth : tA - atr * cfg.cloudWidth;
      const tAPlot = s.tAEma.step(tA) ?? NaN;
      const tZPlot = s.tZEma.step(tZ) ?? NaN;
      const above = gt(close, tAPlot);
      const same = i > 0 && (dir < 0 && s.d[i - 1] < 0 || dir > 0 && s.d[i - 1] > 0);
      s.plot0[i] = { time: b.time, value: same ? tAPlot : NaN, color: above ? cfg.dncol : cfg.upcol };
      s.plot1[i] = { time: b.time, value: tZPlot, color: CLOUD_LINE };
      s.fillColors[i] = above ? dnFill : upFill;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Cloud" }, colors: s.fillColors.slice() }
        ]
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
var DynamicTrailing = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicTrailing,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
