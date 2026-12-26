import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/trend-direction-zone.ts
import {
  ta,
  Series,
  getSourceSeries,
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  trendLength: 20,
  lagReduction: 1.2,
  atrLength: 14,
  zoneWidth: 2,
  confirmBars: 2,
  switchFilter: 0.2,
  minBarsBetweenSignals: 5,
  signalOffsetAtr: 0.45,
  showTrendLine: true,
  showZone: true,
  showSignals: true,
  bullColor: "rgb(0, 230, 118)",
  bearColor: "rgb(255, 82, 82)"
};
var TREND = "Trend";
var ZONE = "Trend Zone";
var SIGNALS = "Direction Signals";
var VISUALS = "Visuals";
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close", group: TREND },
  { id: "trendLength", type: "int", title: "Trend Length", defval: 20, min: 5, max: 100, group: TREND },
  { id: "lagReduction", type: "float", title: "Lag Reduction", defval: 1.2, min: 0, max: 2.5, step: 0.1, group: TREND },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1, group: ZONE },
  { id: "zoneWidth", type: "float", title: "Zone Width", defval: 2, min: 0.5, max: 5, step: 0.1, group: ZONE },
  { id: "confirmBars", type: "int", title: "Direction Confirmation", defval: 2, min: 1, max: 5, group: SIGNALS },
  { id: "switchFilter", type: "float", title: "Switch Filter (ATR)", defval: 0.2, min: 0, max: 1.5, step: 0.05, group: SIGNALS },
  { id: "minBarsBetweenSignals", type: "int", title: "Minimum Bars Between Signals", defval: 5, min: 0, max: 50, group: SIGNALS },
  { id: "signalOffsetAtr", type: "float", title: "Signal Distance From Line (ATR)", defval: 0.45, min: 0.05, max: 2, step: 0.05, group: SIGNALS },
  { id: "showTrendLine", type: "bool", title: "Show Trend Line", defval: true, group: VISUALS },
  { id: "showZone", type: "bool", title: "Show Trend Zone", defval: true, group: VISUALS },
  { id: "showSignals", type: "bool", title: "Show Direction Signals", defval: true, group: VISUALS },
  { id: "bullColor", type: "color", title: "Bullish", defval: "rgb(0, 230, 118)", group: VISUALS },
  { id: "bearColor", type: "color", title: "Bearish", defval: "rgb(255, 82, 82)", group: VISUALS }
];
var plotConfig = [
  { id: "plot0", title: "Upper Trend Zone", color: String(color.new(color.gray, 50)), lineWidth: 1 },
  { id: "plot1", title: "Lower Trend Zone", color: String(color.new(color.gray, 50)), lineWidth: 1 },
  { id: "plot2", title: "Trend Line", color: color.gray, lineWidth: 3 }
];
var metadata = {
  title: "Trend Direction Zone [MarketStructureLab]",
  shortTitle: "TD Zone",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var safeDivide = (num, den, fallback) => isNaN(num) || isNaN(den) || eq(den, 0) ? fallback : num / den;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const source = A(getSourceSeries(bars, cfg.source));
  const emaBase = A(ta.ema(S(source), cfg.trendLength));
  const emaSmoothed = A(ta.ema(S(emaBase), cfg.trendLength));
  const trendLine = emaBase.map((e, i) => e + (e - emaSmoothed[i]) * cfg.lagReduction);
  const atrValue = A(ta.atr(bars, cfg.atrLength));
  const atrHigh = A(ta.highest(S(atrValue), cfg.atrLength));
  const atrLow = A(ta.lowest(S(atrValue), cfg.atrLength));
  const upperZone = new Array(n);
  const lowerZone = new Array(n);
  for (let i = 0; i < n; i++) {
    const atrLevel = safeDivide(atrValue[i] - atrLow[i], atrHigh[i] - atrLow[i], 0.5);
    const adaptiveWidth = atrValue[i] * (0.5 + atrLevel) * cfg.zoneWidth;
    upperZone[i] = trendLine[i] + adaptiveWidth;
    lowerZone[i] = trendLine[i] - adaptiveWidth;
  }
  const marketState = new Array(n);
  let bullCount = 0;
  let bearCount = 0;
  let state = 0;
  let lastSwitchBar = NaN;
  for (let i = 0; i < n; i++) {
    const trendSlope = i < 3 || isNaN(trendLine[i - 3]) ? 0 : trendLine[i] - trendLine[i - 3];
    const normalizedSlope = safeDivide(trendSlope, atrValue[i], 0);
    const minimumDistance = atrValue[i] * cfg.switchFilter;
    const bullCondition = gt(normalizedSlope, 0) && gt(source[i], trendLine[i] + minimumDistance);
    const bearCondition = lt(normalizedSlope, 0) && lt(source[i], trendLine[i] - minimumDistance);
    if (barIsConfirmed(i)) {
      bullCount = bullCondition ? bullCount + 1 : 0;
      bearCount = bearCondition ? bearCount + 1 : 0;
      const cooldownPassed = isNaN(lastSwitchBar) || ge(i - lastSwitchBar, cfg.minBarsBetweenSignals);
      if (cooldownPassed) {
        if (state !== 1 && bullCount >= cfg.confirmBars) {
          state = 1;
          lastSwitchBar = i;
          bullCount = 0;
          bearCount = 0;
        } else if (state !== -1 && bearCount >= cfg.confirmBars) {
          state = -1;
          lastSwitchBar = i;
          bullCount = 0;
          bearCount = 0;
        }
      }
    }
    marketState[i] = state;
  }
  const markers = [];
  const upper = [];
  const lower = [];
  const line = [];
  const fillColors = [];
  const bullFlags = [];
  const bearFlags = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const bullishState = marketState[i] === 1;
    const bearishState = marketState[i] === -1;
    const previousState = i > 0 ? marketState[i - 1] : 0;
    const bullishSignal = barIsConfirmed(i) && bullishState && previousState !== 1;
    const bearishSignal = barIsConfirmed(i) && bearishState && previousState !== -1;
    bullFlags.push(bullishSignal);
    bearFlags.push(bearishSignal);
    const stateColor = bullishState ? cfg.bullColor : bearishState ? cfg.bearColor : color.gray;
    const zoneBorderColor = String(color.new(stateColor, 50));
    fillColors.push(cfg.showZone ? String(color.new(stateColor, 88)) : "transparent");
    const up = upperZone[i];
    const lo = lowerZone[i];
    const tl = trendLine[i];
    upper.push({ time: t, value: cfg.showZone && Number.isFinite(up) ? up : NaN, color: zoneBorderColor });
    lower.push({ time: t, value: cfg.showZone && Number.isFinite(lo) ? lo : NaN, color: zoneBorderColor });
    line.push({ time: t, value: cfg.showTrendLine && Number.isFinite(tl) ? tl : NaN, color: stateColor });
    if (cfg.showSignals && bullishSignal) {
      const y = tl - atrValue[i] * cfg.signalOffsetAtr;
      if (!isNaN(y)) {
        markers.push({ time: t, position: "atPriceMiddle", price: y, shape: "triangleUp", color: cfg.bullColor, size: "small" });
      }
    }
    if (cfg.showSignals && bearishSignal) {
      const y = tl + atrValue[i] * cfg.signalOffsetAtr;
      if (!isNaN(y)) {
        markers.push({ time: t, position: "atPriceMiddle", price: y, shape: "triangleDown", color: cfg.bearColor, size: "small" });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: upper, plot1: lower, plot2: line },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Trend Zone Fill" }, colors: fillColors }],
    markers,
    // alertcondition(bullishSignal, "Bullish Direction") / alertcondition(bearishSignal, "Bearish Direction")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Direction", message: "Trend Direction Zone: bullish direction confirmed" },
  { id: "alert1", title: "Bearish Direction", message: "Trend Direction Zone: bearish direction confirmed" }
];
var TrendDirectionZone = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendDirectionZone,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
