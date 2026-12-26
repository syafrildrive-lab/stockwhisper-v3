import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/multi-timeframe-support-and-resistance.ts
import {
  ta,
  Series,
  timeframe,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  bars: 15,
  tipe: "Body",
  show_c: true,
  show_5m: false,
  show_15m: false,
  show_30m: false,
  show_1h: false,
  show_4h: false,
  show_d: false,
  show_w: false,
  plot_ama: false,
  ama_length: 15
};
var TF = "Timeframes";
var inputConfig = [
  { id: "bars", type: "int", title: "Pivot", defval: 15 },
  { id: "tipe", type: "string", title: "Type", defval: "Body", options: ["Wick", "Body"] },
  { id: "show_c", type: "bool", title: "Current Timeframe", defval: true, group: TF },
  { id: "show_5m", type: "bool", title: "M5", defval: false, group: TF },
  { id: "show_15m", type: "bool", title: "M15", defval: false, group: TF },
  { id: "show_30m", type: "bool", title: "M30", defval: false, group: TF },
  { id: "show_1h", type: "bool", title: "H1", defval: false, group: TF },
  { id: "show_4h", type: "bool", title: "H4", defval: false, group: TF },
  { id: "show_d", type: "bool", title: "Daily", defval: false, group: TF },
  { id: "show_w", type: "bool", title: "Weekly", defval: false, group: TF },
  { id: "plot_ama", type: "bool", title: "Adaptive Moving Average", defval: false },
  { id: "ama_length", type: "int", title: "Line Length", defval: 15 }
];
var LEVELS = [
  { tf: "5", show: "show_5m", name: "M5", res: "#00aeff", sup: "#ffbf00" },
  { tf: "15", show: "show_15m", name: "M15", res: "#00aeffdd", sup: "#ffbf00dd" },
  { tf: "30", show: "show_30m", name: "M30", res: "#00aeffbb", sup: "#ffbf00bb" },
  { tf: "60", show: "show_1h", name: "H1", res: "#00aeff90", sup: "#ffbf0090" },
  { tf: "240", show: "show_4h", name: "H4", res: "#00aeff70", sup: "#ffbf0070" },
  { tf: "D", show: "show_d", name: "Daily", res: "#00aeff50", sup: "#ffbf0050" },
  { tf: "W", show: "show_w", name: "Weekly", res: "#00aeff30", sup: "#ffbf0030" },
  { tf: "", show: "show_c", name: "Current Timeframe", res: "#ff0040", sup: "#6aff00" }
];
var AMA_COLOR = "#ffffff";
var plotConfig = [
  ...LEVELS.flatMap((l, k) => [
    { id: `plot${2 * k}`, title: `Resistance ${l.name}`, color: l.res, lineWidth: 2 },
    { id: `plot${2 * k + 1}`, title: `Support ${l.name}`, color: l.sup, lineWidth: 2 }
  ]),
  { id: "plot16", title: "Adaptive Moving Average", color: AMA_COLOR, lineWidth: 2 }
];
var metadata = {
  title: "Multi Timeframe Support and Resistance [ABA Invest]",
  shortTitle: "MTF SnR [ABA Invest]",
  overlay: true
};
function fixnan(values) {
  let last = NaN;
  return values.map((v) => isNaN(v) ? last : last = v);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = cfg.bars;
  const wick = cfg.tipe === "Wick";
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const chartTf = chartTimeframe(bars, chart);
  const levels = (tf) => {
    const pivots = (src) => {
      const hi2 = A(ta.pivothigh(new Series(src, (b) => wick ? b.high : b.close), len, len));
      const lo2 = A(ta.pivotlow(new Series(src, (b) => wick ? b.low : b.close), len, len));
      return { hi: hi2.map((_v, k) => k > 0 ? hi2[k - 1] : NaN), lo: lo2.map((_v, k) => k > 0 ? lo2[k - 1] : NaN) };
    };
    if (tf === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
      const { hi: hi2, lo: lo2 } = pivots(bars);
      return { high: fixnan(hi2), low: fixnan(lo2) };
    }
    if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf))
      return null;
    const { htf, group, latest } = higherTimeframeBars(bars, tf, chart);
    const { hi, lo } = pivots(htf);
    return {
      high: fixnan(mapToChart(hi, group, latest, false, false)),
      low: fixnan(mapToChart(lo, group, latest, false, false))
    };
  };
  const shift = len + 1;
  const interval = barInterval(bars);
  const level = (values, show, col) => {
    const out = [];
    for (let i = shift; i < n; i++) {
      const change = values ? values[i] - values[i - 1] : NaN;
      out.push({
        time: barTime(bars, i - shift, interval),
        value: show && values ? values[i] : NaN,
        color: !isNaN(change) && change !== 0 ? "transparent" : col
      });
    }
    return out;
  };
  const plots = {};
  LEVELS.forEach((l, k) => {
    const show = cfg[l.show];
    const tfName = l.tf === "" ? chartTf : l.tf;
    const lv = levels(l.tf);
    if (show && !lv) {
      throw new Error(`Multi Timeframe Support and Resistance: the ${l.name} levels need the bars of the timeframe "${tfName}", which is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
    }
    plots[`plot${2 * k}`] = level(lv?.high ?? null, show, l.res);
    plots[`plot${2 * k + 1}`] = level(lv?.low ?? null, show, l.sup);
  });
  const L = cfg.ama_length;
  const signOf = (v) => isNaN(v) ? NaN : Math.sign(v);
  const highest = A(ta.highest(new Series(bars, (b) => b.high), L));
  const lowest = A(ta.lowest(new Series(bars, (b) => b.low), L));
  const newExtreme = bars.map((_b, i) => {
    const hh = Math.max(signOf(i > 0 ? highest[i] - highest[i - 1] : NaN), 0);
    const ll = Math.max(signOf(i > 0 ? (lowest[i] - lowest[i - 1]) * -1 : NaN), 0);
    return !isNaN(hh) && hh !== 0 || !isNaN(ll) && ll !== 0 ? 1 : 0;
  });
  const share = A(ta.sma(Series.fromArray(bars, newExtreme), L));
  const ama = new Array(n);
  for (let i = 0; i < n; i++) {
    const tc = share[i] ** 2;
    const prev = i > 0 ? ama[i - 1] : NaN;
    const v = prev + tc * (bars[i].close - prev);
    ama[i] = isNaN(v) ? bars[i].close : v;
  }
  plots.plot16 = bars.map((b, i) => ({ time: b.time, value: cfg.plot_ama ? ama[i] : NaN, color: AMA_COLOR }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots
  };
}
var MultiTimeframeSupportAndResistance = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MultiTimeframeSupportAndResistance,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
