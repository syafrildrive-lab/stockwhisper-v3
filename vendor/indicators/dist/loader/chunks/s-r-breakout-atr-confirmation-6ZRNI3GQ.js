import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/s-r-breakout-atr-confirmation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 20,
  atrLength: 14,
  atrMultiplier: 1,
  useVolume: true,
  volumeLength: 20
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Support/Resistance Length", defval: 20, min: 5 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMultiplier", type: "float", title: "ATR Strength Multiplier", defval: 1, step: 0.1 },
  { id: "useVolume", type: "bool", title: "Use Volume Filter", defval: true },
  { id: "volumeLength", type: "int", title: "Volume MA Length", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "Resistance", color: color.red, lineWidth: 2 },
  { id: "plot1", title: "Support", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "S&R Breakout ATR Confirmation",
  shortTitle: "S&R Breakout ATR Confirmation",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullBg = String(color.new(color.green, 90));
  const bearBg = String(color.new(color.red, 90));
  return {
    init() {
      const hh = new WindowExtreme(false, cfg.lookback);
      const ll = new WindowExtreme(true, cfg.lookback);
      const atr = taStep.atr(cfg.atrLength);
      const volMA = new WindowSma(cfg.volumeLength);
      const s = {
        hh,
        ll,
        atr,
        volMA,
        hhs: [],
        lls: [],
        plots: [[], []],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [hh, ll, atr, volMA],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.hhs, s.lls, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const { open, close, high, low, time } = bars[i];
      s.hhs[i] = s.hh.step(high);
      s.lls[i] = s.ll.step(low);
      const resistance = i > 0 ? s.hhs[i - 1] : NaN;
      const support = i > 0 ? s.lls[i - 1] : NaN;
      const atr = s.atr.step(high, low, close);
      const vol = bars[i].volume;
      const volume = vol === void 0 || vol === null ? NaN : vol;
      const volMA = s.volMA.step(volume);
      s.plots[0][i] = { time, value: resistance, color: color.red };
      s.plots[1][i] = { time, value: support, color: color.green };
      const bullStrength = gt(close - open, atr * cfg.atrMultiplier);
      const bearStrength = gt(open - close, atr * cfg.atrMultiplier);
      const volumeConfirm = gt(volume, volMA);
      const bullBreakout = gt(close, resistance) && bullStrength && (!cfg.useVolume || volumeConfirm);
      const bearBreakout = lt(close, support) && bearStrength && (!cfg.useVolume || volumeConfirm);
      s.flags[0][i] = bullBreakout;
      s.flags[1][i] = bearBreakout;
      if (bullBreakout)
        s.times[0].push(time);
      if (bearBreakout)
        s.times[1].push(time);
      if (bullBreakout) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: "#2962FF",
          size: "auto"
        });
      }
      if (bearBreakout) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: "#2962FF",
          size: "auto"
        });
      }
      if (bullBreakout)
        s.bgColors.push({ time, color: bullBg });
      if (bearBreakout)
        s.bgColors.push({ time, color: bearBg });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(bullBreakout, 'Bullish Breakout') / alertcondition(bearBreakout, 'Bearish Breakout')
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Breakout", message: "Breakout Confirmation Pro BUY Signal" },
  { id: "alert1", title: "Bearish Breakout", message: "Breakout Confirmation Pro SELL Signal" }
];
var SRBreakoutAtrConfirmation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SRBreakoutAtrConfirmation,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
