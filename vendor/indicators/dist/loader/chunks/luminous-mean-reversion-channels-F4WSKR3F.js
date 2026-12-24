import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/luminous-mean-reversion-channels.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 200,
  mult: 6,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Volatility Length", defval: 200, min: 2 },
  { id: "mult", type: "float", title: "Channel Width Factor", defval: 6, min: 0, step: 0.5 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var RED = "#f23645";
var GREEN = "#089981";
var MID = String(color.new("#787b86", 50));
var plotConfig = [
  { id: "plot0", title: "Overbought Band", color: RED, lineWidth: 2 },
  { id: "plot1", title: "Mean Reversion Level", color: MID, lineWidth: 1 },
  { id: "plot2", title: "Oversold Band", color: GREEN, lineWidth: 2 }
];
var metadata = {
  title: "Luminous Mean Reversion Channels [Pineify]",
  shortTitle: "Luminous MRC [Pineify]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.length);
      const s = {
        atr,
        src: [],
        avg: [],
        upper: [],
        lower: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: { avgLine: NaN, holdAtr: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.src, s.avg, s.upper, s.lower, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = s.src;
      src[i] = value(b) ?? NaN;
      const atr = s.atr.step(b.high, b.low, b.close) ?? NaN;
      if (i === 0)
        v.avgLine = src[0];
      const prev = i > 0 ? s.avg[i - 1] : NaN;
      const atrVal = (isNaN(atr) ? 0 : atr) * cfg.mult;
      let avgLine = v.avgLine;
      avgLine = gt(src[i] - avgLine, atrVal) ? avgLine + atrVal : gt(avgLine - src[i], atrVal) ? avgLine - atrVal : avgLine;
      v.avgLine = avgLine;
      if (ne(avgLine, prev))
        v.holdAtr = atrVal / 2;
      const upper = avgLine + v.holdAtr * 2;
      const lower = avgLine - v.holdAtr * 2;
      s.avg[i] = avgLine;
      s.upper[i] = upper;
      s.lower[i] = lower;
      const time = b.time;
      s.plot0[i] = { time, value: upper, color: RED };
      s.plot1[i] = { time, value: avgLine, color: MID };
      s.plot2[i] = { time, value: lower, color: GREEN };
      let buy = false;
      let sell = false;
      if (i >= 1) {
        buy = src[i] > lower && src[i - 1] <= s.lower[i - 1];
        sell = src[i] < upper && src[i - 1] >= s.upper[i - 1];
        if (buy) {
          s.markers.push({
            time,
            position: "belowBar",
            shape: "labelUp",
            color: GREEN,
            text: "BUY",
            textColor: color.white,
            size: "small"
          });
        }
        if (sell) {
          s.markers.push({
            time,
            position: "aboveBar",
            shape: "labelDown",
            color: RED,
            text: "SELL",
            textColor: color.white,
            size: "small"
          });
        }
      }
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(time);
      if (sell)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          // fill(up_plot, mid_plot, top_color = color.new(#f23645, 85), bottom_color = color.new(#f23645, 100)):
          // the gradient goes from the upper band (top) to the mean level (bottom)
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Bearish Reversal Aura" },
            gradient: {
              topValue: s.upper.slice(),
              bottomValue: s.avg.slice(),
              topColor: new Array(n).fill(String(color.new(RED, 85))),
              bottomColor: new Array(n).fill(String(color.new(RED, 100)))
            }
          },
          // fill(dn_plot, mid_plot, top_color = color.new(#089981, 100), bottom_color = color.new(#089981, 85)):
          // the gradient goes from the mean level (top) to the lower band (bottom)
          {
            plot1: "plot2",
            plot2: "plot1",
            options: { title: "Bullish Reversal Aura" },
            gradient: {
              topValue: s.avg.slice(),
              bottomValue: s.lower.slice(),
              topColor: new Array(n).fill(String(color.new(GREEN, 100))),
              bottomColor: new Array(n).fill(String(color.new(GREEN, 85)))
            }
          }
        ],
        markers: s.markers.slice(),
        // alertcondition(buy_signal, ...) / alertcondition(sell_signal, ...)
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
  { id: "alert0", title: "Bullish Mean Reversion", message: "Price crossed back above the lower mean reversion band." },
  { id: "alert1", title: "Bearish Mean Reversion", message: "Price crossed back below the upper mean reversion band." }
];
var LuminousMeanReversionChannels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LuminousMeanReversionChannels,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
