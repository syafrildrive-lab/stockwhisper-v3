import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/one-shot-one-kill-ict-liquidity-mmxm-cisd-ote.ts
import {
  ta,
  Series,
  timeframe,
  mapToChart,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  BarBackCheck: 5,
  CISDVal: 25,
  SwingPeriod: 50,
  MaxSwingBack_Method: "All",
  MaxSwingBack: 100,
  CISD_AShow: true,
  CISD_HShow: true,
  CISD_LShow: true,
  CISD_HNColor: "#870505",
  CISD_LNColor: "#014f07",
  // #b90000b8 and #069206a7: an input colour keeps an alpha of 2 decimals
  CISD_HLColor: "rgba(185, 0, 0, 0.72)",
  CISD_LLColor: "rgba(6, 146, 6, 0.65)",
  Liquidity_AShow: true,
  Liquidity_HShow: true,
  Liquidity_LShow: true,
  Liquidity_HNColor: "#870505",
  Liquidity_LNColor: "#014f07",
  Liquidity_HLColor: "rgba(185, 0, 0, 0.72)",
  Liquidity_LLColor: "rgba(6, 146, 6, 0.65)"
};
var G_CISD = "CISD Logical Setting";
var G_LIQ = "Liquidity Logical Setting";
var G_CISD_D = "CISD Display Setting";
var G_LIQ_D = "Liquidity Display Setting";
var d = defaultInputs;
var inputConfig = [
  { id: "BarBackCheck", type: "int", title: "Bar Back Check", defval: d.BarBackCheck, min: 1, group: G_CISD },
  { id: "CISDVal", type: "int", title: "CISD Level Validity", defval: d.CISDVal, min: 1, group: G_CISD },
  { id: "SwingPeriod", type: "int", title: "Swing Period", defval: d.SwingPeriod, min: 1, group: G_LIQ },
  { id: "MaxSwingBack_Method", type: "string", title: "Max Swing Back Method", defval: d.MaxSwingBack_Method, options: ["All", "Custom"], group: G_LIQ },
  { id: "MaxSwingBack", type: "int", title: "Swing Swing Back", defval: d.MaxSwingBack, min: 1, group: G_LIQ },
  { id: "CISD_AShow", type: "bool", title: "Show All CISD", defval: true, group: G_CISD_D },
  { id: "CISD_HShow", type: "bool", title: "Show High CISD", defval: true, group: G_CISD_D, inline: "CH" },
  { id: "CISD_LShow", type: "bool", title: "Show Low CISD", defval: true, group: G_CISD_D, inline: "CL" },
  { id: "CISD_HNColor", type: "color", title: "Name", defval: d.CISD_HNColor, group: G_CISD_D, inline: "CH" },
  { id: "CISD_LNColor", type: "color", title: "Name", defval: d.CISD_LNColor, group: G_CISD_D, inline: "CL" },
  { id: "CISD_HLColor", type: "color", title: "Line", defval: d.CISD_HLColor, group: G_CISD_D, inline: "CH" },
  { id: "CISD_LLColor", type: "color", title: "Line", defval: d.CISD_LLColor, group: G_CISD_D, inline: "CL" },
  { id: "Liquidity_AShow", type: "bool", title: "Show All Liquidity", defval: true, group: G_LIQ_D },
  { id: "Liquidity_HShow", type: "bool", title: "Show High Liquidity", defval: true, group: G_LIQ_D, inline: "SH" },
  { id: "Liquidity_LShow", type: "bool", title: "Show Low Liquidity", defval: true, group: G_LIQ_D, inline: "SL" },
  { id: "Liquidity_HNColor", type: "color", title: "Name", defval: d.Liquidity_HNColor, group: G_LIQ_D, inline: "SH" },
  { id: "Liquidity_LNColor", type: "color", title: "Name", defval: d.Liquidity_LNColor, group: G_LIQ_D, inline: "SL" },
  { id: "Liquidity_HLColor", type: "color", title: "Line", defval: d.Liquidity_HLColor, group: G_LIQ_D, inline: "SH" },
  { id: "Liquidity_LLColor", type: "color", title: "Line", defval: d.Liquidity_LLColor, group: G_LIQ_D, inline: "SL" }
];
var plotConfig = [];
var metadata = {
  title: "One Shot One Kill ICT [TradingFinder] Liquidity MMXM + CISD OTE",
  shortTitle: "TFlab One Shot One Kill",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && b - a <= EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a - b <= EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !eq(a, b);
var max = (...v) => v.some(Number.isNaN) ? NaN : Math.max(...v);
var min = (...v) => v.some(Number.isNaN) ? NaN : Math.min(...v);
var BLACK = "#363A45";
var CLEAR = "#ffffff00";
var NA = "transparent";
var Z = 1e17;
var FIBS = [0.236, 0.382, 0.5, 0.618, 0.786];
function previousDay(bars, chart) {
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  let H;
  let L;
  let T;
  if (chartTf === "" || timeframe.in_seconds("1D") === timeframe.in_seconds(chartTf)) {
    H = bars.map((b) => b.high);
    L = bars.map((b) => b.low);
    T = bars.map((b) => b.time);
  } else {
    if (timeframe.in_seconds("1D") < timeframe.in_seconds(chartTf)) {
      throw new Error(`One Shot One Kill ICT: the timeframe "1D" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
    }
    const { htf, group, latest } = higherTimeframeBars(bars, "1D", chart);
    H = mapToChart(htf.map((b) => b.high), group, latest, false, false);
    L = mapToChart(htf.map((b) => b.low), group, latest, false, false);
    T = mapToChart(htf.map((b) => b.time), group, latest, false, false);
  }
  if (!lastBarConfirmedOf(chart) && n > 1) {
    H[n - 1] = H[n - 2];
    L[n - 1] = L[n - 2];
    T[n - 1] = T[n - 2];
  }
  return { H, L, T };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  resetDrawings({ line: 500, label: 500 });
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  if (n === 0)
    return result;
  const ms = bars[0].time >= 1e12;
  const tms = (i) => i >= 0 && i < n ? ms ? bars[i].time : bars[i].time * 1e3 : NaN;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const open = bars.map((b) => b.open);
  const close = bars.map((b) => b.close);
  const at = (arr, i) => i >= 0 && i < n ? arr[i] : NaN;
  const atr = A(ta.atr(bars, 55));
  const SP = cfg.SwingPeriod;
  const msh = A(ta.pivothigh(Series.fromArray(bars, high), SP, SP));
  const msl = A(ta.pivotlow(Series.fromArray(bars, low), SP, SP));
  const pd = previousDay(bars, chart);
  const pdhLine = varDrawing();
  const pdlLine = varDrawing();
  const pdhLabel = varDrawing();
  const pdlLabel = varDrawing();
  const mshP = [];
  const mshI = [];
  const mshPermit = [];
  const aoiMsh = [];
  const mslP = [];
  const mslI = [];
  const mslPermit = [];
  const aoiMsl = [];
  const mshLine = varDrawing();
  const mslLine = varDrawing();
  const mshLabel = varDrawing();
  const mslLabel = varDrawing();
  const lq = {
    h: null,
    l: null,
    hPrev: null,
    lPrev: null
  };
  let bullHigh = 0;
  let bullLow = 0;
  let bearHigh = 0;
  let bearLow = 0;
  let cisdP_L = 0;
  let cisdP_H = 0;
  let bullBar = 0;
  let bearBar = 0;
  let permitHReset = true;
  let permitLReset = true;
  const cisdLineL = varDrawing();
  const cisdLineH = varDrawing();
  const cisdNameH = varDrawing();
  const cisdNameL = varDrawing();
  const beLines = Array.from({ length: 7 }, () => varDrawing());
  const beLabels = Array.from({ length: 7 }, () => varDrawing());
  const buLines = Array.from({ length: 7 }, () => varDrawing());
  const buLabels = Array.from({ length: 7 }, () => varDrawing());
  let gH = null;
  let gL = null;
  const x1Of = (l) => l ? line.get_x1(l) : NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const time = tms(i);
    if (ne(pd.T[i], at(pd.T, i - 1))) {
      const oldH = pdhLine.value;
      const oldL = pdlLine.value;
      const oldHL = pdhLabel.value;
      const oldLL = pdlLabel.value;
      pdhLine.value = line.new(time, pd.H[i], time, pd.H[i], "bar_time", "none", BLACK, "solid", 3);
      pdlLine.value = line.new(time, pd.L[i], time, pd.L[i], "bar_time", "none", BLACK, "solid", 3);
      pdhLabel.value = label.new(time, pd.H[i], "PDH", "bar_time", "price", CLEAR, "label_left", BLACK);
      pdlLabel.value = label.new(time, pd.L[i], "PDL", "bar_time", "price", CLEAR, "label_left", BLACK);
      if (oldH)
        line.delete(oldH);
      if (oldL)
        line.delete(oldL);
      if (oldHL)
        label.delete(oldHL);
      if (oldLL)
        label.delete(oldLL);
    } else {
      if (pdhLine.value)
        line.set_x2(pdhLine.value, time);
      if (pdlLine.value)
        line.set_x2(pdlLine.value, time);
      if (pdhLabel.value)
        label.set_x(pdhLabel.value, time);
      if (pdlLabel.value)
        label.set_x(pdlLabel.value, time);
    }
    const realLiquidity = true;
    const considerable = false;
    const backToBreak = 2;
    let hAlert = false;
    let lAlert = false;
    if (!Number.isNaN(msh[i]) && msh[i] !== 0) {
      mshP.push(at(high, i - SP));
      mshI.push(tms(i - SP));
      mshPermit.push(true);
      aoiMsh.push(Z);
    }
    if (!Number.isNaN(msl[i]) && msl[i] !== 0) {
      mslP.push(at(low, i - SP));
      mslI.push(tms(i - SP));
      mslPermit.push(true);
      aoiMsl.push(Z);
    }
    const all = cfg.MaxSwingBack_Method === "All";
    const hBack = all ? mshP.length : cfg.MaxSwingBack;
    const lBack = all ? mslP.length : cfg.MaxSwingBack;
    if (mshP.length > (all ? 1 : hBack) && i > 0) {
      for (let k = 1; k <= hBack; k++) {
        const j = mshP.length - k;
        const p = mshP[j];
        if (mshPermit[j]) {
          if (i <= aoiMsh[j] + backToBreak) {
            if (lt(p, high[i]) && gt(p, close[i]) && aoiMsh[j] === Z && realLiquidity || gt(p, close[i]) && lt(p, at(close, i - 1)) && lt(close[i], at(open, i - 1)) && lt(low[i], at(low, i - 1)) && considerable) {
              mshPermit[j] = false;
              if (cfg.Liquidity_AShow && cfg.Liquidity_HShow) {
                mshLine.value = line.new(mshI[j], p, time, p, "bar_time", "none", NA, "dashed");
                mshLabel.value = label.new(i, high[i] + 1.15 * atr[i], "Liquidity", "bar_index", "price", CLEAR, "label_down", NA, "small");
              }
              hAlert = true;
            }
          }
          if (lt(p, close[i]) && aoiMsh[j] === Z)
            aoiMsh[j] = i;
        }
      }
    }
    if (lq.hPrev === true && lq.h === false) {
      if (mshLine.value)
        line.set_color(mshLine.value, cfg.Liquidity_HLColor);
      if (mshLabel.value)
        label.set_textcolor(mshLabel.value, cfg.Liquidity_HNColor);
    }
    if (mslP.length > (all ? 1 : lBack) && i > 0) {
      for (let k = 1; k <= lBack; k++) {
        const j = mslP.length - k;
        const p = mslP[j];
        if (mslPermit[j]) {
          if (i <= aoiMsl[j] + backToBreak) {
            if (gt(p, low[i]) && lt(p, close[i]) && aoiMsl[j] === Z && realLiquidity || lt(p, close[i]) && gt(p, at(close, i - 1)) && gt(close[i], at(open, i - 1)) && gt(high[i], at(high, i - 1)) && considerable) {
              mslPermit[j] = false;
              if (cfg.Liquidity_AShow && cfg.Liquidity_LShow) {
                mslLine.value = line.new(mslI[j], p, time, p, "bar_time", "none", NA, "dashed");
                mslLabel.value = label.new(i, low[i] - 1.15 * atr[i], "Liquidity", "bar_index", "price", CLEAR, "label_up", NA, "small");
              }
              lAlert = true;
            }
          }
          if (gt(p, close[i]) && aoiMsl[j] === Z)
            aoiMsl[j] = i;
        }
      }
    }
    if (lq.lPrev === true && lq.l === false) {
      if (mslLine.value)
        line.set_color(mslLine.value, cfg.Liquidity_LLColor);
      if (mslLabel.value)
        label.set_textcolor(mslLabel.value, cfg.Liquidity_LNColor);
    }
    lq.hPrev = lq.h;
    lq.lPrev = lq.l;
    const prevHReset = permitHReset;
    const prevLReset = permitLReset;
    const bbc = cfg.BarBackCheck;
    const body = (k) => at(close, i - k) - at(open, i - k);
    const o = (k) => at(open, i - k);
    const later = time + 20 * (time - tms(i - 1));
    if (hAlert) {
      bearHigh = max(high[i], at(high, i - 1), at(high, i - 2));
      bearLow = low[i];
      bearBar = time;
      let permitHSet = true;
      for (let k = 1; k <= bbc; k++) {
        if (lt(body(k), 0) && permitHSet) {
          permitHReset = true;
          const two = bbc > 1 && k > 1;
          cisdP_H = two ? min(o(k - 1), o(k - 2)) : o(k - 1);
          const idx = two ? eq(min(o(k - 1), o(k - 2)), o(k - 2)) ? i - (k - 2) : i - (k - 1) : i - (k - 1);
          if (cfg.CISD_AShow && cfg.CISD_HShow) {
            cisdLineH.value = line.new(idx, cisdP_H, i, cisdP_H, "bar_index", "none", NA, "dotted");
            cisdNameH.value = label.new(
              idx + 1,
              at(low, idx) - atr[i] * 0.3,
              "CISD level",
              "bar_index",
              "price",
              NA,
              "label_upper_left",
              NA,
              "small"
            );
          }
          permitHSet = false;
        }
      }
    }
    if (permitHReset) {
      const within = le(i - x1Of(cisdLineH.value), cfg.CISDVal);
      if (ge(close[i], cisdP_H) && within && cisdLineH.value)
        line.set_x2(cisdLineH.value, i + 1);
      if (le(close[i], cisdP_H) && within) {
        permitHReset = false;
        if (cisdLineH.value)
          line.set_color(cisdLineH.value, "#890505");
        if (cisdNameH.value)
          label.set_textcolor(cisdNameH.value, "#890505");
      }
    }
    if (le(i - x1Of(cisdLineH.value), cfg.CISDVal)) {
      bearHigh = gt(high[i], bearHigh) ? high[i] : bearHigh;
      bearBar = ge(high[i], bearHigh) ? time : bearBar;
      bearLow = lt(low[i], bearLow) ? low[i] : bearLow;
    }
    if (prevHReset && !permitHReset) {
      const lv = [bearHigh, ...FIBS.map((f) => bearLow + (bearHigh - bearLow) * f), bearLow];
      const names = ["1", "0.236", "0.382", "0.5", "0.618", "0.786", "0"];
      lv.forEach((y, k) => {
        beLines[k].value = line.new(bearBar, y, later, y, "bar_time", "none", BLACK, "dashed");
      });
      lv.forEach((y, k) => {
        beLabels[k].value = label.new(later, y, names[k], "bar_time", "price", CLEAR, "label_left", BLACK);
      });
    }
    if (lAlert) {
      bullHigh = high[i];
      bullLow = min(low[i], at(low, i - 1), at(low, i - 2));
      bullBar = time;
      let permitLSet = true;
      for (let k = 1; k <= bbc; k++) {
        if (gt(body(k), 0) && permitLSet) {
          permitLReset = true;
          const two = bbc > 1 && k > 1;
          cisdP_L = two ? max(o(k - 1), o(k - 2)) : o(k - 1);
          const idx = two ? eq(max(o(k - 1), o(k - 2)), o(k - 2)) ? i - (k - 2) : i - (k - 1) : i - (k - 1);
          if (cfg.CISD_AShow && cfg.CISD_LShow) {
            cisdLineL.value = line.new(idx, cisdP_L, i, cisdP_L, "bar_index", "none", NA, "dotted");
            cisdNameL.value = label.new(
              idx + 1,
              at(high, idx) + atr[i] * 0.6,
              "CISD level",
              "bar_index",
              "price",
              NA,
              "label_lower_right",
              NA,
              "small"
            );
          }
          permitLSet = false;
        }
      }
    }
    if (permitLReset) {
      const within = le(i - x1Of(cisdLineL.value), cfg.CISDVal);
      if (le(close[i], cisdP_L) && within && cisdLineL.value)
        line.set_x2(cisdLineL.value, i + 1);
      if (ge(close[i], cisdP_L) && within) {
        permitLReset = false;
        if (cisdLineL.value)
          line.set_color(cisdLineL.value, "#016004");
        if (cisdNameL.value)
          label.set_textcolor(cisdNameL.value, "#016004");
      }
    }
    if (le(i - x1Of(cisdLineL.value), cfg.CISDVal)) {
      bullHigh = gt(high[i], bullHigh) ? high[i] : bullHigh;
      bullLow = lt(low[i], bullLow) ? low[i] : bullLow;
      bullBar = le(low[i], bullLow) ? time : bullBar;
    }
    if (prevLReset && !permitLReset) {
      const lv = [bullHigh, ...FIBS.map((f) => bullHigh + (bullLow - bullHigh) * f), bullLow];
      const names = ["0", "0.236", "0.382", "0.5", "0.618", "0.786", "1"];
      lv.forEach((y, k) => {
        buLines[k].value = line.new(bullBar, y, later, y, "bar_time", "none", BLACK, "dashed");
      });
      lv.forEach((y, k) => {
        buLabels[k].value = label.new(later, y, names[k], "bar_time", "price", CLEAR, "label_left", BLACK);
      });
    }
    if (gH !== null && permitHReset !== gH)
      lq.h = permitHReset;
    if (gL !== null && permitLReset !== gL)
      lq.l = permitLReset;
    gH = permitHReset;
    gL = permitLReset;
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, ms ? "ms" : "s");
  return { ...result, lines: out.lines ?? [], labels: out.labels ?? [] };
}
var OneShotOneKillIctLiquidityMmxmCisdOte = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  OneShotOneKillIctLiquidityMmxmCisdOte,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
