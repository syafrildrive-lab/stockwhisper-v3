import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/laguerre-ultimate-explorations-multicator.ts
import { taStep, math } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  period: 20,
  lag: 0.5,
  laguerreMode: 3,
  periodRMS: 100
};
var inputConfig = [
  { id: "source", type: "source", title: "Source Series", defval: "close" },
  { id: "period", type: "float", title: "Laguerre Period", defval: 20, min: 1, step: 2, group: "Laguerre options" },
  { id: "lag", type: "float", title: "Laguerre Lag", defval: 0.5, min: -0.5, max: 0.95, step: 0.05, group: "Laguerre options" },
  { id: "laguerreMode", type: "int", title: "Laguerre Mode", defval: 3, min: 0, max: 4, step: 1, tooltip: "This option determines the lag mode", group: "Laguerre options" },
  { id: "periodRMS", type: "int", title: "RMS Period", defval: 100, min: 5, step: 5, group: "Oscillator Only Option" }
];
var RIBBON_COL = "#8080FF";
var RIBBON_PERIODS = Array.from({ length: 58 }, (_v, k) => k + 2);
var plotConfig = [
  { id: "plot0", title: "Laguerre Oscillator", color: RIBBON_COL, lineWidth: 1 },
  ...RIBBON_PERIODS.map((p, k) => ({ id: `plot${k + 1}`, title: `Laguerre ${p}`, color: RIBBON_COL, lineWidth: 1, forceOverlay: true })),
  { id: "plot59", title: "Ultimate Smoother", color: "#FFCC00", lineWidth: 1, forceOverlay: true },
  { id: "plot60", title: "Laguerre Filter", color: "#990099", lineWidth: 2, forceOverlay: true }
];
var metadata = {
  title: "[Pandora] Laguerre Ultimate Explorations Multicator",
  shortTitle: "LUEM",
  overlay: false
};
var nz = (x, y = 0) => isNaN(x) ? y : x;
var LaguerreMulti = class {
  constructor(period, lag, mode) {
    this.lag = lag;
    this.mode = mode;
    const SQRT2 = math.sqrt(2);
    const omega = Math.PI * SQRT2 / Math.max(1, period);
    const alpha = math.exp(-omega);
    this.coef1 = math.cos(omega) * 2 * alpha;
    this.coef2 = math.pow(alpha, 2);
    this.coef0 = (1 + this.coef1 + this.coef2) * 0.25;
  }
  coef0;
  coef1;
  coef2;
  /** Values of the last committed bar (src[1], src[2], ultis[1], ultis[2], lerp1..4[1], filt[1]) */
  s1 = NaN;
  s2 = NaN;
  u1 = NaN;
  u2 = NaN;
  l1p = NaN;
  l2p = NaN;
  l3p = NaN;
  l4p = NaN;
  fp = NaN;
  /** Values of the bar stepped last */
  s = NaN;
  l1 = NaN;
  l2 = NaN;
  l3 = NaN;
  l4 = NaN;
  stepped = false;
  ultis = NaN;
  lagFilt = NaN;
  filt = NaN;
  step(s) {
    const { coef0, coef1, coef2, lag, mode, s1, s2, u1, u2, l1p, l2p, l3p, l4p } = this;
    const u = (1 - coef0) * s + (2 * coef0 - coef1) * nz(s1, s) - (coef0 - coef2) * nz(s2, nz(s1, s)) + coef1 * nz(u1, s) - coef2 * nz(u2, nz(u1, s));
    const l1 = nz(u1, u) + lag * (nz(l1p, u) - nz(u1, u));
    const l2 = nz(l1p, l1) + lag * (nz(l2p, l1) - nz(l1p, l1));
    const l3 = nz(l2p, l2) + lag * (nz(l3p, l2) - nz(l2p, l2));
    const l4 = nz(l3p, l3) + lag * (nz(l4p, l3) - nz(l1p, l1));
    this.s = s;
    this.l1 = l1;
    this.l2 = l2;
    this.l3 = l3;
    this.l4 = l4;
    this.ultis = u;
    this.lagFilt = mode === 4 ? 0.0625 * (u + l1 * 4 + l2 * 6 + l3 * 4 + l4) : mode === 3 ? 0.125 * (u + l1 * 3 + l2 * 3 + l3) : mode === 2 ? 0.25 * (u + l1 * 2 + l2) : mode === 1 ? 0.5 * (u + l1) : u;
    this.filt = -lag * u + nz(u1) + lag * nz(this.fp);
    this.stepped = true;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.s2 = this.s1;
    this.s1 = this.s;
    this.u2 = this.u1;
    this.u1 = this.ultis;
    this.l1p = this.l1;
    this.l2p = this.l2;
    this.l3p = this.l3;
    this.l4p = this.l4;
    this.fp = this.filt;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const main = new LaguerreMulti(cfg.period, cfg.lag, cfg.laguerreMode);
      const ribbon = RIBBON_PERIODS.map((p) => new LaguerreMulti(p, cfg.lag, cfg.laguerreMode));
      const ms = taStep.sma();
      const s = {
        main,
        ribbon,
        ms,
        plotData: Array.from({ length: RIBBON_PERIODS.length + 3 }, () => []),
        steps: [main, ...ribbon, ms],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plotData;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = value(bars[i]) ?? NaN;
      const main = s.main;
      main.step(v);
      const d = main.ultis - main.filt;
      const ms = s.ms.step(math.pow(d, 2), cfg.periodRMS);
      const rms = math.sqrt(ms);
      const osc = math.sign(rms) === 0 ? 0 : d / rms;
      const p = s.plotData;
      p[0][i] = { time, value: fin(osc) };
      for (let k = 0; k < RIBBON_PERIODS.length; k++) {
        const r = s.ribbon[k];
        r.step(v);
        p[k + 1][i] = { time, value: fin(r.lagFilt) };
      }
      p[59][i] = { time, value: fin(main.ultis) };
      p[60][i] = { time, value: fin(main.lagFilt) };
    },
    result(s) {
      const plots = { plot0: s.plotData[0].slice() };
      RIBBON_PERIODS.forEach((_p, k) => {
        plots[`plot${k + 1}`] = s.plotData[k + 1].slice();
      });
      plots.plot59 = s.plotData[59].slice();
      plots.plot60 = s.plotData[60].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 1, options: { title: "Upper Level", color: "#FF000080", linestyle: "dotted" } },
          { value: 0, options: { title: "Zero Level", color: "#EEEEEE", linestyle: "dashed" } },
          { value: -1, options: { title: "Lower Level", color: "#00FF0080", linestyle: "dotted" } }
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
var LaguerreUltimateExplorationsMulticator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LaguerreUltimateExplorationsMulticator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
