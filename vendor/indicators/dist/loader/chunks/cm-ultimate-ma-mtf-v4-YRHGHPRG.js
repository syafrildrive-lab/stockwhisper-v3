import {
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/cm-ultimate-ma-mtf-v4.ts
import {
  ta,
  Series,
  color,
  timeframe,
  str,
  mapToChart,
  getSourceSeries,
  barTime,
  barInterval
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  res1: "",
  fast_ma_len: 20,
  src1: "close",
  fast_ma_off: 0,
  fast_ma_source: "SMA",
  fast_factorT3: 0.7,
  show_slow_ma: false,
  res2: "",
  slow_ma_len: 50,
  src2: "close",
  slow_ma_off: 0,
  slow_ma_source: "SMA",
  slow_factorT3: 0.7,
  fast_ma_col: "#2962FF",
  slow_ma_col: "#FF6D00",
  fast_ma_wid: 3,
  slow_ma_wid: 3,
  show_fast_ma_cc: false,
  fast_ma_smooth: 2,
  bullish_col: "#4CAF50",
  bearish_col: "#FF5252",
  show_fast_ma_tr: false,
  show_fill: true,
  fill_transp: 50,
  alert_Slope_Bull: false,
  alert_Slope_Bear: false,
  alert_Cross_Bull: false,
  alert_Cross_Bear: false
};
var MA_TYPES = ["SMA", "EMA", "WMA", "Hull MA", "VWMA", "RMA", "TEMA", "TIL T3"];
var G_FAST = "Fast MA";
var G_SLOW = "Slow MA";
var G_PLOT = "Plot Settings";
var G_ALERT = "Alerts";
var d = defaultInputs;
var inputConfig = [
  { id: "res1", type: "timeframe", title: "Fast MA TimeFrame", defval: d.res1, group: G_FAST },
  { id: "fast_ma_len", type: "int", title: "Fast MA Length", defval: d.fast_ma_len, min: 1, max: 999, group: G_FAST },
  { id: "src1", type: "source", title: "Fast MA Source", defval: d.src1, group: G_FAST },
  { id: "fast_ma_off", type: "int", title: "Fast MA Offset", defval: d.fast_ma_off, min: -200, max: 200, group: G_FAST },
  { id: "fast_ma_source", type: "string", title: "Fast MA Type", defval: d.fast_ma_source, options: MA_TYPES, group: G_FAST },
  {
    id: "fast_factorT3",
    type: "float",
    title: "Fast MA Tilson T3 Factor",
    defval: d.fast_factorT3,
    min: 0,
    max: 99,
    step: 0.1,
    tooltip: "Default = .7",
    group: G_FAST
  },
  { id: "show_slow_ma", type: "bool", title: "Show Slow MA?", defval: d.show_slow_ma, group: G_SLOW },
  { id: "res2", type: "timeframe", title: "Slow MA TimeFrame", defval: d.res2, group: G_SLOW },
  { id: "slow_ma_len", type: "int", title: "Slow MA Length", defval: d.slow_ma_len, min: 1, max: 999, group: G_SLOW },
  { id: "src2", type: "source", title: "Slow MA Source", defval: d.src2, group: G_SLOW },
  { id: "slow_ma_off", type: "int", title: "Slow MA Offset", defval: d.slow_ma_off, min: -200, max: 200, group: G_SLOW },
  { id: "slow_ma_source", type: "string", title: "Slow MA Type", defval: d.slow_ma_source, options: MA_TYPES, group: G_SLOW },
  {
    id: "slow_factorT3",
    type: "float",
    title: "Slow MA Tilson T3 Factor",
    defval: d.slow_factorT3,
    min: 0,
    max: 99,
    step: 0.1,
    tooltip: "Default = .7",
    group: G_SLOW
  },
  { id: "fast_ma_col", type: "color", title: "Fast MA  ", defval: d.fast_ma_col, group: G_PLOT, inline: "P10" },
  { id: "slow_ma_col", type: "color", title: "Slow MA  ", defval: d.slow_ma_col, group: G_PLOT, inline: "P10" },
  { id: "fast_ma_wid", type: "int", title: "Fast MA Width", defval: d.fast_ma_wid, min: 0, max: 5, group: G_PLOT },
  { id: "slow_ma_wid", type: "int", title: "Slow MA Width", defval: d.slow_ma_wid, min: 0, max: 5, group: G_PLOT },
  { id: "show_fast_ma_cc", type: "bool", title: "Change Fast MA Color Based On Slope?", defval: d.show_fast_ma_cc, group: G_PLOT },
  {
    id: "fast_ma_smooth",
    type: "int",
    title: "Color Smoothing",
    defval: d.fast_ma_smooth,
    min: 1,
    max: 20,
    tooltip: "Setting 1 = No Smoothing",
    group: G_PLOT
  },
  { id: "bullish_col", type: "color", title: "Bull Col  ", defval: d.bullish_col, group: G_PLOT, inline: "P40" },
  { id: "bearish_col", type: "color", title: "Bear Col  ", defval: d.bearish_col, group: G_PLOT, inline: "P40" },
  { id: "show_fast_ma_tr", type: "bool", title: "Change Fast MA Color Above/Below Slow MA?", defval: d.show_fast_ma_tr, group: G_PLOT },
  { id: "show_fill", type: "bool", title: "Show Fill?", defval: d.show_fill, group: G_PLOT, inline: "P50" },
  { id: "fill_transp", type: "int", title: "Transparency", defval: d.fill_transp, min: 0, max: 100, group: G_PLOT, inline: "P60" },
  { id: "alert_Slope_Bull", type: "bool", title: "Fast MA Slope Bull", defval: d.alert_Slope_Bull, group: G_ALERT, inline: "Alert10" },
  { id: "alert_Slope_Bear", type: "bool", title: "Fast MA Slope Bear", defval: d.alert_Slope_Bear, group: G_ALERT, inline: "Alert10" },
  { id: "alert_Cross_Bull", type: "bool", title: "Fast MA Cross Bull", defval: d.alert_Cross_Bull, group: G_ALERT, inline: "Alert20" },
  { id: "alert_Cross_Bear", type: "bool", title: "Fast MA Cross Bear", defval: d.alert_Cross_Bear, group: G_ALERT, inline: "Alert20" }
];
var plotConfig = [
  { id: "plot0", title: "Fast MA", color: "#2962FF", lineWidth: 3 },
  { id: "plot1", title: "Slow MA", color: "#FF6D00", lineWidth: 3 },
  // editable = false copies that carry the fill
  { id: "plot2", title: "Fast MA", color: "#2962FF", lineWidth: 3 },
  { id: "plot3", title: "Slow MA", color: "#FF6D00", lineWidth: 3 }
];
var metadata = {
  title: "_CM_Ultimate_MA_MTF_V4",
  shortTitle: "_CM_Ult_MA_MTF_V4",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => a - b >= -EPS;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
var truthy = (v) => !Number.isNaN(v) && v !== 0;
function security(bars, tf, context, expr) {
  const chartTf = chartTimeframe(bars, context);
  if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf))
    return expr(bars);
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`_CM_Ultimate_MA_MTF_V4: the timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
  }
  const { htf, group, latest } = higherTimeframeBars(bars, tf, context);
  return mapToChart(expr(htf), group, latest, false, false);
}
function movingAverage(b, source, type, len, factor) {
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(b, a);
  const volume = b.map((x) => x.volume ?? NaN);
  const src = source === "volume" ? S(volume) : getSourceSeries(b, source);
  const ema = (x) => ta.ema(x, len);
  const gd = (x) => {
    const e = ema(x);
    const a = A(e);
    const c = A(ema(e));
    return S(a.map((v, i) => v * (1 + factor) - c[i] * factor));
  };
  switch (type) {
    case "SMA":
      return A(ta.sma(src, len));
    case "EMA":
      return A(ema(src));
    case "WMA":
      return A(ta.wma(src, len));
    case "Hull MA": {
      const half = A(ta.wma(src, len / 2));
      const full = A(ta.wma(src, len));
      return A(ta.wma(S(half.map((v, i) => 2 * v - full[i])), Math.round(Math.sqrt(len))));
    }
    case "VWMA":
      return A(ta.vwma(src, len, S(volume)));
    case "RMA":
      return A(ta.rma(src, len));
    case "TEMA": {
      const ema1 = ema(src);
      const ema2 = ema(ema1);
      const e1 = A(ema1);
      const e2 = A(ema2);
      const e3 = A(ema(ema2));
      return e1.map((v, i) => 3 * (v - e2[i]) + e3[i]);
    }
    default:
      return A(gd(gd(gd(src))));
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const interval = barInterval(bars);
  const fastMa = security(bars, cfg.res1, chart, (b) => movingAverage(b, cfg.src1, cfg.fast_ma_source, cfg.fast_ma_len, cfg.fast_factorT3 * 1));
  const slowMa = security(bars, cfg.res2, chart, (b) => movingAverage(b, cfg.src2, cfg.slow_ma_source, cfg.slow_ma_len, cfg.slow_factorT3 * 1));
  const fastCol = String(color.new(cfg.fast_ma_col, 0));
  const slowCol = String(color.new(cfg.slow_ma_col, 0));
  const k = cfg.fast_ma_smooth;
  const colFinal = new Array(n);
  for (let i = 0; i < n; i++) {
    const f = fastMa[i];
    const fk = i - k >= 0 ? fastMa[i - k] : NaN;
    const up = ge(f, fk);
    const dn = lt(f, fk);
    const ccCol = cfg.show_fast_ma_cc && up ? cfg.bullish_col : cfg.show_fast_ma_cc && dn ? cfg.bearish_col : fastCol;
    const above = ge(f, slowMa[i]);
    const below = lt(f, slowMa[i]);
    const trCol = cfg.show_fast_ma_tr && above ? cfg.bullish_col : cfg.show_fast_ma_tr && below ? cfg.bearish_col : fastCol;
    colFinal[i] = cfg.show_fast_ma_tr ? trCol : ccCol;
  }
  const series = (off, value, col) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (i + off < 0)
        continue;
      out.push({ time: barTime(bars, i + off, interval), value: value(i), color: col(i) });
    }
    return out;
  };
  const fastColor = (i) => String(color.new(colFinal[i], 0));
  const slowColor = () => slowCol;
  const plot0 = series(cfg.fast_ma_off, (i) => fastMa[i], fastColor);
  const plot1 = series(cfg.slow_ma_off, (i) => cfg.show_slow_ma && truthy(slowMa[i]) ? slowMa[i] : NaN, slowColor);
  const plot2 = series(cfg.fast_ma_off, (i) => cfg.show_fill && truthy(fastMa[i]) ? fastMa[i] : NaN, fastColor);
  const plot3 = series(
    cfg.slow_ma_off,
    (i) => cfg.show_fill && cfg.show_slow_ma && truthy(slowMa[i]) ? slowMa[i] : NaN,
    slowColor
  );
  const fills = [{
    plot1: "plot2",
    plot2: "plot3",
    options: { title: "1" },
    colors: colFinal.map((c) => String(color.new(c, cfg.fill_transp)))
  }];
  const alertCalls = [];
  const tickerid = tickeridOf(chart);
  const at = (a, j) => j >= 0 ? a[j] : NaN;
  for (let i = 0; i < n; i++) {
    const price = str.tostring(bars[i].close);
    const push = (message) => alertCalls.push({ time: bars[i].time, message, freq: "once_per_bar_close" });
    const fast = (back) => at(fastMa, i - back);
    const slow = (back) => at(slowMa, i - back);
    const slopeUp = lt(fast(1), fast(1 + k)) && ge(fast(0), fast(k));
    const slopeDn = gt(fast(1), fast(1 + k)) && lt(fast(0), fast(k));
    const crossUp = lt(fast(1), slow(1)) && ge(fast(0), slow(0));
    const crossDn = gt(fast(1), slow(1)) && lt(fast(0), slow(0));
    const fastTf = `Symbol = (${tickerid}) Fast MA TimeFrame = (${cfg.res1})`;
    const bothTf = `${fastTf} Slow MA TimeFrame = (${cfg.res2})`;
    if (cfg.alert_Slope_Bull && slopeUp)
      push(`${fastTf} Current Price (${price}) Fast MA Slope Up.`);
    if (cfg.alert_Slope_Bear && slopeDn)
      push(`${fastTf} Current Price (${price}) Fast MA Slope Down.`);
    if (cfg.alert_Cross_Bull && crossUp)
      push(`${bothTf} Current Price (${price}) Fast MA Crosses Above Slow MA.`);
    if (cfg.alert_Cross_Bear && crossDn)
      push(`${bothTf} Current Price (${price}) Fast MA Crosses Below Slow MA.`);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3 },
    fills,
    alertCalls
  };
}
var CmUltimateMaMtfV4 = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  CmUltimateMaMtfV4,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
