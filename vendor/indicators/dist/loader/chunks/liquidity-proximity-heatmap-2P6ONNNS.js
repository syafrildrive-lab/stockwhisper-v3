import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-proximity-heatmap.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  leftLen: 20,
  rightLen: 20,
  bufferSize: 200,
  numPoints: 10,
  transInput: 30,
  themeName: "Viridis",
  calcBarsCount: 2e3
};
var inputConfig = [
  { id: "leftLen", type: "int", title: "Pivot Left Length", defval: 20 },
  { id: "rightLen", type: "int", title: "Pivot Right Length", defval: 20 },
  { id: "bufferSize", type: "int", title: "Historical Buffer Size", defval: 200, min: 10 },
  { id: "numPoints", type: "int", title: "Number of Points (P)", defval: 10, min: 1, max: 10 },
  { id: "transInput", type: "int", title: "Dot Transparency", defval: 30, min: 0, max: 100 },
  {
    id: "themeName",
    type: "string",
    title: "Color Theme",
    defval: "Viridis",
    options: ["Viridis", "Inferno", "Magma", "Plasma", "Cividis", "Turbo"]
  },
  { id: "calcBarsCount", type: "int", title: "Calculated bars", defval: 2e3, min: 1 }
];
var MAX_P = 10;
var plotConfig = [
  ...Array.from({ length: MAX_P }, (_v, k) => ({ id: `h${k + 1}`, title: `H${k + 1}`, color: "#787B86", lineWidth: 1, style: "circles" })),
  ...Array.from({ length: MAX_P }, (_v, k) => ({ id: `l${k + 1}`, title: `L${k + 1}`, color: "#787B86", lineWidth: 1, style: "circles" })),
  { id: "vwapH", title: "VWAP Highs", color: "#f23645", lineWidth: 1, style: "linebr" },
  { id: "vwapL", title: "VWAP Lows", color: "#089981", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Historical Liquidity Proximity Heatmap [LuxAlgo]",
  shortTitle: "LuxAlgo - HLPH",
  overlay: true
};
var PALETTE = [
  "#440154",
  "#482878",
  "#3e4989",
  "#31688e",
  "#26828e",
  "#1f9e89",
  "#35b779",
  "#6ece58",
  "#b5de2b",
  "#fde725",
  "#000004",
  "#1b0c41",
  "#4a0c6b",
  "#781c6d",
  "#a52c60",
  "#cf4446",
  "#ed6925",
  "#fb9b06",
  "#f7d13d",
  "#fcffa4",
  "#000004",
  "#180f3d",
  "#440f76",
  "#721f81",
  "#9e2f7f",
  "#cd4071",
  "#f1605d",
  "#fd9668",
  "#feca8d",
  "#fcfdbf",
  "#0d0887",
  "#46039f",
  "#7201a8",
  "#9c179e",
  "#bd3786",
  "#d8576b",
  "#ed7953",
  "#fb9f3a",
  "#fdca26",
  "#f0f921",
  "#00224e",
  "#123570",
  "#3b496c",
  "#575d6d",
  "#707173",
  "#8a8678",
  "#a59c74",
  "#c3b369",
  "#e1cc55",
  "#fee838",
  "#30123b",
  "#4661d6",
  "#37a8fa",
  "#1ae4b6",
  "#71fe5f",
  "#c8ef34",
  "#faba39",
  "#f56918",
  "#ca2a04",
  "#7a0403"
];
var THEME_OFFSET = { Viridis: 0, Inferno: 10, Magma: 20, Plasma: 30, Cividis: 40, Turbo: 50 };
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function getColor(vol, mn, mx, off, trans) {
  let nrm = mx === mn ? 0.5 : (vol - mn) / Math.max(1e-10, mx - mn);
  nrm = Math.max(0, Math.min(1, nrm));
  const pos = nrm * 9;
  const i1 = Math.max(0, Math.min(59, off + Math.floor(pos)));
  const i2 = Math.max(0, Math.min(59, off + Math.ceil(pos)));
  const c1 = PALETTE[i1];
  const c2 = PALETTE[i2];
  const w = pos - Math.floor(pos);
  const ch = (f) => Math.trunc(f(c1) + (f(c2) - f(c1)) * w);
  return String(color.rgb(ch(color.r), ch(color.g), ch(color.b), trans));
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const offset = THEME_OFFSET[cfg.themeName] ?? 50;
  const numPoints = Math.min(cfg.numPoints, MAX_P);
  const hidden = String(color.new(color.gray, 100));
  const startOf = (bars) => Math.max(0, bars.length - cfg.calcBarsCount);
  let start = 0;
  const side = (v, prices, vols, beyond, dist) => {
    const tp = [];
    const tVol = [];
    const td = [];
    for (let k = 0; k < prices.length; k++) {
      if (beyond(prices[k])) {
        tp.push(prices[k]);
        tVol.push(vols[k]);
        td.push(dist(prices[k]));
      }
    }
    for (let a = 0; a < tp.length - 1; a++) {
      for (let b = a + 1; b < tp.length; b++) {
        if (gt(td[a], td[b])) {
          [tp[a], tp[b]] = [tp[b], tp[a]];
          [tVol[a], tVol[b]] = [tVol[b], tVol[a]];
          [td[a], td[b]] = [td[b], td[a]];
        }
      }
    }
    const resP = new Array(MAX_P).fill(NaN);
    const resC = new Array(MAX_P).fill(hidden);
    let vwap = NaN;
    const limit = Math.min(tp.length, numPoints);
    if (limit > 0) {
      let sumPV = 0;
      let sumV = 0;
      for (let k = 0; k < limit; k++) {
        resP[k] = tp[k];
        resC[k] = getColor(tVol[k], v.minVol, v.maxVol, offset, cfg.transInput);
        sumPV += tp[k] * tVol[k];
        sumV += tVol[k];
      }
      vwap = gt(sumV, 0) ? sumPV / sumV : NaN;
    }
    return { resP, resC, vwap };
  };
  return {
    // the first calculated bar follows the bar count
    key: (bars) => String(startOf(bars)),
    init(bars) {
      start = startOf(bars);
      const ph = new PivotStep(cfg.leftLen, cfg.rightLen, true);
      const pl = new PivotStep(cfg.leftLen, cfg.rightLen, false);
      const s = {
        ph,
        pl,
        hPlots: Array.from({ length: MAX_P }, () => []),
        lPlots: Array.from({ length: MAX_P }, () => []),
        vwapH: [],
        vwapL: [],
        steps: [ph, pl],
        vars: { hPrice: [], hVol: [], lPrice: [], lVol: [], maxVol: 0, minVol: 1e10, hasPoints: false },
        lists: [],
        series: []
      };
      s.series = [...s.hPlots, ...s.lPlots, s.vwapH, s.vwapL];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      if (i < start) {
        for (let k = 0; k < MAX_P; k++) {
          s.hPlots[k][i] = { time: t, value: NaN, color: hidden };
          s.lPlots[k][i] = { time: t, value: NaN, color: hidden };
        }
        s.vwapH[i] = { time: t, value: NaN, color: "#f23645" };
        s.vwapL[i] = { time: t, value: NaN, color: "#089981" };
        return;
      }
      const j = i - start;
      const v = s.vars;
      const high = bars[i].high;
      const low = bars[i].low;
      const phFound = s.ph.step(j, high);
      const plFound = s.pl.step(j, low);
      if (!isNaN(phFound)) {
        const vol = j - cfg.rightLen >= 0 ? bars[i - cfg.rightLen].volume ?? NaN : NaN;
        v.hPrice.push(phFound);
        v.hVol.push(vol);
        if (v.hPrice.length > cfg.bufferSize) {
          v.hPrice.shift();
          v.hVol.shift();
        }
        v.maxVol = v.hasPoints ? Math.max(v.maxVol, vol) : vol;
        v.minVol = v.hasPoints ? Math.min(v.minVol, vol) : vol;
        v.hasPoints = true;
      }
      if (!isNaN(plFound)) {
        const vol = j - cfg.rightLen >= 0 ? bars[i - cfg.rightLen].volume ?? NaN : NaN;
        v.lPrice.push(plFound);
        v.lVol.push(vol);
        if (v.lPrice.length > cfg.bufferSize) {
          v.lPrice.shift();
          v.lVol.shift();
        }
        v.maxVol = v.hasPoints ? Math.max(v.maxVol, vol) : vol;
        v.minVol = v.hasPoints ? Math.min(v.minVol, vol) : vol;
        v.hasPoints = true;
      }
      const hs = side(v, v.hPrice, v.hVol, (p) => gt(p, high), (p) => p - high);
      const ls = side(v, v.lPrice, v.lVol, (p) => lt(p, low), (p) => low - p);
      for (let k = 0; k < MAX_P; k++) {
        s.hPlots[k][i] = { time: t, value: hs.resP[k], color: hs.resC[k] };
        s.lPlots[k][i] = { time: t, value: ls.resP[k], color: ls.resC[k] };
      }
      s.vwapH[i] = { time: t, value: hs.vwap, color: "#f23645" };
      s.vwapL[i] = { time: t, value: ls.vwap, color: "#089981" };
    },
    copyVars: (v) => ({ ...v, hPrice: v.hPrice.slice(), hVol: v.hVol.slice(), lPrice: v.lPrice.slice(), lVol: v.lVol.slice() }),
    result(s) {
      const plots = {};
      for (let k = 0; k < MAX_P; k++)
        plots[`h${k + 1}`] = s.hPlots[k].slice();
      for (let k = 0; k < MAX_P; k++)
        plots[`l${k + 1}`] = s.lPlots[k].slice();
      plots.vwapH = s.vwapH.slice();
      plots.vwapL = s.vwapL.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        markers: []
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
var LiquidityProximityHeatmap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LiquidityProximityHeatmap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
