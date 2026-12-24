import {
  barInterval
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-trading-assistant-v2.ts
import { taStep, color, timeframe } from "oakscriptjs";
import { executeScript, ta as scriptTa, hlc3 as scriptHlc3 } from "oakscriptjs/script";
var defaultInputs = {
  lookback: 50,
  dLen: 14,
  vMult: 1.5,
  showVWAP: true
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Structure Lookback", defval: 50, min: 1 },
  { id: "dLen", type: "int", title: "Delta Smoothing", defval: 14, min: 1 },
  { id: "vMult", type: "float", title: "Volume Spike Multiplier", defval: 1.5, min: 0.1 },
  { id: "showVWAP", type: "bool", title: "Show VWAP", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "VWAP", color: color.orange, lineWidth: 2 },
  { id: "plot1", title: "Resistance", color: "#f23645", lineWidth: 1 },
  { id: "plot2", title: "Support", color: "#089981", lineWidth: 1 }
];
var metadata = {
  title: "AI Trading Assistant v2",
  shortTitle: "AI Assistant v2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var DAY_SECONDS = 86400;
function intradayVwap(bars, chart) {
  let vwap = [];
  const context = { ...chart, timeframe: chart.timeframe ?? timeframe.from_seconds(barInterval(bars)) };
  executeScript(() => {
    vwap = scriptTa.vwap(scriptHlc3).toArray().map((v) => v ?? NaN);
  }, bars, {}, context);
  return vwap;
}
var isIntraday = (bars) => {
  const interval = barInterval(bars);
  return interval > 0 && interval < DAY_SECONDS;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let fullRuns = 0;
  const P = (val) => Number.isFinite(val) ? val : NaN;
  return {
    // the timeframe from the bar gaps; on intraday bars the trading days of ta.vwap come from the whole set of bars
    // (the library's session rules): every update is a full run
    key: (bars) => isIntraday(bars) ? `intraday ${++fullRuns}` : "dwm",
    init(bars, chart) {
      const intraday = isIntraday(bars);
      if (intraday && (chart?.timezone === void 0 || chart.session === void 0)) {
        throw new Error(
          "AI Trading Assistant v2 supports daily and higher timeframes only: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session."
        );
      }
      const sDelta = taStep.ema(cfg.dLen);
      const volSma = new WindowSma(cfg.lookback);
      const res = new WindowExtreme(false, cfg.lookback);
      const sup = new WindowExtreme(true, cfg.lookback);
      const s = {
        intradayVwap: intraday ? intradayVwap(bars, chart) : null,
        sDelta,
        volSma,
        res,
        sup,
        plots: [[], [], []],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [sDelta, volSma, res, sup],
        vars: { prevRes: NaN, prevSup: NaN, prevClose: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const vol = b.volume ?? NaN;
      const vwap = s.intradayVwap ? s.intradayVwap[i] : (b.high + b.low + b.close) / 3 * vol / vol;
      const prev = i > 0 ? v.prevClose : NaN;
      const deltaVal = gt(b.close, prev) ? vol : lt(b.close, prev) ? -vol : 0;
      const sDelta = s.sDelta.step(deltaVal);
      const volSma = s.volSma.step(vol);
      const res = s.res.step(b.high);
      const sup = s.sup.step(b.low);
      const res1 = i > 0 ? v.prevRes : NaN;
      const sup1 = i > 0 ? v.prevSup : NaN;
      v.prevClose = b.close;
      v.prevRes = res;
      v.prevSup = sup;
      if (gt(vol, volSma * cfg.vMult)) {
        s.markers.push({ id: "shape0", time: t, position: "belowBar", shape: "circle", color: "#e1b311", size: "tiny" });
      }
      const isL = gt(b.close, res1) && gt(sDelta, 0) && gt(b.close, vwap);
      const isS = lt(b.close, res1) && lt(b.close, b.open) && lt(sDelta, 0) && lt(b.close, vwap);
      const isTL = lt(b.low, sup1) && gt(b.close, sup1) && gt(sDelta, 0);
      const isTS = gt(b.high, res1) && lt(b.close, res1) && lt(sDelta, 0);
      const f = [isL, isS, isTL, isTS];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = f[k];
        if (f[k])
          s.times[k].push(t);
      }
      if (isL) {
        s.markers.push({ id: "shape1", time: t, position: "belowBar", shape: "labelUp", color: "#089981", text: "LONG", textColor: color.white });
      }
      if (isS) {
        s.markers.push({ id: "shape2", time: t, position: "aboveBar", shape: "labelDown", color: "#f23645", text: "SHORT", textColor: color.white });
      }
      if (isTL) {
        s.markers.push({ id: "shape3", time: t, position: "belowBar", shape: "labelUp", color: "#5b9cf6", text: "TRAP", textColor: color.white });
      }
      if (isTS) {
        s.markers.push({ id: "shape4", time: t, position: "aboveBar", shape: "labelDown", color: color.orange, text: "TRAP", textColor: color.white });
      }
      s.plots[0][i] = { time: t, value: cfg.showVWAP ? P(vwap) : NaN, color: color.orange };
      s.plots[1][i] = { time: t, value: P(res), color: "#f23645" };
      s.plots[2][i] = { time: t, value: P(sup), color: "#089981" };
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2 },
        markers: s.markers.slice(),
        // alertcondition(isL) / (isS) / (isTL) / (isTS)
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
  { id: "alert0", title: "Long Signal", message: "Long" },
  { id: "alert1", title: "Short Signal", message: "Short" },
  { id: "alert2", title: "Trap Long Signal", message: "Trap Long" },
  { id: "alert3", title: "Trap Short Signal", message: "Trap Short" }
];
var AiTradingAssistantV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AiTradingAssistantV2,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
