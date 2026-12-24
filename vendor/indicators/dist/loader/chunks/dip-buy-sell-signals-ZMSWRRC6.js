import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dip-buy-sell-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  pd: 22,
  bbl: 20,
  mult: 2,
  lb: 50,
  ph: 0.85,
  pl: 1.01,
  matDev: "ema",
  lenDev: 200,
  percentDev: 10,
  trTypeInputTrmad: "SMA",
  trLengthInputTrmad: 14,
  maTypeInputTrmad: "SMA",
  maLengthInputTrmad: 20,
  trmadLevelBuy: -3,
  trmadLevelSell: 3
};
var GROUP_VIX = "CM Williams Vix Fix";
var GROUP_DEV = "Deviation from MA";
var GROUP_TRMAD = "TRMAD";
var TRMAD_TYPES = ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"];
var inputConfig = [
  { id: "pd", type: "int", title: "LookBack Period Standard Deviation High", defval: 22, group: GROUP_VIX },
  { id: "bbl", type: "int", title: "Bolinger Band Length", defval: 20, group: GROUP_VIX },
  { id: "mult", type: "float", title: "Bollinger Band Standard Deviation Up", defval: 2, min: 1, max: 5, group: GROUP_VIX },
  { id: "lb", type: "int", title: "Look Back Period Percentile High", defval: 50, group: GROUP_VIX },
  { id: "ph", type: "float", title: "Highest Percentile", defval: 0.85, group: GROUP_VIX },
  { id: "pl", type: "float", title: "Lowest Percentile", defval: 1.01, group: GROUP_VIX },
  {
    id: "matDev",
    type: "string",
    title: "Moving Average Type",
    defval: "ema",
    options: ["ema", "sma", "rma", "vwma", "wma", "tema"],
    group: GROUP_DEV
  },
  { id: "lenDev", type: "int", title: "Length of MA", defval: 200, group: GROUP_DEV },
  { id: "percentDev", type: "float", title: "Deviation Percent", defval: 10, group: GROUP_DEV },
  { id: "trTypeInputTrmad", type: "string", title: "TR Type", defval: "SMA", options: TRMAD_TYPES, group: GROUP_TRMAD },
  { id: "trLengthInputTrmad", type: "int", title: "TR Length", defval: 14, min: 2, group: GROUP_TRMAD },
  { id: "maTypeInputTrmad", type: "string", title: "MA Type", defval: "SMA", options: TRMAD_TYPES, group: GROUP_TRMAD },
  { id: "maLengthInputTrmad", type: "int", title: "MA Length", defval: 20, min: 2, group: GROUP_TRMAD },
  { id: "trmadLevelBuy", type: "float", title: "TRMAD Buy Level", defval: -3, step: 0.1, group: GROUP_TRMAD },
  { id: "trmadLevelSell", type: "float", title: "TRMAD Sell Level", defval: 3, step: 0.1, group: GROUP_TRMAD }
];
var plotConfig = [];
var metadata = {
  title: "Dip Buy/Sell Signals (Vix Fix + MA Deviation + TRMAD)",
  shortTitle: "DipSig",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function maStep(kind, p) {
  switch (kind) {
    case "ema": {
      const m = taStep.ema(p);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "rma": {
      const m = taStep.rma(p);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "vwma":
      return new WindowVwma(p);
    case "wma": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, p), commit: () => m.commit() };
    }
    default: {
      const m = new WindowSma(p);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
  }
}
function maDev(t, p) {
  if (t === "tema") {
    const e1 = taStep.ema(p);
    const e2 = taStep.ema(p);
    const e3 = taStep.ema(p);
    return {
      step: (v) => {
        const a = e1.step(v) ?? NaN;
        const b = e2.step(a) ?? NaN;
        const c = e3.step(b) ?? NaN;
        return 3 * a - 3 * b + c;
      },
      commit: () => {
        e1.commit();
        e2.commit();
        e3.commit();
      }
    };
  }
  return maStep(t === "ema" || t === "rma" || t === "vwma" || t === "wma" ? t : "sma", p);
}
function maTrmad(length, type) {
  switch (type) {
    case "EMA":
      return maStep("ema", length);
    case "SMMA (RMA)":
      return maStep("rma", length);
    case "WMA":
      return maStep("wma", length);
    case "VWMA":
      return maStep("vwma", length);
    default:
      return maStep("sma", length);
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyColor = String(color.new(color.green, 60));
  return {
    init() {
      const hiClose = new WindowExtreme(false, cfg.pd);
      const sd = new WindowStdev(cfg.bbl);
      const mid = new WindowSma(cfg.bbl);
      const hiWvf = new WindowExtreme(false, cfg.lb);
      const ma1Dev = maDev(cfg.matDev, cfg.lenDev);
      const tr = taStep.tr(true);
      const atrTrmad = maTrmad(cfg.trLengthInputTrmad, cfg.trTypeInputTrmad);
      const maClose = maTrmad(cfg.maLengthInputTrmad, cfg.maTypeInputTrmad);
      const s = {
        hiClose,
        sd,
        mid,
        hiWvf,
        ma1Dev,
        tr,
        atrTrmad,
        maClose,
        markers: [],
        steps: [hiClose, sd, mid, hiWvf, ma1Dev, tr, atrTrmad, maClose],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const vol = b.volume ?? NaN;
      const hiClose = s.hiClose.step(close);
      const wvf = (hiClose - b.low) / hiClose * 100;
      const sd = s.sd.step(wvf);
      const midLine = s.mid.step(wvf);
      const hiWvf = s.hiWvf.step(wvf);
      const ma1Dev = s.ma1Dev.step(close, vol) ?? NaN;
      const atrTrmad = s.atrTrmad.step(s.tr.step(b.high, b.low, close), vol) ?? NaN;
      const maClose = s.maClose.step(close, vol) ?? NaN;
      const sDev = cfg.mult * sd;
      const upperBand = midLine + sDev;
      const rangeHigh = hiWvf * cfg.ph;
      const cond1VixLime = ge(wvf, upperBand) || ge(wvf, rangeHigh);
      const defVal = (close - ma1Dev) / ma1Dev * 100;
      const cond2DevBuy = lt(defVal, -cfg.percentDev);
      const cond2DevSell = gt(defVal, cfg.percentDev);
      const distanceTrmad = close - maClose;
      const ratio = distanceTrmad / atrTrmad;
      const trmadVal = Number.isFinite(ratio) ? ratio : 0;
      const cond3TrmadBuy = lt(trmadVal, cfg.trmadLevelBuy);
      const cond3TrmadSell = gt(trmadVal, cfg.trmadLevelSell);
      const buySignal = cond1VixLime && cond2DevBuy && cond3TrmadBuy;
      const sellSignal = cond1VixLime && cond2DevSell && cond3TrmadSell;
      if (buySignal)
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: buyColor, size: "small" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var DipBuySellSignals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DipBuySellSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
