import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  nowOf
} from "./chunk-H55OUSQC.js";

// src/community/vwap-deviation-oscillator.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  sessionType: "Rolling (Lookback: Bars)",
  rollingPeriod: 20,
  rollingDays: 30,
  useClose: false,
  devMode: "Absolute",
  zWin: 50,
  plotType: "Histogram",
  showStddev: true,
  posCol: "#00ff00",
  negCol: "#ff0000",
  fillLines: true,
  fillAlpha: 60,
  lineW: 1,
  confirm: true,
  pctVolLookback: 100,
  pctMinSigma: 0.1,
  absVolLookback: 100
};
var inputConfig = [
  { id: "sessionType", type: "string", title: "VWAP Mode", defval: "Rolling (Lookback: Bars)", options: ["4 Hours", "Daily", "Weekly", "Rolling (Lookback: Bars)", "Rolling (Lookback: Days)"], group: "Calculation Settings" },
  { id: "rollingPeriod", type: "int", title: "Rolling (Lookback: Bars)", defval: 20, min: 1, group: "Calculation Settings" },
  { id: "rollingDays", type: "int", title: "Rolling (Lookback: Days)", defval: 30, min: 1, group: "Calculation Settings" },
  { id: "useClose", type: "bool", title: "Use Close instead of HLC3", defval: false, group: "Calculation Settings" },
  { id: "devMode", type: "string", title: "Deviation Mode", defval: "Absolute", options: ["Percent", "Absolute", "Z-Score"], group: "Deviation Mode" },
  { id: "zWin", type: "int", title: "Z/Std Window", defval: 50, min: 5, group: "Deviation Mode" },
  { id: "plotType", type: "string", title: "Plot Type", defval: "Histogram", options: ["Histogram", "Line"], group: "Visual Settings" },
  { id: "showStddev", type: "bool", title: "Show Standard Deviations", defval: true, group: "Visual Settings" },
  { id: "posCol", type: "color", title: "Positive Color", defval: "#00ff00", group: "Visual Settings" },
  { id: "negCol", type: "color", title: "Negative Color", defval: "#ff0000", group: "Visual Settings" },
  { id: "fillLines", type: "bool", title: "Fill Line Oscillator", defval: true, group: "Visual Settings" },
  { id: "fillAlpha", type: "int", title: "Fill Opacity", defval: 60, min: 0, max: 100, group: "Visual Settings" },
  { id: "lineW", type: "int", title: "Line Width", defval: 1, min: 1, max: 5, group: "Visual Settings" },
  { id: "confirm", type: "bool", title: "Histogram Confirmation", defval: true, group: "Volatility Controls" },
  { id: "pctVolLookback", type: "int", title: "Percent Mode Volatility Lookback", defval: 100, min: 10, group: "Volatility Controls" },
  { id: "pctMinSigma", type: "float", title: "Minimum Sigma Guard (pct pts)", defval: 0.1, min: 0.01, group: "Volatility Controls" },
  { id: "absVolLookback", type: "int", title: "Absolute Mode Volatility Lookback", defval: 100, min: 10, group: "Volatility Controls" }
];
var plotConfig = [
  { id: "plot0", title: "VWAP Deviation", color: "#1dcaff", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Zero", color: "#ffffff", lineWidth: 1 },
  { id: "plot2", title: "Std +1", color: "#00ff00", lineWidth: 1 },
  { id: "plot3", title: "Std +2", color: "#00ff00", lineWidth: 1 },
  { id: "plot4", title: "Std +3", color: "#00ff00", lineWidth: 1 },
  { id: "plot5", title: "Std -1", color: "#ff0000", lineWidth: 1 },
  { id: "plot6", title: "Std -2", color: "#ff0000", lineWidth: 1 },
  { id: "plot7", title: "Std -3", color: "#ff0000", lineWidth: 1 }
];
var metadata = {
  title: "VWAP Deviation Oscillator [BackQuant]",
  shortTitle: "VWAP Deviation [BackQuant]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ZONE_COLORS = [
  String(color.new("#1dcaff", 70)),
  String(color.new("#1e9b25", 70)),
  String(color.new("#00ff00", 60)),
  String(color.new("#00ff00", 20)),
  String(color.new("#33ff00", 0)),
  String(color.new("#e65100", 70)),
  String(color.new("#771515", 70)),
  String(color.new("#ff0000", 60)),
  String(color.new("#ff0000", 20)),
  String(color.new("#ff0000", 0))
];
function periodId(timeMs, mode) {
  const sec = timeMs / 1e3;
  if (mode === "4 Hours")
    return Math.floor(Math.floor(sec / 3600) / 4);
  if (mode === "Daily")
    return Math.floor(sec / 86400);
  if (mode === "Weekly")
    return Math.floor((Math.floor(sec / 86400) + 3) / 7);
  return NaN;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a.map((v) => Number.isFinite(v) ? v : NaN));
  const isRollingBars = cfg.sessionType === "Rolling (Lookback: Bars)";
  const isRollingDays = cfg.sessionType === "Rolling (Lookback: Days)";
  const timeMs = bars.map((b) => b.time * 1e3);
  const timenow = nowOf(chart);
  const period = new Array(n);
  let lastPeriodId = NaN;
  let currentPeriodStart = NaN;
  for (let i = 0; i < n; i++) {
    if (isRollingBars) {
      period[i] = cfg.rollingPeriod;
    } else if (isRollingDays) {
      const cutoff = timenow - cfg.rollingDays * 864e5;
      let count = 0;
      for (let k = 0; k <= 2e3; k++) {
        if (i - k >= 0 && timeMs[i - k] >= cutoff)
          count += 1;
        else
          break;
      }
      period[i] = count;
    } else {
      const id = periodId(timeMs[i], cfg.sessionType);
      if (isNaN(lastPeriodId) || id !== lastPeriodId) {
        lastPeriodId = id;
        currentPeriodStart = i;
      }
      period[i] = Math.max(1, i - currentPeriodStart + 1);
    }
  }
  const hlc3 = bars.map((b) => (b.high + b.low + b.close) / 3);
  const pv = bars.map((b, i) => hlc3[i] * (b.volume ?? NaN));
  const vol = bars.map((b) => b.volume ?? NaN);
  const vwap = new Array(n);
  for (let i = 0; i < n; i++) {
    const len = period[i];
    if (!(len > 0)) {
      throw new Error(`Error on bar ${i}: Invalid value of the 'length' argument (${len.toFixed(1)}) in the 'sum' function. It must be > 0.`);
    }
    if (i + 1 < len) {
      vwap[i] = NaN;
      continue;
    }
    let sPv = 0;
    let sV = 0;
    for (let k = i - len + 1; k <= i; k++) {
      sPv += pv[k];
      sV += vol[k];
    }
    vwap[i] = sPv / sV;
  }
  const priceRef = cfg.useClose ? bars.map((b) => b.close) : hlc3;
  const residAbs = priceRef.map((p, i) => p - vwap[i]);
  const residPct = priceRef.map((p, i) => 100 * (p / vwap[i] - 1));
  const muR = A(ta.sma(S(residAbs), cfg.zWin));
  const sdR = A(ta.stdev(S(residAbs), cfg.zWin));
  const zRaw = residAbs.map((r, i) => (r - muR[i]) / sdR[i]);
  const osc = cfg.devMode === "Percent" ? residPct : cfg.devMode === "Absolute" ? residAbs : zRaw;
  const sigmaPct = A(ta.stdev(S(residPct), cfg.pctVolLookback));
  const sigmaAbs = A(ta.stdev(S(residAbs), cfg.absVolLookback));
  const sp = sigmaPct.map((v) => isNaN(v) ? NaN : Math.max(v, cfg.pctMinSigma));
  const sa = sigmaAbs.map((v) => isNaN(v) ? NaN : Math.max(v, 1));
  const plots = {};
  for (let p = 0; p < 8; p++)
    plots[`plot${p}`] = [];
  const fillColors = [];
  const histogram = cfg.plotType === "Histogram";
  const val = (v) => Number.isFinite(v) ? v : NaN;
  const zone = [];
  const s1 = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const o = osc[i];
    const s = cfg.devMode === "Percent" ? sp[i] : cfg.devMode === "Absolute" ? sa[i] : 1;
    const c1 = 0.5 * s;
    const c2 = 1 * s;
    const c3 = 2 * s;
    const c4 = 2.8 * s;
    const idx = ge(o, c4) ? 4 : ge(o, c3) ? 3 : ge(o, c2) ? 2 : ge(o, c1) ? 1 : ge(o, 0) ? 0 : gt(o, -c1) ? 5 : gt(o, -c2) ? 6 : gt(o, -c3) ? 7 : gt(o, -c4) ? 8 : 9;
    const oscColor = histogram ? ZONE_COLORS[idx] : ge(o, 0) ? cfg.posCol : cfg.negCol;
    zone.push(idx);
    s1.push(s);
    plots.plot0.push({ time: t, value: val(o), color: oscColor });
    plots.plot1.push({ time: t, value: 0, color: String(color.new(color.white, 0)) });
    const show = cfg.showStddev;
    plots.plot2.push({ time: t, value: show ? s : NaN, color: cfg.posCol });
    plots.plot3.push({ time: t, value: show ? s * 2 : NaN, color: cfg.posCol });
    plots.plot4.push({ time: t, value: show ? s * 3 : NaN, color: cfg.posCol });
    plots.plot5.push({ time: t, value: show ? -s : NaN, color: cfg.negCol });
    plots.plot6.push({ time: t, value: show ? -s * 2 : NaN, color: cfg.negCol });
    plots.plot7.push({ time: t, value: show ? -s * 3 : NaN, color: cfg.negCol });
    fillColors.push(cfg.fillLines ? String(color.new(oscColor, cfg.fillAlpha)) : "transparent");
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    // display = plotType == "Histogram" ? display.none : display.all: FillData has no display option, so in the
    // histogram mode the fill is given with transparent colours (listed, not drawn)
    fills: [{
      plot1: "plot0",
      plot2: "plot1",
      options: { title: "Plot Fill" },
      colors: histogram ? new Array(n).fill("transparent") : fillColors
    }],
    alerts: alertStates(alertConditions, bars, alertFlags(osc, s1, zone))
  };
}
function alertFlags(osc, s1, zone) {
  const o = osc.map((v) => Number.isFinite(v) ? v : NaN);
  const sign = o.map((v) => Math.sign(v));
  const changed = (a) => a.map((v, i) => i > 0 && !isNaN(v) && !isNaN(a[i - 1]) && v !== a[i - 1]);
  return [
    crossedOver(o, 0),
    crossedUnder(o, 0),
    crossedOver(o, s1),
    crossedUnder(o, s1.map((v) => -v)),
    changed(sign),
    changed(zone)
  ];
}
var alertConditions = [
  { id: "alert0", title: "VWAP Deviation Bullish", message: "VWAP Deviation crossed above 0 (Bullish) {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "VWAP Deviation Bearish", message: "VWAP Deviation crossed below 0 (Bearish) {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "VWAP Deviation Overbought", message: "VWAP Deviation crossed above +1\u03C3 {{exchange}}:{{ticker}}" },
  { id: "alert3", title: "VWAP Deviation Oversold", message: "VWAP Deviation crossed below -1\u03C3 {{exchange}}:{{ticker}}" },
  { id: "alert4", title: "VWAP Deviation Polarity Change", message: "VWAP Deviation polarity changed {{exchange}}:{{ticker}}" },
  { id: "alert5", title: "VWAP Deviation Zone Change", message: "VWAP Deviation zone changed {{exchange}}:{{ticker}}" }
];
var VwapDeviationOscillator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VwapDeviationOscillator,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
