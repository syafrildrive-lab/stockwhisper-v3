import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/accurate-swing-trading.ts
import { color } from "oakscriptjs";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLACK = "#363A45";
var GREEN_90 = String(color.new(GREEN, 90));
var RED_90 = String(color.new(RED, 90));
var defaultInputs = {
  swingLength: 3,
  showBarColor: true,
  showBgColor: false
};
var inputConfig = [
  { id: "swingLength", type: "int", title: "Swing Length", defval: 3, min: 1 },
  { id: "showBarColor", type: "bool", title: "Color Bars", defval: true },
  { id: "showBgColor", type: "bool", title: "Background Color", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "TSL", color: "#4CAF50", lineWidth: 3 }
];
var metadata = {
  title: "Accurate Swing Trading",
  shortTitle: "AST",
  overlay: true
};
function study(inputs) {
  const { swingLength, showBarColor, showBgColor } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        highest: new WindowExtreme(false, swingLength),
        lowest: new WindowExtreme(true, swingLength),
        hh: [],
        ll: [],
        tsl: [],
        plot0: [],
        markers: [],
        barColors: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { avn: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.highest, s.lowest];
      s.lists = [s.markers, s.barColors, s.bgColors, ...s.times];
      s.series = [s.hh, s.ll, s.tsl, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const hh = s.highest.step(b.high);
      const ll = s.lowest.step(b.low);
      s.hh[i] = hh;
      s.ll[i] = ll;
      const c = b.close;
      const res1 = i > 0 ? s.hh[i - 1] : NaN;
      const sup1 = i > 0 ? s.ll[i - 1] : NaN;
      const avd = gt(c, res1) ? 1 : lt(c, sup1) ? -1 : 0;
      if (avd !== 0)
        v.avn = avd;
      const tsl = v.avn === 1 ? ll : hh;
      s.tsl[i] = tsl;
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const pt = i > 0 ? s.tsl[i - 1] : NaN;
      const buy = c > tsl && pc <= pt;
      const sell = c < tsl && pc >= pt;
      const t = b.time;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(t);
      if (sell)
        s.times[1].push(t);
      const colr = Number.isNaN(tsl) ? null : !lt(c, tsl) ? GREEN : RED;
      if (buy)
        s.markers.push({ id: "shape0", time: t, position: "belowBar", shape: "labelUp", color: GREEN, text: "BUY", textColor: BLACK });
      if (sell)
        s.markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "labelDown", color: RED, text: "SELL", textColor: BLACK });
      if (colr !== null) {
        if (showBarColor)
          s.barColors.push({ id: "barcolor0", time: t, color: colr });
        if (showBgColor)
          s.bgColors.push({ id: "bgcolor0", time: t, color: colr === GREEN ? GREEN_90 : RED_90 });
      }
      s.plot0[i] = { time: b.time, value: tsl, color: colr ?? "transparent" };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Buy Signal", message: "Buy" },
  { id: "alert1", title: "Sell Signal", message: "Sell" }
];
var AccurateSwingTrading = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AccurateSwingTrading,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
