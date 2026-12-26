import {
  PivotStep,
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-sweep-confirmation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  pivotLen: 3,
  rsiLen: 14
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Swing Length", defval: 3, min: 1 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14 }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Sweep Confirmation",
  shortTitle: "Liquidity Sweep Confirmation",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var PINE_TEXT = "#2962FF";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ph = new PivotStep(cfg.pivotLen, cfg.pivotLen, true);
      const pl = new PivotStep(cfg.pivotLen, cfg.pivotLen, false);
      const rejLow = new WindowExtreme(true, 3);
      const rejHigh = new WindowExtreme(false, 3);
      const rsi = taStep.rsi(cfg.rsiLen);
      const s = {
        ph,
        pl,
        rejLow,
        rejHigh,
        rsi,
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [ph, pl, rejLow, rejHigh, rsi],
        vars: {
          lastHigh: NaN,
          lastLow: NaN,
          sweptHigh: false,
          sweptLow: false,
          inLong: false,
          inShort: false,
          prevLongExtreme: false,
          prevShortExtreme: false,
          prevRejLow: NaN,
          prevRejHigh: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      const rejectionLow = s.rejLow.step(b.low);
      const rejectionHigh = s.rejHigh.step(b.high);
      const rsi = s.rsi.step(b.close);
      if (!isNaN(ph))
        v.lastHigh = ph;
      if (!isNaN(pl))
        v.lastLow = pl;
      if (!isNaN(v.lastHigh) && gt(b.high, v.lastHigh))
        v.sweptHigh = true;
      if (!isNaN(v.lastLow) && lt(b.low, v.lastLow))
        v.sweptLow = true;
      const sellSignal = v.sweptHigh && i > 0 && lt(b.close, v.prevRejLow);
      const buySignal = v.sweptLow && i > 0 && gt(b.close, v.prevRejHigh);
      v.prevRejLow = rejectionLow;
      v.prevRejHigh = rejectionHigh;
      if (buySignal)
        v.sweptLow = false;
      if (sellSignal)
        v.sweptHigh = false;
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: PINE_TEXT
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: PINE_TEXT
        });
      }
      if (buySignal) {
        v.inLong = true;
        v.inShort = false;
      }
      if (sellSignal) {
        v.inShort = true;
        v.inLong = false;
      }
      const rsiLongExtreme = v.inLong && ge(rsi, 70);
      const rsiShortExtreme = v.inShort && le(rsi, 30);
      const longTP = v.inLong && v.prevLongExtreme && lt(rsi, 70);
      const shortTP = v.inShort && v.prevShortExtreme && gt(rsi, 30);
      v.prevLongExtreme = rsiLongExtreme;
      v.prevShortExtreme = rsiShortExtreme;
      if (longTP)
        v.inLong = false;
      if (shortTP)
        v.inShort = false;
      const flags = [buySignal, sellSignal, longTP, shortTP];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
      if (longTP) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.blue,
          text: "TP",
          textColor: PINE_TEXT
        });
      }
      if (shortTP) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.orange,
          text: "TP",
          textColor: PINE_TEXT
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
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
  { id: "alert0", title: "BUY Alert", message: "Liquidity Sweep BUY" },
  { id: "alert1", title: "SELL Alert", message: "Liquidity Sweep SELL" },
  { id: "alert2", title: "RSI LONG TP", message: "RSI TP LONG" },
  { id: "alert3", title: "RSI SHORT TP", message: "RSI TP SHORT" }
];
var LiquiditySweepConfirmation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LiquiditySweepConfirmation,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
