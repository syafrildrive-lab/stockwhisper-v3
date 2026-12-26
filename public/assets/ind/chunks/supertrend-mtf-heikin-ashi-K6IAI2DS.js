import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/supertrend-mtf-heikin-ashi.ts
import { taCore, taStep, timeframe, heikinAshi, mapToChart } from "oakscriptjs";
var defaultInputs = {
  mode: "Auto",
  htfUser: "5",
  mult: 2,
  period: 7
};
var inputConfig = [
  { id: "mode", type: "string", title: "HTF Method", defval: "Auto", options: ["Auto", "User Defined"] },
  { id: "htfUser", type: "timeframe", title: "Time Frame (if HTF Method=User Defined)", defval: "5" },
  { id: "mult", type: "float", title: "ATR Factor", defval: 2, min: 0.5, max: 100, step: 0.1 },
  { id: "period", type: "int", title: "ATR Period", defval: 7, min: 1, max: 100 }
];
var LIME = "#00E676";
var RED = "#FF5252";
var BLUE = "#2196F3";
var plotConfig = [
  { id: "plot0", title: "SuperTrend", color: LIME, lineWidth: 2 },
  { id: "plot1", title: "Supertrend HTF", color: BLUE, lineWidth: 3 },
  { id: "plot2", title: "Supertrend HTF Trend Up", color: BLUE, lineWidth: 4, style: "circles" },
  { id: "plot3", title: "Supertrend HTF Trend Down", color: RED, lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "Supertrend MTF Heikin Ashi",
  shortTitle: "Supertrend MTF Heikin Ashi",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function v4Period(tf) {
  const info = timeframe.info(tf);
  if (info.isdaily || info.isweekly || info.ismonthly) {
    const unit = info.isdaily ? "D" : info.isweekly ? "W" : "M";
    return info.multiplier === 1 ? unit : `${info.multiplier}${unit}`;
  }
  return info.period;
}
function autoTimeframe(period) {
  const map = {
    "1": "5",
    "3": "15",
    "5": "15",
    "15": "60",
    "30": "120",
    "45": "120",
    "60": "240",
    "120": "240",
    "180": "240",
    "240": "D",
    D: "W",
    W: "5W"
  };
  return map[period] ?? "D";
}
function supertrendStep(st, hl2, atr, c, c1, mult) {
  const up = hl2 - mult * atr;
  const dn = hl2 + mult * atr;
  const prevUp = st.tUp;
  const prevDown = st.tDown;
  st.tUp = gt(c1, prevUp) ? Math.max(up, prevUp) : up;
  st.tDown = lt(c1, prevDown) ? Math.min(dn, prevDown) : dn;
  const t = gt(c, prevDown) ? 1 : lt(c, prevUp) ? -1 : Number.isNaN(st.trend) ? 1 : st.trend;
  st.trend = t;
  return t === 1 ? st.tUp : st.tDown;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const v = (x) => Number.isFinite(x) ? x : NaN;
  const htfOf = (bars, chart) => {
    const chartTf = chartTimeframe(bars, chart);
    const htf = cfg.mode === "Auto" ? autoTimeframe(chartTf === "" ? "" : v4Period(chartTf)) : cfg.htfUser;
    const same = htf.trim() === "" || chartTf === "" || timeframe.in_seconds(htf) === timeframe.in_seconds(chartTf);
    return { chartTf, htf, same };
  };
  let other = false;
  return {
    key(bars, chart) {
      const { chartTf, htf, same } = htfOf(bars, chart);
      other = !same;
      return `${chartTf}|${htf}`;
    },
    // another timeframe: the periods and their Heikin Ashi bars from the whole bar set
    fullRunReason: () => other ? "another timeframe, calculated on the whole bar set" : null,
    init(bars, chart) {
      const { chartTf, htf, same } = htfOf(bars, chart);
      let pre = null;
      if (!same) {
        if (timeframe.in_seconds(htf) < timeframe.in_seconds(chartTf)) {
          throw new Error(`Supertrend MTF Heikin Ashi: the timeframe "${htf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
        }
        const sec = higherTimeframeBars(bars, htf, chart);
        const hha = heikinAshi(sec.htf);
        const hh = hha.map((b) => b.high);
        const hl = hha.map((b) => b.low);
        const hc = hha.map((b) => b.close);
        const ha2 = taCore.atr(cfg.period, hh, hl, hc);
        const toChart = (a) => mapToChart(a.map((_x, g) => g > 0 ? a[g - 1] : NaN), sec.group, sec.latest, true, false);
        pre = { high: toChart(hh), low: toChart(hl), close: toChart(hc), atr: toChart(ha2) };
      }
      const s = {
        atr: taStep.atr(cfg.period),
        pre,
        haOpen: [],
        haHigh: [],
        haLow: [],
        haClose: [],
        haAtr: [],
        trend: [],
        trendH: [],
        plots: [[], [], [], []],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: { st: { tUp: NaN, tDown: NaN, trend: NaN }, stH: { tUp: NaN, tDown: NaN, trend: NaN } },
        lists: [],
        series: []
      };
      s.steps = [s.atr];
      s.lists = [...s.times];
      s.series = [s.haOpen, s.haHigh, s.haLow, s.haClose, s.haAtr, s.trend, s.trendH, ...s.plots, ...s.flags];
      return s;
    },
    copyVars: (x) => ({ st: { ...x.st }, stH: { ...x.stH } }),
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const haC = (b.open + b.high + b.low + b.close) / 4;
      const haO = i > 0 ? (s.haOpen[i - 1] + s.haClose[i - 1]) / 2 : (b.open + b.close) / 2;
      const haH = Math.max(b.high, haO, haC);
      const haL = Math.min(b.low, haO, haC);
      s.haOpen[i] = haO;
      s.haHigh[i] = haH;
      s.haLow[i] = haL;
      s.haClose[i] = haC;
      const atr = s.atr.step(haH, haL, haC);
      s.haAtr[i] = atr;
      const trailing = supertrendStep(s.vars.st, (haH + haL) / 2, atr, haC, i > 0 ? s.haClose[i - 1] : NaN, cfg.mult);
      const tr = s.vars.st.trend;
      s.trend[i] = tr;
      let hHigh, hLow, hClose, hClose1, hAtr;
      if (s.pre) {
        hHigh = s.pre.high[i];
        hLow = s.pre.low[i];
        hClose = s.pre.close[i];
        hClose1 = i > 0 ? s.pre.close[i - 1] : NaN;
        hAtr = s.pre.atr[i];
      } else {
        hHigh = i > 0 ? s.haHigh[i - 1] : NaN;
        hLow = i > 0 ? s.haLow[i - 1] : NaN;
        hClose = i > 0 ? s.haClose[i - 1] : NaN;
        hClose1 = i > 1 ? s.haClose[i - 2] : NaN;
        hAtr = i > 0 ? s.haAtr[i - 1] : NaN;
      }
      const trailingH = supertrendStep(s.vars.stH, Math.abs(hHigh + hLow) / 2, hAtr, hClose, hClose1, cfg.mult);
      const th = s.vars.stH.trend;
      s.trendH[i] = th;
      const tr1 = i > 0 ? s.trend[i - 1] : 0;
      const col = tr === 1 && tr1 === 1 ? LIME : tr === -1 && tr1 === -1 ? RED : "transparent";
      s.plots[0][i] = { time: t, value: v(trailing), color: col };
      const th1 = i > 0 ? s.trendH[i - 1] : NaN;
      const colH = th === 1 && th1 === 1 ? BLUE : th === -1 && th1 === -1 ? RED : "transparent";
      s.plots[1][i] = { time: t, value: v(trailingH), color: colH };
      s.plots[2][i] = { time: t, value: th === 1 && th1 === -1 ? v(trailingH) : NaN };
      s.plots[3][i] = { time: t, value: th === -1 && th1 === 1 ? v(trailingH) : NaN };
      const trp = i > 0 ? s.trend[i - 1] : NaN;
      const flags = [tr === 1 && trp === -1, tr === -1 && trp === 1, th === 1 && th1 === -1, th === -1 && th1 === 1];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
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
  { id: "alert0", title: "Supertrend Trend Up", message: "Supertrend Trend Up" },
  { id: "alert1", title: "Supertrend  Trend Down", message: "Supertrend Trend Down" },
  { id: "alert2", title: "Supertrend HTF Trend Up", message: "Supertrend HTF Trend Upl" },
  { id: "alert3", title: "Supertrend HTF Trend Down", message: "Supertrend HTF Trend Down" }
];
var SupertrendMtfHeikinAshi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SupertrendMtfHeikinAshi,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
