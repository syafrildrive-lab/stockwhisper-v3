import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/swing-points.ts
import { ta, Series, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Swing High Break", message: "Swing High Break Detected" },
  { id: "alert1", title: "Swing Low Break", message: "Swing Low Break Detected" },
  { id: "alert2", title: "Bar Up", message: "Center line flipped to Green" },
  { id: "alert3", title: "Bar Down", message: "Center line flipped to Red" },
  { id: "alert4", title: "New H", message: "New Swing High detected \u2014 BUY signal" },
  { id: "alert5", title: "New L", message: "New Swing Low detected \u2014 SELL signal" }
];
var defaultInputs = {
  period: 5,
  showPivot: true,
  showCenterLine: true,
  showSupportResistance: true
};
var inputConfig = [
  { id: "period", type: "int", title: "Swing Point Period", defval: 5, min: 1, max: 50 },
  { id: "showPivot", type: "bool", title: "Show Swing Points", defval: true },
  { id: "showCenterLine", type: "bool", title: "Show Center Line", defval: true },
  { id: "showSupportResistance", type: "bool", title: "Show Support/Resistance", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Center Line", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Support Level", color: color.green, lineWidth: 2, style: "circles" },
  { id: "plot2", title: "Resistance Level", color: color.red, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Swing Points",
  shortTitle: "Swing Points",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const prd = cfg.period;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const interval = barInterval(bars);
  const close = bars.map((b) => b.close);
  const pivotHigh = A(ta.pivothigh(S(bars.map((b) => b.high)), prd, prd));
  const pivotLow = A(ta.pivotlow(S(bars.map((b) => b.low)), prd, prd));
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const markers = [];
  const barColors = [];
  let centerLine = NaN;
  let prevColor = null;
  let support = NaN;
  let resistance = NaN;
  let lastPivotHigh = NaN;
  let lastPivotLow = NaN;
  const lastHigh = [];
  const lastLow = [];
  const barUp = [];
  const barDown = [];
  const newH = [];
  const newL = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const ph = pivotHigh[i];
    const pl = pivotLow[i];
    if (!isNaN(ph))
      lastPivotHigh = ph;
    if (!isNaN(pl))
      lastPivotLow = pl;
    lastHigh.push(lastPivotHigh);
    lastLow.push(lastPivotLow);
    const confirmed = i < n - 1 || lastConfirmed;
    newH.push(!isNaN(ph) && confirmed);
    newL.push(!isNaN(pl) && confirmed);
    if (cfg.showPivot && i - prd >= 0) {
      const pt = barTime(bars, i - prd, interval);
      if (!isNaN(ph)) {
        markers.push({
          time: pt,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "H",
          textColor: color.white,
          size: "auto"
        });
      }
      if (!isNaN(pl)) {
        markers.push({
          time: pt,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "L",
          textColor: color.white,
          size: "auto"
        });
      }
    }
    const lastPivotPoint = !isNaN(ph) ? ph : !isNaN(pl) ? pl : NaN;
    if (!isNaN(lastPivotPoint)) {
      centerLine = isNaN(centerLine) ? lastPivotPoint : (centerLine * 2 + lastPivotPoint) / 3;
    }
    const centerLineColor = gt(bars[i].close, centerLine) ? color.green : color.red;
    plot0.push({ time: t, value: cfg.showCenterLine ? centerLine : NaN, color: centerLineColor });
    const changed = prevColor !== null && centerLineColor !== prevColor;
    if (changed)
      barColors.push({ time: t, color: centerLineColor });
    barUp.push(changed && centerLineColor === color.green);
    barDown.push(changed && centerLineColor === color.red);
    prevColor = centerLineColor;
    support = !isNaN(pl) ? pl : support;
    resistance = !isNaN(ph) ? ph : resistance;
    if (i - prd >= 0) {
      const pt = barTime(bars, i - prd, interval);
      plot1.push({ time: pt, value: cfg.showSupportResistance ? support : NaN });
      plot2.push({ time: pt, value: cfg.showSupportResistance ? resistance : NaN });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    markers,
    barColors,
    alerts: alertStates(alertConditions, bars, [
      // ta.crossover(close, lastPivotHigh) and barstate.isconfirmed (the cross compares exactly)
      crossedOver(close, lastHigh).map((v, i) => v && (i < n - 1 || lastConfirmed)),
      crossedUnder(close, lastLow).map((v, i) => v && (i < n - 1 || lastConfirmed)),
      barUp,
      barDown,
      newH,
      newL
    ])
  };
}
var SwingPoints = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SwingPoints,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
