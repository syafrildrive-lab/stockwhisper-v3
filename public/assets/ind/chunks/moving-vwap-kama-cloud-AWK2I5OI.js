import {
  barInterval
} from "./chunk-KSXRRFTI.js";
import {
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-vwap-kama-cloud.ts
import { taStep, color, timeframe } from "oakscriptjs";
import { executeScript, ta as scriptTa, hlc3 as scriptHlc3 } from "oakscriptjs/script";
var defaultInputs = {
  mvwapLength: 30,
  mvwapSmooth: 10,
  kamaLength: 10,
  kamaFastest: 10,
  kamaSlowest: 30,
  showLines: false,
  cloudTransparency: 70,
  mvwapColor: "#14b8a6",
  kamaColor: "#06b6d4",
  bullishCloudColor: "#14b8a6",
  bearishCloudColor: "#a855f7"
};
var inputConfig = [
  { id: "mvwapLength", type: "int", title: "Moving VWAP Period", defval: 30, min: 1 },
  { id: "mvwapSmooth", type: "int", title: "MVWAP Smoothing", defval: 10, min: 1 },
  { id: "kamaLength", type: "int", title: "KAMA Length", defval: 10, min: 1 },
  { id: "kamaFastest", type: "int", title: "KAMA Fastest", defval: 10, min: 1 },
  { id: "kamaSlowest", type: "int", title: "KAMA Slowest", defval: 30, min: 1 },
  { id: "showLines", type: "bool", title: "Display Lines", defval: false },
  { id: "cloudTransparency", type: "int", title: "Cloud Transparency", defval: 70, min: 0, max: 100 },
  { id: "mvwapColor", type: "color", title: "Moving VWAP Color", defval: "#14b8a6" },
  { id: "kamaColor", type: "color", title: "KAMA Color", defval: "#06b6d4" },
  { id: "bullishCloudColor", type: "color", title: "Bullish Cloud Color", defval: "#14b8a6" },
  { id: "bearishCloudColor", type: "color", title: "Bearish Cloud Color", defval: "#a855f7" }
];
var plotConfig = [
  { id: "plot0", title: "Moving VWAP", color: "#2962ff", lineWidth: 1 },
  { id: "plot1", title: "KAMA", color: "#2962ff", lineWidth: 3 }
];
var metadata = {
  title: "Moving VWAP-KAMA Cloud",
  shortTitle: "Moving VWAP-KAMA Cloud",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var DAY_SECONDS = 86400;
function intradayVwap(bars, chart) {
  let vwap = [];
  const context = { ...chart, timeframe: chart.timeframe ?? timeframe.from_seconds(barInterval(bars)) };
  executeScript(() => {
    vwap = scriptTa.vwap(scriptHlc3).toArray().map((v) => v ?? NaN);
  }, bars, {}, context);
  return vwap;
}
var hasSessionContext = (chart) => chart?.timezone !== void 0 && chart.session !== void 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fastestSc = 2 / (cfg.kamaFastest + 1);
  const slowestSc = 2 / (cfg.kamaSlowest + 1);
  const isIntraday = (bars) => {
    const interval = barInterval(bars);
    return interval > 0 && interval < DAY_SECONDS;
  };
  return {
    // the chart timeframe from the bar gaps (intraday or not)
    key: (bars) => String(isIntraday(bars)),
    // the trading days of the intraday ta.vwap come from the exchange calendar of the whole bar set
    fullRunReason: (chart) => hasSessionContext(chart) ? "exchange calendar trading days" : null,
    init(bars, chart) {
      const intraday = isIntraday(bars);
      if (intraday && !hasSessionContext(chart)) {
        throw new Error(
          "Moving VWAP-KAMA Cloud supports daily and higher timeframes only: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session."
        );
      }
      const mvwap = taStep.ema(cfg.mvwapLength);
      const smooth = taStep.ema(cfg.mvwapSmooth);
      const vol = new WindowSum(cfg.kamaLength);
      const s = {
        vwap: intraday ? intradayVwap(bars, chart) : null,
        mvwap,
        smooth,
        vol,
        sm: [],
        kama: [],
        plot0: [],
        plot1: [],
        cloud: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [mvwap, smooth, vol],
        vars: { kama: NaN },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.sm, s.kama, s.plot0, s.plot1, s.cloud, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const at = (a, k) => k >= 0 ? a[k] : NaN;
      let vwap;
      if (s.vwap) {
        vwap = s.vwap[i];
      } else {
        const v2 = b.volume ?? NaN;
        const hlc3 = (b.high + b.low + b.close) / 3;
        vwap = hlc3 * v2 / v2;
      }
      const sm = s.smooth.step(s.mvwap.step(vwap));
      s.sm[i] = sm;
      const vol = s.vol.step(Math.abs(sm - at(s.sm, i - 1)));
      const change = Math.abs(sm - at(s.sm, i - cfg.kamaLength));
      const er = !isNaN(vol) && Math.abs(vol) > EPS ? change / vol : 0;
      const sc = Math.pow(er * (fastestSc - slowestSc) + slowestSc, 2);
      const v = s.vars;
      const base = isNaN(v.kama) ? sm : v.kama;
      v.kama = base + sc * (sm - base);
      const kama = v.kama;
      s.kama[i] = kama;
      const t = b.time;
      const mCol = cfg.showLines ? ge(sm, at(s.sm, i - 1)) ? color.olive : color.maroon : "transparent";
      const kCol = cfg.showLines ? ge(kama, at(s.kama, i - 1)) ? color.green : color.red : "transparent";
      s.plot0[i] = { time: t, value: Number.isFinite(sm) ? sm : NaN, color: mCol };
      s.plot1[i] = { time: t, value: Number.isFinite(kama) ? kama : NaN, color: kCol };
      const c = ge(sm, kama) ? cfg.bullishCloudColor : cfg.bearishCloudColor;
      s.cloud[i] = String(color.new(c, cfg.cloudTransparency));
      const close = b.close;
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const psm = at(s.sm, i - 1);
      const pk = at(s.kama, i - 1);
      const flag = (k, f) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(t);
      };
      flag(0, close > sm && pc <= psm);
      flag(1, close < sm && pc >= psm);
      flag(2, sm > kama && psm <= pk);
      flag(3, sm < kama && psm >= pk);
      flag(4, close > kama && pc <= pk);
      flag(5, close < kama && pc >= pk);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "VWAP-KAMA Cloud" }, colors: s.cloud.slice() }],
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
  { id: "alert0", title: "Price Above MVWAP", message: "Price crossed above Moving VWAP" },
  { id: "alert1", title: "Price Below MVWAP", message: "Price crossed below Moving VWAP" },
  { id: "alert2", title: "MVWAP Above KAMA", message: "Moving VWAP crossed above KAMA" },
  { id: "alert3", title: "MVWAP Below KAMA", message: "Moving VWAP crossed below KAMA" },
  { id: "alert4", title: "Price Above KAMA", message: "Price crossed above KAMA" },
  { id: "alert5", title: "Price Below KAMA", message: "Price crossed below KAMA" }
];
var MovingVwapKamaCloud = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MovingVwapKamaCloud,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
