import {
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-double-pullback-v1-0.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lenEma15: 15,
  lenEma25: 25,
  lenEma50: 50,
  lenEma70: 70,
  lenEma199: 199,
  trendStability: 20,
  signalCooldown: 10,
  breakoutTolerance: 5,
  showBg: true
};
var inputConfig = [
  { id: "lenEma15", type: "int", title: "Short EMA 1 (Top/\u52A8\u529B)", defval: 15 },
  { id: "lenEma25", type: "int", title: "Short EMA 2 (Bottom/\u652F\u6491)", defval: 25 },
  { id: "lenEma50", type: "int", title: "Medium EMA 1 (Top/\u9632\u5B88)", defval: 50 },
  { id: "lenEma70", type: "int", title: "Medium EMA 2 (Bottom/\u7EC8\u7ED3)", defval: 70 },
  { id: "lenEma199", type: "int", title: "Baseline (Visual Only)", defval: 199 },
  { id: "trendStability", type: "int", title: "Trend Stability Bars (\u7A33\u5B9AK\u7EBF\u6570)", defval: 20, min: 1 },
  { id: "signalCooldown", type: "int", title: "Signal Cooldown Bars (\u4FE1\u53F7\u51B7\u5374\u671F)", defval: 10, min: 1 },
  { id: "breakoutTolerance", type: "int", title: "Breakout Tolerance Bars (\u7834\u4F4D\u5BB9\u5FCD\u5EA6)", defval: 5, min: 1 },
  { id: "showBg", type: "bool", title: "Show Trend Background", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "EMA 15", color: String(color.new(color.fuchsia, 0)), lineWidth: 1 },
  { id: "plot1", title: "EMA 25", color: String(color.new("#C71585", 0)), lineWidth: 1 },
  { id: "plot2", title: "EMA 50", color: String(color.new(color.orange, 0)), lineWidth: 1 },
  { id: "plot3", title: "EMA 70 (Stop Line)", color: String(color.new(color.orange, 0)), lineWidth: 2 },
  { id: "plot4", title: "EMA 199 Baseline", color: color.purple, lineWidth: 2 }
];
var metadata = {
  title: "Trend Double Pullback [Stable 20]",
  shortTitle: "Trend Double Pullback [Stable 20]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const blue = String(color.new(color.blue, 0));
  const red = String(color.new(color.red, 0));
  const bgStableUp = String(color.new(color.green, 85));
  const bgUnstableUp = String(color.new(color.green, 95));
  const bgStableDown = String(color.new(color.red, 85));
  const bgUnstableDown = String(color.new(color.red, 95));
  const lineColors = [
    String(color.new(color.fuchsia, 0)),
    String(color.new("#C71585", 0)),
    String(color.new(color.orange, 0)),
    String(color.new(color.orange, 0)),
    color.purple
  ];
  return {
    init() {
      const emas = [cfg.lenEma15, cfg.lenEma25, cfg.lenEma50, cfg.lenEma70, cfg.lenEma199].map((l) => taStep.ema(l));
      const sumUp = new WindowSum(cfg.trendStability);
      const sumDown = new WindowSum(cfg.trendStability);
      const s = {
        emas,
        sumUp,
        sumDown,
        plots: [[], [], [], [], []],
        bgColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [...emas, sumUp, sumDown],
        vars: {
          breakLong: 0,
          breakShort: 0,
          lastLong: -999999,
          lastShort: -999999,
          stateLong: 0,
          bandLong: "NA",
          stateShort: 0,
          bandShort: "NA",
          prevStateLong: NaN,
          prevBandLong: null,
          prevStateShort: NaN,
          prevBandShort: null
        },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const ema15 = s.emas[0].step(b.close);
      const ema25 = s.emas[1].step(b.close);
      const ema50 = s.emas[2].step(b.close);
      const ema70 = s.emas[3].step(b.close);
      const ema199 = s.emas[4].step(b.close);
      const values = [ema15, ema25, ema50, ema70, ema199];
      for (let k = 0; k < 5; k++)
        s.plots[k][i] = { time: t, value: values[k], color: lineColors[k] };
      const fastTop = Math.max(ema15, ema25);
      const fastBottom = Math.min(ema15, ema25);
      const slowTop = Math.max(ema50, ema70);
      const slowBottom = Math.min(ema50, ema70);
      const rawUp = gt(fastBottom, slowTop);
      const rawDown = lt(fastTop, slowBottom);
      const sumUp = s.sumUp.step(rawUp ? 1 : 0);
      const sumDown = s.sumDown.step(rawDown ? 1 : 0);
      const range = b.high - b.low;
      const lowerShadow = gt(range, 0) ? lt(b.close, b.open) ? (b.close - b.low) / range : (b.open - b.low) / range : 0;
      const upperShadow = gt(range, 0) ? lt(b.close, b.open) ? (b.high - b.open) / range : (b.high - b.close) / range : 0;
      const isGreen = gt(b.close, b.open);
      const isRed = lt(b.close, b.open);
      const stableUp = !isNaN(sumUp) && Math.abs(sumUp - cfg.trendStability) <= EPS;
      const stableDown = !isNaN(sumDown) && Math.abs(sumDown - cfg.trendStability) <= EPS;
      if (lt(b.close, ema70))
        v.breakLong += 1;
      else
        v.breakLong = 0;
      if (gt(b.close, ema70))
        v.breakShort += 1;
      else
        v.breakShort = 0;
      const brokenLong = v.breakLong > cfg.breakoutTolerance;
      const brokenShort = v.breakShort > cfg.breakoutTolerance;
      const isUp = stableUp && !brokenLong;
      const isDown = stableDown && !brokenShort;
      const isUnstableUp = rawUp && !stableUp && !brokenLong;
      const isUnstableDown = rawDown && !stableDown && !brokenShort;
      const supportShort = le(b.low, ema15) && ge(b.close, ema25);
      const supportMedium = le(b.low, ema50) && ge(b.close, ema70);
      const validLong = isGreen || gt(lowerShadow, 0.3);
      const longTrigShort = isUp && supportShort && validLong;
      const longTrigMedium = isUp && supportMedium && validLong;
      const resistShort = ge(b.high, ema15) && le(b.close, ema25);
      const resistMedium = ge(b.high, ema50) && le(b.close, ema70);
      const validShort = isRed || gt(upperShadow, 0.3);
      const shortTrigShort = isDown && resistShort && validShort;
      const shortTrigMedium = isDown && resistMedium && validShort;
      const longCooldown = i - v.lastLong > cfg.signalCooldown;
      const shortCooldown = i - v.lastShort > cfg.signalCooldown;
      if (brokenLong) {
        v.stateLong = 0;
        v.bandLong = "NA";
      } else if (isUp) {
        if (v.stateLong === 0) {
          if (longCooldown) {
            if (longTrigShort) {
              v.stateLong = 1;
              v.bandLong = "SHORT";
              v.lastLong = i;
            } else if (longTrigMedium) {
              v.stateLong = 1;
              v.bandLong = "MEDIUM";
              v.lastLong = i;
            }
          }
        } else if (v.stateLong === 1) {
          if (v.bandLong === "SHORT" && longTrigShort || v.bandLong === "MEDIUM" && longTrigMedium) {
            v.lastLong = i;
            v.stateLong = 0;
            v.bandLong = "NA";
          }
        }
      }
      if (brokenShort) {
        v.stateShort = 0;
        v.bandShort = "NA";
      } else if (isDown) {
        if (v.stateShort === 0) {
          if (shortCooldown) {
            if (shortTrigShort) {
              v.stateShort = 1;
              v.bandShort = "SHORT";
              v.lastShort = i;
            } else if (shortTrigMedium) {
              v.stateShort = 1;
              v.bandShort = "MEDIUM";
              v.lastShort = i;
            }
          }
        } else if (v.stateShort === 1) {
          if (v.bandShort === "SHORT" && shortTrigShort || v.bandShort === "MEDIUM" && shortTrigMedium) {
            v.lastShort = i;
            v.stateShort = 0;
            v.bandShort = "NA";
          }
        }
      }
      if (cfg.showBg) {
        const bg = isUp ? bgStableUp : isUnstableUp ? bgUnstableUp : isDown ? bgStableDown : isUnstableDown ? bgUnstableDown : null;
        if (bg)
          s.bgColors.push({ time: t, color: bg });
      }
      const markers = s.markers;
      if (v.stateLong === 1 && v.prevStateLong === 0) {
        markers.push({ time: t, position: "belowBar", shape: "arrowUp", color: blue, size: "tiny", text: "\u4E00\u63A2", textColor: color.blue });
      }
      const isBuy = v.prevStateLong === 1 && (v.prevBandLong === "SHORT" && longTrigShort || v.prevBandLong === "MEDIUM" && longTrigMedium);
      if (isBuy) {
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: blue, size: "tiny", text: "\u4E70\u5165", textColor: color.blue });
      }
      if (v.stateShort === 1 && v.prevStateShort === 0) {
        markers.push({ time: t, position: "aboveBar", shape: "arrowDown", color: red, size: "tiny", text: "\u4E00\u63A2", textColor: color.red });
      }
      const isSell = v.prevStateShort === 1 && (v.prevBandShort === "SHORT" && shortTrigShort || v.prevBandShort === "MEDIUM" && shortTrigMedium);
      if (isSell) {
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: red, size: "tiny", text: "\u5356\u51FA", textColor: color.red });
      }
      s.flags[0][i] = isBuy;
      s.flags[1][i] = isSell;
      if (isBuy)
        s.times[0].push(t);
      if (isSell)
        s.times[1].push(t);
      v.prevStateLong = v.stateLong;
      v.prevBandLong = v.bandLong;
      v.prevStateShort = v.stateShort;
      v.prevBandShort = v.bandShort;
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Short Band Fill", color: String(color.new(color.fuchsia, 85)) } },
          { plot1: "plot2", plot2: "plot3", options: { title: "Medium Band Fill", color: String(color.new(color.orange, 85)) } }
        ],
        bgColors: s.bgColors.slice(),
        markers: s.markers.slice(),
        // alertcondition(is_buy_signal, "[Alert] Buy Signal") / alertcondition(is_sell_signal, "[Alert] Sell Signal")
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
  { id: "alert0", title: "[Alert] Buy Signal", message: "Stable Trend Buy: Double pullback \u{1F680}" },
  { id: "alert1", title: "[Alert] Sell Signal", message: "Stable Trend Sell: Double pullback \u{1FA78}" }
];
var TrendDoublePullbackV10 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendDoublePullbackV10,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
