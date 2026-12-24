import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars,
  periodStarts
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bjorgum-mtf-ma.ts
import {
  ta,
  taStep,
  Series,
  getSourceSeries,
  color,
  timeframe,
  mapToChart,
  heikinAshi
} from "oakscriptjs";
var defaultInputs = {
  smooth: true,
  bar: true,
  bartype: "MA 1",
  maType1: "EMA",
  maType2: "EMA",
  maType3: "EMA",
  maLength1: 50,
  maLength2: 0,
  maLength3: 0,
  inp: "hl2",
  alpha: 0.07,
  tf1: "",
  tf2: "",
  tf3: "",
  rsiLen: 14,
  colType1: "MA",
  colType2: "MA",
  colType3: "MA",
  maBull1: "#64b5f6",
  maBear1: "#ef5350",
  maBull2: "#64b5f6",
  maBear2: "#ef5350",
  maBull3: "#64b5f6",
  maBear3: "#ef5350",
  transp1: 0,
  transp2: 0,
  transp3: 0,
  lineW1: 1,
  lineW2: 1,
  lineW3: 1,
  rsiBull1: "#0000ff",
  rsiBear1: "#ff0000",
  rsiBull2: "#0000ff",
  rsiBear2: "#ff0000",
  rsiBull3: "#0000ff",
  rsiBear3: "#ff0000"
};
var MA_TYPES = ["EMA", "HEMA", "SMA", "HMA", "WMA", "DEMA", "VWMA", "VWAP", "T3", "IT"];
var G_GENERAL = "General Settings";
var G_TYPE = "MA Type";
var G_MA = "MA Settings";
var G_IT = "IT Trendline";
var G_RES = "Resolution";
var G_MOM = "Momentum";
var G_COLTYPE = "MA Color Type";
var G_COL = "MA Color/ Transp/ Linewidth";
var G_RSI = "RSI Based Colors - Bull/ Bear";
var TIP_ZERO = "Setting to zero disables the MA. Use 1,2 or 3 MA's";
var TIP_TF = "Go multi-time frame with each MA individually! This effects which time frame the RSI color is based from aswell";
var TIP_COLTYPE = "Choose color scheme. One is based on RSI value, the other a rising or falling MA";
var TIP_MACOL = "These select MA color if you've chosen rising/ falling scheme";
var TIP_RSICOL = "These select MA color if you've chosen momentum based scheme";
var d = defaultInputs;
var inputConfig = [
  { id: "smooth", type: "bool", title: "Smooth", defval: d.smooth, group: G_GENERAL },
  { id: "bar", type: "bool", title: "Bar Color", defval: d.bar, group: G_GENERAL },
  {
    id: "bartype",
    type: "string",
    title: "Bar Color Type",
    defval: d.bartype,
    group: G_GENERAL,
    options: ["MA 1", "MA 2", "MA 3", "RSI 1", "RSI 2", "RSI 3"],
    tooltip: "This selects what your bar color is based on"
  },
  { id: "maType1", type: "string", title: "MA Type #1", defval: d.maType1, group: G_TYPE, options: MA_TYPES },
  { id: "maType2", type: "string", title: "MA Type #2", defval: d.maType2, group: G_TYPE, options: MA_TYPES },
  { id: "maType3", type: "string", title: "MA Type #3", defval: d.maType3, group: G_TYPE, options: MA_TYPES },
  { id: "maLength1", type: "int", title: "MA Length #1", defval: d.maLength1, group: G_MA, min: 1 },
  { id: "maLength2", type: "int", title: "MA Length #2", defval: d.maLength2, group: G_MA, tooltip: TIP_ZERO },
  { id: "maLength3", type: "int", title: "MA Length #3", defval: d.maLength3, group: G_MA, tooltip: TIP_ZERO },
  {
    id: "inp",
    type: "source",
    title: "Source",
    defval: d.inp,
    group: G_IT,
    tooltip: "These two are inputs strcity pertaining to Ehlers Instantaneous Trendline (IT)"
  },
  { id: "alpha", type: "float", title: "Alpha", defval: d.alpha, group: G_IT, min: 0.01 },
  { id: "tf1", type: "timeframe", title: "Timeframe 1", defval: d.tf1, group: G_RES, tooltip: TIP_TF },
  { id: "tf2", type: "timeframe", title: "Timeframe 2", defval: d.tf2, group: G_RES, tooltip: TIP_TF },
  { id: "tf3", type: "timeframe", title: "Timeframe 3", defval: d.tf3, group: G_RES, tooltip: TIP_TF },
  {
    id: "rsiLen",
    type: "int",
    title: "RSI Length",
    defval: d.rsiLen,
    group: G_MOM,
    tooltip: "RSI input is used for momrntum color schemes. Gievs a visual of momentum along with your trend"
  },
  { id: "colType1", type: "string", title: "Color Type 1", defval: d.colType1, group: G_COLTYPE, options: ["RSI", "MA"], tooltip: TIP_COLTYPE },
  { id: "colType2", type: "string", title: "Color Type 2", defval: d.colType2, group: G_COLTYPE, options: ["RSI", "MA"], tooltip: TIP_COLTYPE },
  { id: "colType3", type: "string", title: "Color Type 3", defval: d.colType3, group: G_COLTYPE, options: ["RSI", "MA"], tooltip: TIP_COLTYPE },
  { id: "maBull1", type: "color", title: "", defval: d.maBull1, group: G_COL, inline: "1", tooltip: TIP_MACOL },
  { id: "maBear1", type: "color", title: "", defval: d.maBear1, group: G_COL, inline: "1", tooltip: TIP_MACOL },
  { id: "maBull2", type: "color", title: "", defval: d.maBull2, group: G_COL, inline: "2", tooltip: TIP_MACOL },
  { id: "maBear2", type: "color", title: "", defval: d.maBear2, group: G_COL, inline: "2", tooltip: TIP_MACOL },
  { id: "maBull3", type: "color", title: "", defval: d.maBull3, group: G_COL, inline: "3", tooltip: TIP_MACOL },
  { id: "maBear3", type: "color", title: "", defval: d.maBear3, group: G_COL, inline: "3", tooltip: TIP_MACOL },
  { id: "transp1", type: "int", title: "", defval: d.transp1, group: G_COL, inline: "1" },
  { id: "transp2", type: "int", title: "", defval: d.transp2, group: G_COL, inline: "2" },
  { id: "transp3", type: "int", title: "", defval: d.transp3, group: G_COL, inline: "3" },
  { id: "lineW1", type: "int", title: "", defval: d.lineW1, group: G_COL, inline: "1" },
  { id: "lineW2", type: "int", title: "", defval: d.lineW2, group: G_COL, inline: "2" },
  { id: "lineW3", type: "int", title: "", defval: d.lineW3, group: G_COL, inline: "3" },
  { id: "rsiBull1", type: "color", title: "", defval: d.rsiBull1, group: G_RSI, inline: "a", tooltip: TIP_RSICOL },
  { id: "rsiBear1", type: "color", title: "", defval: d.rsiBear1, group: G_RSI, inline: "a", tooltip: TIP_RSICOL },
  { id: "rsiBull2", type: "color", title: "", defval: d.rsiBull2, group: G_RSI, inline: "b", tooltip: TIP_RSICOL },
  { id: "rsiBear2", type: "color", title: "", defval: d.rsiBear2, group: G_RSI, inline: "b", tooltip: TIP_RSICOL },
  { id: "rsiBull3", type: "color", title: "", defval: d.rsiBull3, group: G_RSI, inline: "c", tooltip: TIP_RSICOL },
  { id: "rsiBear3", type: "color", title: "", defval: d.rsiBear3, group: G_RSI, inline: "c", tooltip: TIP_RSICOL }
];
var plotConfig = [
  { id: "plot0", title: "Moving Average #1", color: "#2196F3", lineWidth: 1 },
  { id: "plot1", title: "Moving Average #2", color: "#2196F3", lineWidth: 1 },
  { id: "plot2", title: "Moving Average #3", color: "#2196F3", lineWidth: 1 }
];
var metadata = {
  title: "Bjorgum MTF MA",
  shortTitle: "Bj Multi-MA",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => a - b >= -EPS;
var nz = (v) => Number.isNaN(v) ? 0 : v;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    const own = bars.map((_b, i) => i);
    return { htf: bars, group: own, first: own, latest: own };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Bjorgum MTF MA: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function arraySlots(bars, cfg, chart) {
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const alpha = cfg.alpha;
  const chartTf = chartTimeframe(bars, chart);
  let dayStarts = null;
  const seriesOf = (ctx, tf) => {
    const b = ctx.htf;
    const m = b.length;
    const S = (a) => Series.fromArray(b, a);
    const close = S(b.map((x) => x.close));
    const volume = b.map((x) => x.volume ?? NaN);
    const haOpen = heikinAshi(b).map((x) => x.open);
    const inp = A(getSourceSeries(b, cfg.inp));
    const itrend = new Array(m);
    for (let i = 0; i < m; i++) {
      const s0 = inp[i];
      const s1 = i > 0 ? nz(inp[i - 1]) : 0;
      const s2 = i > 1 ? nz(inp[i - 2]) : 0;
      const t1 = i > 0 ? nz(itrend[i - 1]) : 0;
      const t2 = i > 1 ? nz(itrend[i - 2]) : 0;
      itrend[i] = i < 7 ? (s0 + 2 * s1 + s2) / 4 : (alpha - alpha ** 2 / 4) * s0 + 0.5 * alpha ** 2 * s1 - (alpha - 0.75 * alpha ** 2) * s2 + 2 * (1 - alpha) * t1 - (1 - alpha) ** 2 * t2;
    }
    const vwap = () => {
      const hlc3 = b.map((x) => (x.high + x.low + x.close) / 3);
      const own = tf.trim() === "" ? chartTf : tf;
      if (own !== "" && timeframe.in_seconds(own) >= 86400)
        return hlc3.map((v, i) => v * volume[i] / volume[i]);
      if (!hasCalendar(chart)) {
        throw new Error(
          'Bjorgum MTF MA: the type "VWAP" on an intraday timeframe restarts on each trading day, which needs the exchange time zone and session (chart context)'
        );
      }
      dayStarts ??= periodStarts(bars, "D", chart);
      const days = dayStarts;
      const newDay = b.map((_x, i) => i === 0 || days[ctx.first[i]] !== days[ctx.first[i - 1]] ? 1 : 0);
      return A(ta.vwap(S(hlc3), S(volume), S(newDay)));
    };
    const getMA = (type, length) => {
      const e = (src) => ta.ema(src, length);
      switch (type) {
        case "HEMA":
          return A(e(S(haOpen)));
        case "SMA":
          return A(ta.sma(close, length));
        case "HMA":
          return A(ta.hma(close, length));
        case "WMA":
          return A(ta.wma(close, length));
        case "VWMA":
          return A(ta.vwma(close, length, S(volume)));
        case "VWAP":
          return vwap();
        case "DEMA": {
          const e1 = e(close);
          const e2 = A(e(e1));
          return A(e1).map((v, i) => 2 * v - e2[i]);
        }
        case "T3": {
          const axe1 = e(close);
          const axe2 = e(axe1);
          const axe3 = e(axe2);
          const axe4 = e(axe3);
          const axe5 = e(axe4);
          const axe6 = A(e(axe5));
          const a3 = A(axe3);
          const a4 = A(axe4);
          const a5 = A(axe5);
          const ab = 0.7;
          const ac1 = -ab * ab * ab;
          const ac2 = 3 * ab * ab + 3 * ab * ab * ab;
          const ac3 = -6 * ab * ab - 3 * ab - 3 * ab * ab * ab;
          const ac4 = 1 + 3 * ab + ab * ab * ab + 3 * ab * ab;
          return axe6.map((v, i) => ac1 * v + ac2 * a5[i] + ac3 * a4[i] + ac4 * a3[i]);
        }
        case "IT":
          return itrend;
        default:
          return A(e(close));
      }
    };
    return { getMA, rsi: A(ta.rsi(close, cfg.rsiLen)) };
  };
  const contexts = /* @__PURE__ */ new Map();
  const contextOf = (tf) => {
    let c = contexts.get(tf);
    if (!c) {
      const ctx = timeframeBars(bars, tf, chart);
      c = { ctx, series: seriesOf(ctx, tf) };
      contexts.set(tf, c);
    }
    return c;
  };
  const slot = (type, lengthInput, tf) => {
    const { ctx, series } = contextOf(tf);
    const ma = series.getMA(type, lengthInput === 0 ? 1 : lengthInput);
    const direc = ma.map((v, i) => i > 0 && ge(v, ma[i - 1]) ? 1 : 0);
    const closeOf = (i) => bars[i].close;
    if (tf === "") {
      return {
        plot: ma,
        con: direc.map((v) => v === 1),
        rsi: series.rsi,
        sig: ma,
        bar: ma.map((v, i) => ge(closeOf(i), v))
      };
    }
    const { group, latest } = ctx;
    const security = (values, gapsOn) => {
      const onChart = mapToChart(values, group, latest, false, gapsOn);
      return onChart.map((_v, i) => i > 0 ? onChart[i - 1] : NaN);
    };
    const step = (values) => security(values, false);
    const gaps = (values) => security(values, true);
    const maStep = step(ma);
    return {
      plot: cfg.smooth ? gaps(ma) : maStep,
      con: step(direc).map((v) => v === 1),
      rsi: step(series.rsi),
      sig: maStep,
      bar: maStep.map((v, i) => ge(closeOf(i), v))
    };
  };
  return slot;
}
function stepMa(type, length) {
  const ema = () => taStep.ema(length);
  switch (type) {
    case "HEMA": {
      const e = ema();
      return { step: (_b, ha) => e.step(ha), steps: [e] };
    }
    case "SMA": {
      const m = taStep.sma();
      return { step: (b) => m.step(b.close, length), steps: [m] };
    }
    case "HMA": {
      const m = taStep.hma(length);
      return { step: (b) => m.step(b.close), steps: [m] };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (b) => m.step(b.close, length), steps: [m] };
    }
    case "VWMA": {
      const m = taStep.vwma(length);
      return { step: (b) => m.step(b.close, b.volume ?? NaN), steps: [m] };
    }
    case "DEMA": {
      const e1 = ema();
      const e2 = ema();
      return { step: (b) => {
        const v = e1.step(b.close);
        return 2 * v - e2.step(v);
      }, steps: [e1, e2] };
    }
    case "T3": {
      const e = [ema(), ema(), ema(), ema(), ema(), ema()];
      const ab = 0.7;
      const ac1 = -ab * ab * ab;
      const ac2 = 3 * ab * ab + 3 * ab * ab * ab;
      const ac3 = -6 * ab * ab - 3 * ab - 3 * ab * ab * ab;
      const ac4 = 1 + 3 * ab + ab * ab * ab + 3 * ab * ab;
      return {
        step: (b) => {
          const axe1 = e[0].step(b.close);
          const axe2 = e[1].step(axe1);
          const axe3 = e[2].step(axe2);
          const axe4 = e[3].step(axe3);
          const axe5 = e[4].step(axe4);
          const axe6 = e[5].step(axe5);
          return ac1 * axe6 + ac2 * axe5 + ac3 * axe4 + ac4 * axe3;
        },
        steps: e
      };
    }
    case "IT":
      return { step: (_b, _ha, it) => it, steps: [] };
    default: {
      const e = ema();
      return { step: (b) => e.step(b.close), steps: [e] };
    }
  }
}
var CROSS_PAIRS = [[3, 0], [3, 1], [3, 2], [0, 1], [0, 2], [1, 2]];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const alpha = cfg.alpha;
  const specs = [
    { type: cfg.maType1, length: cfg.maLength1, tf: cfg.tf1 },
    { type: cfg.maType2, length: cfg.maLength2, tf: cfg.tf2 },
    { type: cfg.maType3, length: cfg.maLength3, tf: cfg.tf3 }
  ];
  const preOf = (sp) => sp.tf !== "" || sp.type === "VWAP" || sp.type === "IT" && !isBarSource(cfg.inp);
  const anyPre = specs.some(preOf);
  const anyIt = specs.some((sp) => !preOf(sp) && sp.type === "IT");
  const anyHa = specs.some((sp) => !preOf(sp) && sp.type === "HEMA");
  const inpOf = barSource(cfg.inp);
  const bulls = [cfg.maBull1, cfg.maBull2, cfg.maBull3];
  const bears = [cfg.maBear1, cfg.maBear2, cfg.maBear3];
  const rsiBulls = [cfg.rsiBull1, cfg.rsiBull2, cfg.rsiBull3];
  const rsiBears = [cfg.rsiBear1, cfg.rsiBear2, cfg.rsiBear3];
  const colTypes = [cfg.colType1, cfg.colType2, cfg.colType3];
  const transps = [cfg.transp1, cfg.transp2, cfg.transp3];
  const shown = [true, cfg.maType2 === "IT" || cfg.maLength2 !== 0, cfg.maType3 === "IT" || cfg.maLength3 !== 0];
  const barSlot = cfg.bartype === "MA 1" || cfg.bartype === "RSI 1" ? 0 : cfg.bartype === "MA 2" || cfg.bartype === "RSI 2" ? 1 : 2;
  const barRsi = cfg.bartype.startsWith("RSI");
  const grad = (rsi, bear, bull) => color.from_gradient(rsi, 30, 70, bear, bull);
  const plot = [NaN, NaN, NaN];
  const con = [false, false, false];
  const rsis = [NaN, NaN, NaN];
  const sigs = [NaN, NaN, NaN, NaN];
  const prevs = [NaN, NaN, NaN, NaN];
  const barConds = [false, false, false];
  return {
    fullRunReason: () => anyPre ? "average calculated on the whole bar set (higher timeframe, VWAP)" : null,
    init(bars, chart) {
      const slotOf = anyPre ? arraySlots(bars, cfg, chart) : null;
      const slots = specs.map((sp) => {
        if (preOf(sp))
          return { ma: null, rsi: null, pre: slotOf(sp.type, sp.length, sp.tf), sig: [] };
        return { ma: stepMa(sp.type, sp.length === 0 ? 1 : sp.length), rsi: taStep.rsi(cfg.rsiLen), pre: null, sig: [] };
      });
      const s = {
        slots,
        inp: [],
        itrend: [],
        plots: [[], [], []],
        flags: Array.from({ length: 12 }, () => []),
        times: Array.from({ length: 12 }, () => []),
        barColors: [],
        steps: slots.flatMap((sl) => sl.ma ? [...sl.ma.steps, sl.rsi] : []),
        vars: { haOpen: NaN, haClose: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, ...s.times];
      s.series = [s.inp, s.itrend, ...s.plots, ...s.flags, ...slots.map((sl) => sl.sig)];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      let haOpen = NaN;
      if (anyHa) {
        haOpen = i > 0 ? (v.haOpen + v.haClose) / 2 : (b.open + b.close) / 2;
        v.haOpen = haOpen;
        v.haClose = (b.open + b.high + b.low + b.close) / 4;
      }
      let it = NaN;
      if (anyIt) {
        const s0 = inpOf(b);
        s.inp[i] = s0;
        const s1 = i > 0 ? nz(s.inp[i - 1]) : 0;
        const s2 = i > 1 ? nz(s.inp[i - 2]) : 0;
        const t1 = i > 0 ? nz(s.itrend[i - 1]) : 0;
        const t2 = i > 1 ? nz(s.itrend[i - 2]) : 0;
        it = i < 7 ? (s0 + 2 * s1 + s2) / 4 : (alpha - alpha ** 2 / 4) * s0 + 0.5 * alpha ** 2 * s1 - (alpha - 0.75 * alpha ** 2) * s2 + 2 * (1 - alpha) * t1 - (1 - alpha) ** 2 * t2;
        s.itrend[i] = it;
      }
      for (let k = 0; k < 3; k++) {
        const sl = s.slots[k];
        if (sl.pre) {
          plot[k] = sl.pre.plot[i];
          con[k] = sl.pre.con[i];
          rsis[k] = sl.pre.rsi[i];
          sigs[k] = sl.pre.sig[i];
          barConds[k] = sl.pre.bar[i];
        } else {
          const ma = sl.ma.step(b, haOpen, it);
          con[k] = i > 0 && ge(ma, sl.sig[i - 1]);
          plot[k] = ma;
          rsis[k] = sl.rsi.step(b.close);
          sigs[k] = ma;
          barConds[k] = ge(b.close, ma);
        }
        sl.sig[i] = sigs[k];
      }
      let barColor = null;
      for (let k = 0; k < 3; k++) {
        const rsiCol = grad(rsis[k], rsiBears[k], rsiBulls[k]);
        const maCol = colTypes[k] === "MA" ? con[k] ? bulls[k] : bears[k] : rsiCol;
        s.plots[k][i] = { time, value: shown[k] ? plot[k] : NaN, color: String(color.new(maCol, transps[k])) };
        if (cfg.bar && k === barSlot) {
          barColor = barRsi ? Number.isNaN(rsis[k]) ? null : rsiCol : barConds[k] ? bulls[k] : bears[k];
        }
      }
      if (barColor !== null)
        s.barColors.push({ time, color: barColor });
      sigs[3] = b.close;
      for (let k = 0; k < 4; k++)
        prevs[k] = i === 0 ? NaN : k === 3 ? bars[i - 1].close : s.slots[k].sig[i - 1];
      for (let k = 0; k < 6; k++) {
        const [x, y] = CROSS_PAIRS[k];
        const a = sigs[x], w = sigs[y], pa = prevs[x], pw = prevs[y];
        const over = a > w && pa <= pw;
        const under = a < w && pa >= pw;
        s.flags[2 * k][i] = over;
        s.flags[2 * k + 1][i] = under;
        if (over)
          s.times[2 * k].push(time);
        if (under)
          s.times[2 * k + 1].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Close crossed above MA 1", message: "Close crossed above MA 1 on {{interval}} chart. Price is {{close}}" },
  { id: "alert1", title: "Close crossed below MA 1", message: "Close crossed below MA 1 on {{interval}} chart. Price is {{close}}" },
  { id: "alert2", title: "Close crossed above MA 2", message: "Close crossed above MA 2 on {{interval}} chart. Price is {{close}}" },
  { id: "alert3", title: "Close crossed below MA 2", message: "Close crossed below MA 2 on {{interval}} chart. Price is {{close}}" },
  { id: "alert4", title: "Close crossed above MA 3", message: "Close crossed above MA 3 on {{interval}} chart. Price is {{close}}" },
  { id: "alert5", title: "Close crossed below MA 3", message: "Close crossed below MA 3 on {{interval}} chart. Price is {{close}}" },
  { id: "alert6", title: "MA 1 crossed above MA 2", message: "MA 1 crossed above MA 2 on {{interval}} chart. Price is {{close}}'" },
  { id: "alert7", title: "MA 1 crossed below MA 2", message: "MA 1 crossed below MA 2 on {{interval}} chart. Price is {{close}}'" },
  { id: "alert8", title: "MA 1 crossed above MA 3", message: "MA 1 crossed above MA 3 on {{interval}} chart. Price is {{close}}'" },
  { id: "alert9", title: "MA 1 crossed below MA 3", message: "MA 1 crossed below MA 3 on {{interval}} chart. Price is {{close}}'" },
  { id: "alert10", title: "MA 2 crossed above MA 3", message: "MA 2 crossed above MA 3 on {{interval}} chart. Price is {{close}}'" },
  { id: "alert11", title: "MA 2 crossed below MA 3", message: "MA 2 crossed below MA 3 on {{interval}} chart. Price is {{close}}'" }
];
var BjorgumMtfMa = {
  alertConditions,
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BjorgumMtfMa,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
