import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aggressive-volume.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  periodoMedia: 14,
  tipoMedia: "SMA",
  mostrarMedia: true
};
var inputConfig = [
  { id: "periodoMedia", type: "int", title: "Per\xEDodo da M\xE9dia M\xF3vel", defval: 14, min: 1 },
  { id: "tipoMedia", type: "string", title: "Tipo de M\xE9dia M\xF3vel", defval: "SMA", options: ["SMA", "EMA", "WMA", "VWMA", "SMMA", "HMA"] },
  { id: "mostrarMedia", type: "bool", title: "Mostrar M\xE9dia M\xF3vel?", defval: true }
];
var COMMON = String(color.new(color.gray, 70));
var BUY = String(color.new(color.green, 0));
var SELL = String(color.new(color.red, 0));
var plotConfig = [
  { id: "plot0", title: "Volume Comum", color: COMMON, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Volume de Compra (Agress\xE3o)", color: BUY, lineWidth: 2, style: "columns" },
  { id: "plot2", title: "Volume de Venda (Agress\xE3o)", color: SELL, lineWidth: 2, style: "columns" },
  { id: "plot3", title: "M\xE9dia M\xF3vel do Volume de Agress\xE3o", color: color.orange, lineWidth: 2 }
];
var metadata = {
  title: "Aggressive Volume",
  shortTitle: "Aggressive Volume",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.periodoMedia;
  const P = (time, v, c) => ({ time, value: Number.isFinite(v) ? v : NaN, color: c });
  const maStep = () => {
    switch (cfg.tipoMedia) {
      case "SMA":
      case "SMMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = new WindowVwma(len);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = taStep.hma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const hma = cfg.tipoMedia !== "SMA" && cfg.tipoMedia !== "SMMA" && cfg.tipoMedia !== "EMA" && cfg.tipoMedia !== "WMA" && cfg.tipoMedia !== "VWMA";
  return {
    init() {
      const ma = maStep();
      const s = { ma, plot0: [], plot1: [], plot2: [], plot3: [], steps: [ma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      if (hma && i === 0 && Math.floor(len / 2) < 1) {
        throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      const b = bars[i];
      const time = b.time;
      const vol = b.volume ?? NaN;
      const corpo = Math.abs(b.close - b.open);
      let amplitude = b.high - b.low;
      amplitude = eq(amplitude, 0) ? 1e-4 : amplitude;
      const proporcao = corpo / amplitude;
      const direcao = gt(b.close, b.open) ? 1 : lt(b.close, b.open) ? -1 : 0;
      const delta = direcao * vol * proporcao;
      const pos = ge(delta, 0) ? delta : NaN;
      const neg = lt(delta, 0) ? -delta : NaN;
      const media = s.ma.step(pos, vol);
      s.plot0[i] = P(time, vol, COMMON);
      s.plot1[i] = P(time, pos, BUY);
      s.plot2[i] = P(time, neg, SELL);
      s.plot3[i] = P(time, cfg.mostrarMedia ? media : NaN, color.orange);
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() }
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
var AggressiveVolume = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AggressiveVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
