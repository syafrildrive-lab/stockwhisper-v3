import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/equalhigh-japanese-triple-rci.ts
import { ta, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  shortLength: 9,
  mediumLength: 26,
  longLength: 52,
  source: "close",
  extremeLevel: 80,
  reversalLevel: 80,
  showReversals: true,
  showAlignments: true,
  confirmAtClose: true,
  shadeExtremeZones: true,
  shadeAlignedRegime: false
};
var inputConfig = [
  { id: "shortLength", type: "int", title: "RCI court", defval: 9, min: 2, max: 100 },
  { id: "mediumLength", type: "int", title: "RCI interm\xE9diaire", defval: 26, min: 2, max: 150 },
  { id: "longLength", type: "int", title: "RCI long", defval: 52, min: 2, max: 250 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "extremeLevel", type: "float", title: "Niveau extr\xEAme", defval: 80, min: 50, max: 99, step: 1 },
  { id: "reversalLevel", type: "float", title: "D\xE9clencheur de retournement", defval: 80, min: 50, max: 99, step: 1 },
  { id: "showReversals", type: "bool", title: "Afficher les retournements pr\xE9coces", defval: true },
  { id: "showAlignments", type: "bool", title: "Afficher les alignements 9/26/52", defval: true },
  { id: "confirmAtClose", type: "bool", title: "Confirmer uniquement \xE0 la cl\xF4ture", defval: true },
  { id: "shadeExtremeZones", type: "bool", title: "Colorer les zones extr\xEAmes", defval: true },
  { id: "shadeAlignedRegime", type: "bool", title: "Colorer le fond selon l'alignement", defval: false }
];
var SHORT_COL = String(color.rgb(0, 188, 212));
var MEDIUM_COL = String(color.rgb(255, 152, 0));
var LONG_COL = String(color.rgb(156, 39, 176));
var plotConfig = [
  { id: "plot0", title: "RCI 9 \u2014 impulsion", color: SHORT_COL, lineWidth: 2 },
  { id: "plot1", title: "RCI 26 \u2014 swing", color: MEDIUM_COL, lineWidth: 2 },
  { id: "plot2", title: "RCI 52 \u2014 tendance", color: LONG_COL, lineWidth: 3 }
];
var UPPER_COL = String(color.new(color.red, 25));
var MID_COL = String(color.new(color.gray, 75));
var ZERO_COL = String(color.new(color.gray, 35));
var LOWER_COL = String(color.new(color.lime, 25));
var HIDDEN_COL = String(color.new(color.white, 100));
var ZONE_HIGH_COL = String(color.new(color.red, 91));
var ZONE_LOW_COL = String(color.new(color.lime, 91));
var hlineConfig = [
  { id: "hline_upper", price: 80, title: "+80 \u2014 exc\xE8s haussier", color: UPPER_COL, linestyle: "dashed" },
  { id: "hline_upper_mid", price: 50, title: "+50", color: MID_COL, linestyle: "dotted" },
  { id: "hline_zero", price: 0, title: "\xC9quilibre", color: ZERO_COL, linestyle: "dashed" },
  { id: "hline_lower_mid", price: -50, title: "-50", color: MID_COL, linestyle: "dotted" },
  { id: "hline_lower", price: -80, title: "-80 \u2014 exc\xE8s baissier", color: LOWER_COL, linestyle: "dashed" },
  { id: "hline_top", price: 100, title: "Maximum", color: HIDDEN_COL, linestyle: "dashed", display: "none" },
  { id: "hline_bottom", price: -100, title: "Minimum", color: HIDDEN_COL, linestyle: "dashed", display: "none" }
];
var fillConfig = [
  { id: "fill_high", plot1: "hline_top", plot2: "hline_upper", color: ZONE_HIGH_COL, title: "Zone haute" },
  { id: "fill_low", plot1: "hline_lower", plot2: "hline_bottom", color: ZONE_LOW_COL, title: "Zone basse" }
];
var metadata = {
  title: "Equalhigh \u2014 RCI japonais triple 9/26/52",
  shortTitle: "RCI Japonais 9/26/52",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && !(Math.abs(a - b) > EPS);
var PINE_TEXT = "#2962FF";
function rci(src, length) {
  const n = src.length;
  const out = new Array(n).fill(NaN);
  const meanRank = (length + 1) / 2;
  for (let b = 0; b < n; b++) {
    if (b - (length - 1) < 0 || isNaN(src[b - (length - 1)]))
      continue;
    const at = (k) => src[b - k];
    let covariance = 0;
    let timeVariance = 0;
    let priceVariance = 0;
    for (let i = 0; i <= length - 1; i++) {
      let priceRank = 1;
      let tiedPrices = 0;
      for (let j = 0; j <= length - 1; j++) {
        if (lt(at(j), at(i)))
          priceRank += 1;
        else if (eq(at(j), at(i)) && j !== i)
          tiedPrices += 1;
      }
      priceRank += tiedPrices / 2;
      const timeRank = length - i;
      const timeDeviation = timeRank - meanRank;
      const priceDeviation = priceRank - meanRank;
      covariance += timeDeviation * priceDeviation;
      timeVariance += timeDeviation * timeDeviation;
      priceVariance += priceDeviation * priceDeviation;
    }
    const denominator = Math.sqrt(timeVariance * priceVariance);
    out[b] = gt(denominator, 0) ? 100 * covariance / denominator : 0;
  }
  return out;
}
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = A(getSourceSeries(bars, cfg.source));
  const rciShort = rci(src, cfg.shortLength);
  const rciMedium = rci(src, cfg.mediumLength);
  const rciLong = rci(src, cfg.longLength);
  const crossUp = A(ta.crossover(Series.fromArray(bars, rciShort), -cfg.reversalLevel));
  const crossDn = A(ta.crossunder(Series.fromArray(bars, rciShort), cfg.reversalLevel));
  const markers = [];
  const bgColors = [];
  let prevBull = false;
  let prevBear = false;
  const flags = [[], [], [], []];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const medPrev = i > 0 ? rciMedium[i - 1] : NaN;
    const barConfirmed = !cfg.confirmAtClose || barIsConfirmed(i);
    const earlyBull = barConfirmed && crossUp[i] === 1 && gt(rciMedium[i], medPrev);
    const earlyBear = barConfirmed && crossDn[i] === 1 && lt(rciMedium[i], medPrev);
    const bull = gt(rciShort[i], 0) && gt(rciMedium[i], 0) && gt(rciLong[i], 0);
    const bear = lt(rciShort[i], 0) && lt(rciMedium[i], 0) && lt(rciLong[i], 0);
    const newBull = barConfirmed && bull && !prevBull;
    const newBear = barConfirmed && bear && !prevBear;
    prevBull = bull;
    prevBear = bear;
    flags[0].push(earlyBull);
    flags[1].push(earlyBear);
    flags[2].push(newBull);
    flags[3].push(newBear);
    if (cfg.showReversals && earlyBull) {
      markers.push({ time: t, position: "bottom", shape: "triangleUp", color: color.lime, text: "R+", textColor: PINE_TEXT, size: "tiny" });
    }
    if (cfg.showReversals && earlyBear) {
      markers.push({ time: t, position: "top", shape: "triangleDown", color: color.red, text: "R\u2212", textColor: PINE_TEXT, size: "tiny" });
    }
    if (cfg.showAlignments && newBull) {
      markers.push({ time: t, position: "bottom", shape: "circle", color: color.green, text: "A+", textColor: PINE_TEXT, size: "tiny" });
    }
    if (cfg.showAlignments && newBear) {
      markers.push({ time: t, position: "top", shape: "circle", color: color.maroon, text: "A\u2212", textColor: PINE_TEXT, size: "tiny" });
    }
    if (cfg.shadeAlignedRegime && (bull || bear)) {
      bgColors.push({ time: t, color: String(color.new(bull ? color.green : color.red, 91)) });
    }
  }
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const zone = (c) => new Array(n).fill(cfg.shadeExtremeZones ? c : "transparent");
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 1 },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: fin(rciShort[i]), color: SHORT_COL })),
      plot1: bars.map((b, i) => ({ time: b.time, value: fin(rciMedium[i]), color: MEDIUM_COL })),
      plot2: bars.map((b, i) => ({ time: b.time, value: fin(rciLong[i]), color: LONG_COL }))
    },
    hlines: [
      { value: cfg.extremeLevel, options: { title: "+80 \u2014 exc\xE8s haussier", color: UPPER_COL, linestyle: "dashed" } },
      { value: 50, options: { title: "+50", color: MID_COL, linestyle: "dotted" } },
      { value: 0, options: { title: "\xC9quilibre", color: ZERO_COL, linestyle: "dashed" } },
      { value: -50, options: { title: "-50", color: MID_COL, linestyle: "dotted" } },
      { value: -cfg.extremeLevel, options: { title: "-80 \u2014 exc\xE8s baissier", color: LOWER_COL, linestyle: "dashed" } },
      { value: 100, options: { title: "Maximum", color: HIDDEN_COL, linestyle: "dashed" } },
      { value: -100, options: { title: "Minimum", color: HIDDEN_COL, linestyle: "dashed" } }
    ],
    fills: [
      { plot1: "hline_top", plot2: "hline_upper", options: { title: "Zone haute" }, colors: zone(ZONE_HIGH_COL) },
      { plot1: "hline_lower", plot2: "hline_bottom", options: { title: "Zone basse" }, colors: zone(ZONE_LOW_COL) }
    ],
    markers,
    bgColors,
    // alertcondition(earlyBullishReversal / earlyBearishReversal / newBullishAlignment / newBearishAlignment)
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "RCI \u2014 retournement haussier pr\xE9coce", message: "RCI 9 quitte la zone basse et RCI 26 remonte sur {{ticker}} ({{interval}})." },
  { id: "alert1", title: "RCI \u2014 retournement baissier pr\xE9coce", message: "RCI 9 quitte la zone haute et RCI 26 baisse sur {{ticker}} ({{interval}})." },
  { id: "alert2", title: "RCI \u2014 nouvel alignement haussier", message: "Les RCI 9/26/52 passent en alignement haussier sur {{ticker}} ({{interval}})." },
  { id: "alert3", title: "RCI \u2014 nouvel alignement baissier", message: "Les RCI 9/26/52 passent en alignement baissier sur {{ticker}} ({{interval}})." }
];
var EqualhighJapaneseTripleRci = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  EqualhighJapaneseTripleRci,
  alertConditions,
  calculate,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
