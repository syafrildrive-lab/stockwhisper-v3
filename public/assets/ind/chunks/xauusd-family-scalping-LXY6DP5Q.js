import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/xauusd-family-scalping.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  len: 30,
  scale: 200,
  signalLen: 20,
  overbought: 58,
  oversold: -58
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 30 },
  { id: "scale", type: "float", title: "Scale (%)", defval: 200, min: 100 },
  { id: "signalLen", type: "int", title: "Signal Length", defval: 20 },
  { id: "overbought", type: "float", title: "Overbought", defval: 58 },
  { id: "oversold", type: "float", title: "Oversold", defval: -58 }
];
var plotConfig = [
  { id: "plot0", title: "VCO", color: color.lime, lineWidth: 2 },
  { id: "plot1", title: "Signal", color: color.yellow, lineWidth: 1 }
];
var metadata = {
  title: "XAUUSD Family Scalping (5min)",
  shortTitle: "XAUUSD Family Scalping (5min)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bull = String(color.new(color.lime, 90));
  const bear = String(color.new(color.red, 90));
  return {
    init() {
      const mid = new WindowSma(cfg.len);
      const rng = new WindowSma(cfg.len);
      const body = new WindowSma(cfg.len);
      const sig = new WindowSma(cfg.signalLen);
      const s = {
        mid,
        rng,
        body,
        sig,
        osc: [],
        oscPlot: [],
        sigPlot: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        bgColors: [],
        steps: [mid, rng, body, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.bgColors];
      s.series = [s.osc, s.oscPlot, s.sigPlot, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const mid = s.mid.step((b.high + b.low) / 2);
      const rng = s.rng.step(b.high - b.low);
      const body = s.body.step(Math.abs(b.close - b.open));
      const offset = rng * cfg.scale / 100 * (1 + body / Math.max(rng, 1e-10));
      const up = mid + offset;
      const dn = mid - offset;
      const band = Math.max(up - dn, 1e-10);
      const osc = 100 * (b.close - dn) / band - 50;
      s.osc[i] = osc;
      const sig = s.sig.step(osc);
      if (gt(osc, sig))
        s.bgColors.push({ time: t, color: bull });
      else if (lt(osc, sig))
        s.bgColors.push({ time: t, color: bear });
      let buy = false;
      let sell = false;
      if (i > 0) {
        buy = osc > cfg.oversold && s.osc[i - 1] <= cfg.oversold;
        sell = osc < cfg.overbought && s.osc[i - 1] >= cfg.overbought;
        if (buy) {
          s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.lime, size: "large", text: "BUY", textColor: color.white });
        }
        if (sell) {
          s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "large", text: "SELL", textColor: color.white });
        }
      }
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(t);
      if (sell)
        s.times[1].push(t);
      s.oscPlot[i] = { time: t, value: osc, color: gt(osc, sig) ? color.lime : color.red };
      s.sigPlot[i] = { time: t, value: sig, color: color.yellow };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.oscPlot.slice(),
          plot1: s.sigPlot.slice()
        },
        hlines: [
          { value: 0, options: { title: "Zero", color: String(color.new(color.gray, 60)), linestyle: "dashed" } },
          { value: cfg.overbought, options: { title: "Overbought", color: String(color.new(color.red, 60)), linestyle: "dotted" } },
          { value: cfg.oversold, options: { title: "Oversold", color: String(color.new(color.green, 60)), linestyle: "dotted" } }
        ],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Buy Signal", message: "BUY: Oscillator crossed above oversold (-58)" },
  { id: "alert1", title: "Sell Signal", message: "SELL: Oscillator crossed below overbought (58)" }
];
var XauusdFamilyScalping = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  XauusdFamilyScalping,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
