import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/strong-burst-fader-projectsyndicate.ts
import { ta, Series, color, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  basisType: "EMA",
  basisLen: 20,
  atrLen: 14,
  bandMult: 2,
  stepATR: 0.5,
  maxLevels: 6,
  heatSat: 3,
  needClose: false,
  confirmBar: true,
  baseGap: 0.6,
  rowGap: 0.45,
  showBg: false,
  colorCold: "#26c6da",
  colorWarm: "#ffd54a",
  colorHot: "#ff7a1a",
  colorExtreme: "#ff2b4e",
  showFade: true,
  fadeMin: 3
};
var GM = "Burst Measurement";
var GV = "Appearance";
var GC = "Heatmap colours (cool \u2192 hot)";
var GF = "Fade cues";
var inputConfig = [
  { id: "src", type: "source", title: "Basis source", defval: "close", group: GM },
  { id: "basisType", type: "string", title: "Basis type", defval: "EMA", options: ["EMA", "SMA", "HMA", "WMA", "VWMA", "RMA"], group: GM },
  { id: "basisLen", type: "int", title: "Basis length", defval: 20, min: 2, max: 400, group: GM },
  { id: "atrLen", type: "int", title: "ATR length", defval: 14, min: 2, max: 200, group: GM },
  {
    id: "bandMult",
    type: "float",
    title: "Band width (ATR beyond basis = burst starts)",
    defval: 2,
    min: 0.2,
    max: 10,
    step: 0.1,
    group: GM,
    tooltip: "A bar counts as a burst when its high pokes above basis + this\xB7ATR (or its low below basis \u2212 this\xB7ATR)."
  },
  {
    id: "stepATR",
    type: "float",
    title: "ATR per stack step",
    defval: 0.5,
    min: 0.1,
    max: 3,
    step: 0.05,
    group: GM,
    tooltip: "Each extra step of ATR beyond the band adds one diamond to the stack and one notch of heat."
  },
  {
    id: "maxLevels",
    type: "int",
    title: "Max stack height (diamonds)",
    defval: 6,
    min: 1,
    max: 6,
    group: GM,
    tooltip: "Hard cap on the stack. 6 is the physical maximum this script draws."
  },
  {
    id: "heatSat",
    type: "float",
    title: "Heat saturates at (ATR beyond band)",
    defval: 3,
    min: 0.5,
    max: 12,
    step: 0.5,
    group: GM,
    tooltip: "Burst magnitude (in ATR beyond the band) at which the colour reaches the hottest stop."
  },
  {
    id: "needClose",
    type: "bool",
    title: "Require closing burst (close beyond band)",
    defval: false,
    group: GM,
    tooltip: "ON: only count a burst when the CLOSE also finishes beyond the band, filtering pure-wick pokes. OFF: any wick beyond the band counts."
  },
  {
    id: "confirmBar",
    type: "bool",
    title: "Confirm on bar close (non-repaint)",
    defval: true,
    group: GM,
    tooltip: "ON: burst peaks are detected only on closed bars, so nothing repaints. OFF: the newest peak may update on the live bar."
  },
  { id: "baseGap", type: "float", title: "First diamond offset (\xD7 ATR from wick)", defval: 0.6, min: 0, max: 4, step: 0.1, group: GV },
  { id: "rowGap", type: "float", title: "Stack spacing (\xD7 ATR)", defval: 0.45, min: 0.05, max: 2, step: 0.05, group: GV },
  {
    id: "showBg",
    type: "bool",
    title: "Tint background on extreme bursts",
    defval: false,
    group: GV,
    tooltip: "Shades the peak bar's column with the heat colour once a burst reaches the max stack height."
  },
  { id: "colorCold", type: "color", title: "Mild", defval: "#26c6da", group: GC },
  { id: "colorWarm", type: "color", title: "Warm", defval: "#ffd54a", group: GC },
  { id: "colorHot", type: "color", title: "Hot", defval: "#ff7a1a", group: GC },
  { id: "colorExtreme", type: "color", title: "Extreme", defval: "#ff2b4e", group: GC },
  {
    id: "showFade",
    type: "bool",
    title: "Show fade arrows on oversized bursts",
    defval: true,
    group: GF,
    tooltip: "\u25BD above an up-burst = fade short.  \u25B3 below a down-burst = fade long."
  },
  { id: "fadeMin", type: "int", title: "Min stack height to flag a fade", defval: 3, min: 1, max: 6, group: GF }
];
var plotConfig = [];
var metadata = {
  title: "Strong Burst Fader",
  shortTitle: "Strong Burst Fader",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = getSourceSeries(bars, cfg.src);
  let basisS;
  switch (cfg.basisType) {
    case "SMA":
      basisS = ta.sma(src, cfg.basisLen);
      break;
    case "HMA":
      basisS = ta.hma(src, cfg.basisLen);
      break;
    case "WMA":
      basisS = ta.wma(src, cfg.basisLen);
      break;
    case "VWMA":
      basisS = ta.vwma(src, cfg.basisLen, Series.fromArray(bars, bars.map((b) => b.volume ?? NaN)));
      break;
    case "RMA":
      basisS = ta.rma(src, cfg.basisLen);
      break;
    default:
      basisS = ta.ema(src, cfg.basisLen);
  }
  const basis = A(basisS);
  const atr = A(ta.atr(bars, cfg.atrLen));
  const upM0 = new Array(n);
  const dnM0 = new Array(n);
  for (let i = 0; i < n; i++) {
    const { high, low, close } = bars[i];
    const upper = basis[i] + cfg.bandMult * atr[i];
    const lower = basis[i] - cfg.bandMult * atr[i];
    const upExtP = high - upper;
    const dnExtP = lower - low;
    const upMag = gt(atr[i], 0) ? upExtP / atr[i] : 0;
    const dnMag = gt(atr[i], 0) ? dnExtP / atr[i] : 0;
    const upSpike = gt(upExtP, 0) && (!cfg.needClose || gt(close, upper));
    const dnSpike = gt(dnExtP, 0) && (!cfg.needClose || lt(close, lower));
    upM0[i] = upSpike ? max(0, upMag) : 0;
    dnM0[i] = dnSpike ? max(0, dnMag) : 0;
  }
  const heatCol = (t) => {
    const tt = max(0, min(1, t));
    return lt(tt, 0.4) ? color.from_gradient(tt, 0, 0.4, cfg.colorCold, cfg.colorWarm) : lt(tt, 0.75) ? color.from_gradient(tt, 0.4, 0.75, cfg.colorWarm, cfg.colorHot) : color.from_gradient(tt, 0.75, 1, cfg.colorHot, cfg.colorExtreme);
  };
  const fadeShortColor = String(color.new(cfg.colorExtreme, 0));
  const fadeLongColor = String(color.new("#2b7bff", 0));
  const markers = [];
  const bgColors = [];
  const flags = [new Array(n).fill(false), new Array(n).fill(false), new Array(n).fill(false), new Array(n).fill(false)];
  for (let i = 2; i < n; i++) {
    const at = (m, k) => m[i - k];
    const okBar = cfg.confirmBar ? barIsConfirmed(i) : true;
    const upPeak = okBar && gt(at(upM0, 1), 0) && ge(at(upM0, 1), at(upM0, 2)) && gt(at(upM0, 1), upM0[i]);
    const dnPeak = okBar && gt(at(dnM0, 1), 0) && ge(at(dnM0, 1), at(dnM0, 2)) && gt(at(dnM0, 1), dnM0[i]);
    if (!upPeak && !dnPeak)
      continue;
    const upPk = upM0[i - 1];
    const dnPk = dnM0[i - 1];
    const upLvlPk = Math.min(cfg.maxLevels, 1 + Math.trunc(upPk / cfg.stepATR));
    const dnLvlPk = Math.min(cfg.maxLevels, 1 + Math.trunc(dnPk / cfg.stepATR));
    const upColPk = heatCol(upPk / cfg.heatSat);
    const dnColPk = heatCol(dnPk / cfg.heatSat);
    flags[0][i] = upPeak;
    flags[1][i] = dnPeak;
    flags[2][i] = upPeak && upLvlPk >= cfg.maxLevels;
    flags[3][i] = dnPeak && dnLvlPk >= cfg.maxLevels;
    const aPk = atr[i - 1];
    const baseUp = bars[i - 1].high;
    const baseDn = bars[i - 1].low;
    const time = bars[i - 1].time;
    const diamond = (price, c, id) => {
      if (!isNaN(price))
        markers.push({ time, position: "atPriceMiddle", price, shape: "diamond", color: c, size: "small", id });
    };
    for (let k = 1; k <= 6; k++) {
      if (upPeak && upLvlPk >= k)
        diamond(baseUp + (cfg.baseGap + (k - 1) * cfg.rowGap) * aPk, upColPk, `shape${k - 1}`);
    }
    for (let k = 1; k <= 6; k++) {
      if (dnPeak && dnLvlPk >= k)
        diamond(baseDn - (cfg.baseGap + (k - 1) * cfg.rowGap) * aPk, dnColPk, `shape${k + 5}`);
    }
    if (cfg.showFade && upPeak && upLvlPk >= cfg.fadeMin) {
      const price = baseUp + (cfg.baseGap + upLvlPk * cfg.rowGap) * aPk;
      if (!isNaN(price)) {
        markers.push({ time, position: "atPriceMiddle", price, shape: "triangleDown", color: fadeShortColor, size: "tiny", id: "shape12" });
      }
    }
    if (cfg.showFade && dnPeak && dnLvlPk >= cfg.fadeMin) {
      const price = baseDn - (cfg.baseGap + dnLvlPk * cfg.rowGap) * aPk;
      if (!isNaN(price)) {
        markers.push({ time, position: "atPriceMiddle", price, shape: "triangleUp", color: fadeLongColor, size: "tiny", id: "shape13" });
      }
    }
    if (cfg.showBg) {
      const bg = upPeak && upLvlPk >= cfg.maxLevels ? color.new(upColPk, 82) : dnPeak && dnLvlPk >= cfg.maxLevels ? color.new(dnColPk, 82) : null;
      if (bg)
        bgColors.push({ time, color: String(bg) });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    bgColors,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Burst Fader \u2014 Up burst (fade short)", message: "Up burst peaked above the band \u2014 fade-short candidate." },
  { id: "alert1", title: "Burst Fader \u2014 Down burst (fade long)", message: "Down burst peaked below the band \u2014 fade-long candidate." },
  { id: "alert2", title: "Burst Fader \u2014 Extreme up", message: "Up burst peaked at max stack \u2014 heavily over-extended." },
  { id: "alert3", title: "Burst Fader \u2014 Extreme down", message: "Down burst peaked at max stack \u2014 heavily over-extended." }
];
var StrongBurstFader = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  StrongBurstFader,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
