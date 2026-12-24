import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/intraday-buy-sell.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  rsiHL: 80,
  rsiLL: 20,
  smaLength: 70
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiHL", type: "int", title: "RSI Higher Level", defval: 80, min: 1 },
  { id: "rsiLL", type: "int", title: "RSI Lower Level", defval: 20, min: 1 },
  { id: "smaLength", type: "int", title: "SMA Length", defval: 70, min: 1 }
];
var plotConfig = [
  { id: "sma", title: "SMA", color: "#2962ff", lineWidth: 1 }
];
var metadata = {
  title: "Intraday BUY_SELL",
  shortTitle: "IBS",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { rsiLength, rsiHL, rsiLL, smaLength } = { ...defaultInputs, ...inputs };
  const YELLOW = "rgba(255,235,59,0.7)";
  const LIME = "rgba(0,230,118,0.7)";
  const RED = "rgba(255,82,82,0.7)";
  return {
    init() {
      const rsi = taStep.rsi(rsiLength);
      const sma = new WindowSma(smaLength);
      const s = {
        rsi,
        sma,
        rsArr: [],
        smaArr: [],
        smaPlot: [],
        markers: [],
        barColors: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [rsi, sma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.rsArr, s.smaArr, s.smaPlot, ...s.flags];
      s.lists = [s.markers, s.barColors, ...s.times];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const rs = s.rsi.step(b.close) ?? NaN;
      const sma = s.sma.step(b.close) ?? NaN;
      s.rsArr[i] = rs;
      s.smaArr[i] = sma;
      if (isNaN(sma)) {
        s.smaPlot[i] = { time: t, value: NaN };
      } else {
        const rsOut = !isNaN(rs) && !lt(rs, rsiHL) || !isNaN(rs) && !gt(rs, rsiLL);
        const color = rsOut ? YELLOW : gt(b.low, sma) ? LIME : lt(b.high, sma) ? RED : YELLOW;
        s.smaPlot[i] = { time: t, value: sma, color };
      }
      const p = i > 0 ? bars[i - 1] : void 0;
      const pp = i > 1 ? bars[i - 2] : void 0;
      const close1 = p ? p.close : NaN;
      const low1 = p ? p.low : NaN;
      const prevClose1 = pp ? pp.close : NaN;
      const prevLow1 = pp ? pp.low : NaN;
      const prevSma = i > 0 ? s.smaArr[i - 1] : NaN;
      const prevRs = i > 0 ? s.rsArr[i - 1] : NaN;
      const closeUp = close1 > sma && prevClose1 <= prevSma;
      const lowDown = low1 < sma && prevLow1 >= prevSma;
      const rsDown = rs < rsiHL && prevRs >= (i > 0 ? rsiHL : NaN);
      const rsUp = rs > rsiLL && prevRs <= (i > 0 ? rsiLL : NaN);
      const buy = !!p && closeUp && gt(p.close, p.open) && gt(b.high, p.high) && gt(b.close, b.open);
      const sell = !!p && lowDown && lt(p.close, p.open) && lt(b.low, p.low) && lt(b.close, b.open);
      const hlrev = rsDown;
      const llrev = rsUp && lt(b.open, b.close);
      if (sell)
        s.markers.push({ id: "shape0", time: t, position: "aboveBar", shape: "labelDown", color: "rgba(255,82,82,0.7)", text: "S", textColor: "rgba(0,0,0,0.7)" });
      if (buy)
        s.markers.push({ id: "shape1", time: t, position: "belowBar", shape: "labelUp", color: "rgba(0,188,212,0.7)", text: "B", textColor: "rgba(0,0,0,0.7)" });
      if (hlrev)
        s.markers.push({ id: "shape2", time: t, position: "aboveBar", shape: "labelDown", color: "rgba(255,235,59,0.8)", text: "!", textColor: "rgba(0,0,0,0.8)" });
      if (llrev)
        s.markers.push({ id: "shape3", time: t, position: "belowBar", shape: "labelUp", color: "rgba(255,235,59,0.8)", text: "!", textColor: "rgba(0,0,0,0.8)" });
      if (buy)
        s.barColors.push({ id: "barcolor0", time: t, color: "#4CAF50" });
      else if (sell)
        s.barColors.push({ id: "barcolor0", time: t, color: "rgba(136,14,79,0.7)" });
      else if (hlrev || llrev)
        s.barColors.push({ id: "barcolor0", time: t, color: "#FFEB3B" });
      const f = s.flags;
      f[0][i] = hlrev || llrev;
      f[1][i] = sell || buy;
      f[2][i] = buy;
      f[3][i] = sell;
      f[4][i] = hlrev;
      f[5][i] = llrev;
      for (let k = 0; k < 6; k++)
        if (f[k][i])
          s.times[k].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "sma": s.smaPlot.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Both Reversal Signal", message: "Reversal Alert" },
  { id: "alert1", title: "Buy & Sell Signal Both", message: "Buy/Sell Alert" },
  { id: "alert2", title: "Only Buy Signal", message: "Buy Alert" },
  { id: "alert3", title: "Only Sell Signal", message: "Sell Alert" },
  { id: "alert4", title: "Reversal from Top", message: "Down Reversal Alert" },
  { id: "alert5", title: "Reversal from Down", message: "Up Reversal Alert" }
];
var IntradayBuySell = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  IntradayBuySell,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
