import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-breakout-high-low-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  pivotLen: 5,
  retestTolerance: 0.3,
  emaFilter: true,
  emaLength: 200,
  enableAlerts: true
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Pivot Length", defval: 5, min: 2 },
  { id: "retestTolerance", type: "float", title: "Retest Tolerance (%)", defval: 0.3, step: 0.1 },
  { id: "emaFilter", type: "bool", title: "Use EMA Trend Filter", defval: true },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 200 },
  { id: "enableAlerts", type: "bool", title: "Enable Alerts", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.orange, lineWidth: 2 },
  { id: "plot1", title: "Last Pivot High", color: color.red, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Last Pivot Low", color: color.lime, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "Pivot Breakout High&Low Signals [JPT]",
  shortTitle: "PBHL [JPT]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var buyBg = String(color.new(color.green, 85));
var sellBg = String(color.new(color.red, 85));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { pivotLen, emaFilter, emaLength } = cfg;
  const retestTolerance = cfg.retestTolerance / 100;
  const on = cfg.enableAlerts;
  return {
    init() {
      const s = {
        // ema = ta.ema(close, emaLength)
        ema: taStep.ema(emaLength),
        // pivotHigh = ta.pivothigh(high, pivotLen, pivotLen); pivotLow = ta.pivotlow(low, pivotLen, pivotLen)
        ph: new PivotStep(pivotLen, pivotLen, true),
        pl: new PivotStep(pivotLen, pivotLen, false),
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        bgColors: [],
        flags: Array.from({ length: 12 }, () => []),
        times: Array.from({ length: 12 }, () => []),
        steps: [],
        vars: {
          lastPivotHigh: NaN,
          lastPivotLow: NaN,
          bullLevel: NaN,
          bearLevel: NaN,
          waitingBullRetest: false,
          waitingBearRetest: false,
          pClose: NaN,
          pHigh: NaN,
          pLow: NaN,
          pEma: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.ema, s.ph, s.pl];
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const ema = s.ema.step(close);
      const pivotHigh = s.ph.step(i, b.high);
      const pivotLow = s.pl.step(i, b.low);
      if (!isNaN(pivotHigh))
        v.lastPivotHigh = pivotHigh;
      if (!isNaN(pivotLow))
        v.lastPivotLow = pivotLow;
      const lastHigh = v.lastPivotHigh;
      const lastLow = v.lastPivotLow;
      const bullBreakout = i > 0 && close > lastHigh && v.pClose <= v.pHigh;
      const bearBreakout = i > 0 && close < lastLow && v.pClose >= v.pLow;
      if (bullBreakout) {
        v.bullLevel = lastHigh;
        v.waitingBullRetest = true;
      }
      if (bearBreakout) {
        v.bearLevel = lastLow;
        v.waitingBearRetest = true;
      }
      const bullRetest = v.waitingBullRetest && le(b.low, v.bullLevel * (1 + retestTolerance)) && ge(b.low, v.bullLevel * (1 - retestTolerance)) && gt(b.close, v.bullLevel);
      const bearRetest = v.waitingBearRetest && ge(b.high, v.bearLevel * (1 - retestTolerance)) && le(b.high, v.bearLevel * (1 + retestTolerance)) && gt(v.bearLevel, b.close);
      const buySignal = bullRetest && (!emaFilter || gt(b.close, ema));
      const sellSignal = bearRetest && (!emaFilter || gt(ema, b.close));
      if (buySignal)
        v.waitingBullRetest = false;
      if (sellSignal)
        v.waitingBearRetest = false;
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          text: "BUY",
          textColor: color.blue,
          size: "large"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          text: "SELL",
          textColor: color.blue,
          size: "large"
        });
      }
      if (buySignal)
        s.bgColors.push({ time: b.time, color: buyBg });
      if (sellSignal)
        s.bgColors.push({ time: b.time, color: sellBg });
      const bullTrend = close > ema && v.pClose <= v.pEma;
      const bearTrend = close < ema && v.pClose >= v.pEma;
      v.pClose = close;
      v.pHigh = lastHigh;
      v.pLow = lastLow;
      v.pEma = ema;
      const fl = s.flags;
      fl[0][i] = buySignal;
      fl[1][i] = sellSignal;
      fl[2][i] = on && bullBreakout;
      fl[3][i] = on && bearBreakout;
      fl[4][i] = on && bullRetest;
      fl[5][i] = on && bearRetest;
      fl[6][i] = on && buySignal;
      fl[7][i] = on && sellSignal;
      fl[8][i] = on && emaFilter && bullTrend;
      fl[9][i] = on && emaFilter && bearTrend;
      fl[10][i] = on && !isNaN(pivotHigh);
      fl[11][i] = on && !isNaN(pivotLow);
      for (let k = 0; k < 12; k++)
        if (fl[k][i])
          s.times[k].push(b.time);
      s.plot0[i] = { time: b.time, value: emaFilter ? ema : NaN };
      s.plot1[i] = { time: b.time, value: lastHigh };
      s.plot2[i] = { time: b.time, value: lastLow };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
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
  { id: "alert0", title: "Buy Alert", message: "Pivot Breakout Retest BUY" },
  { id: "alert1", title: "Sell Alert", message: "Pivot Breakout Retest SELL" },
  { id: "alert2", title: "Bullish Pivot Breakout", message: "\u{1F7E2} [JPT] Bullish Pivot Breakout detected.\nPrice has broken above the previous Pivot High." },
  { id: "alert3", title: "Bearish Pivot Breakout", message: "\u{1F534} [JPT] Bearish Pivot Breakout detected.\nPrice has broken below the previous Pivot Low." },
  { id: "alert4", title: "Bullish Retest Confirmed", message: "\u{1F7E2} [JPT] Bullish Retest confirmed.\nPrice successfully retested the breakout level." },
  { id: "alert5", title: "Bearish Retest Confirmed", message: "\u{1F534} [JPT] Bearish Retest confirmed.\nPrice successfully retested the breakout level." },
  { id: "alert6", title: "BUY Signal", message: "\u{1F680} [JPT] BUY Signal\nPivot Breakout + Retest + EMA confirmation." },
  { id: "alert7", title: "SELL Signal", message: "\u{1F4C9} [JPT] SELL Signal\nPivot Breakdown + Retest + EMA confirmation." },
  { id: "alert8", title: "Bullish Trend Change", message: "\u{1F4C8} [JPT] Price crossed ABOVE the EMA.\nBullish trend bias detected." },
  { id: "alert9", title: "Bearish Trend Change", message: "\u{1F4C9} [JPT] Price crossed BELOW the EMA.\nBearish trend bias detected." },
  { id: "alert10", title: "New Pivot High", message: "\u{1F53A} [JPT] New Pivot High confirmed." },
  { id: "alert11", title: "New Pivot Low", message: "\u{1F53B} [JPT] New Pivot Low confirmed." }
];
var PivotBreakoutHighLowSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PivotBreakoutHighLowSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
