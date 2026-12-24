import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pmax-rsi-t3.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  t3Len: 5,
  t3Factor: 0.7,
  atrMult: 3
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "t3Len", type: "int", title: "T3 Length", defval: 5, min: 1 },
  { id: "t3Factor", type: "float", title: "T3 Factor", defval: 0.7, min: 0, max: 1, step: 0.1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "T3 RSI", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "PMax", color: "#FF6D00", lineWidth: 2 },
  { id: "plot2", title: "RSI", color: "#8E1599", lineWidth: 1 },
  { id: "band1", title: "OB Band", color: "transparent", lineWidth: 0 },
  { id: "band0", title: "OS Band", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "PMax on RSI with T3",
  shortTitle: "PMaxRSIT3",
  overlay: false
};
function study(inputs) {
  const { rsiLen, t3Len, t3Factor, atrMult } = { ...defaultInputs, ...inputs };
  const b = t3Factor;
  const c1 = -(b * b * b);
  const c2 = 3 * b * b + 3 * b * b * b;
  const c3 = -6 * b * b - 3 * b - 3 * b * b * b;
  const c4 = 1 + 3 * b + b * b * b + 3 * b * b;
  const alpha = 2 / (t3Len + 1);
  const warmup = rsiLen + t3Len * 6;
  return {
    init() {
      const s = {
        rsi: taStep.rsi(rsiLen),
        t3: [],
        rsiAtr: [],
        pmaxArr: [],
        dirArr: [],
        hl2: [],
        plot0: [],
        plot1: [],
        plot2: [],
        band1: [],
        band0: [],
        fillColors: [],
        bandFillColors: [],
        markers: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: { e: [NaN, NaN, NaN, NaN, NaN, NaN] },
        lists: [],
        series: []
      };
      s.steps = [s.rsi];
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.t3,
        s.rsiAtr,
        s.pmaxArr,
        s.dirArr,
        s.hl2,
        s.plot0,
        s.plot1,
        s.plot2,
        s.band1,
        s.band0,
        s.fillColors,
        s.bandFillColors,
        ...s.flags
      ];
      return s;
    },
    copyVars: (v) => ({ e: v.e.slice() }),
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const { t3, rsiAtr, pmaxArr, dirArr } = s;
      const rsiV = s.rsi.step(bar.close);
      let x = rsiV == null || isNaN(rsiV) ? 50 : rsiV;
      const e = s.vars.e;
      for (let k = 0; k < 6; k++) {
        x = i === 0 ? x : alpha * x + (1 - alpha) * e[k];
        e[k] = x;
      }
      t3[i] = c1 * e[5] + c2 * e[4] + c3 * e[3] + c4 * e[2];
      if (i === 0) {
        rsiAtr[i] = 0;
      } else {
        const trVal = Math.abs(t3[i] - t3[i - 1]);
        if (i < rsiLen) {
          rsiAtr[i] = trVal;
        } else if (i === rsiLen) {
          let sum = 0;
          for (let j = 1; j <= rsiLen; j++)
            sum += Math.abs(t3[j] - t3[j - 1]);
          rsiAtr[i] = sum / rsiLen;
        } else {
          rsiAtr[i] = (rsiAtr[i - 1] * (rsiLen - 1) + trVal) / rsiLen;
        }
      }
      const val = t3[i];
      const atr = rsiAtr[i] * atrMult;
      const up = val - atr;
      const dn = val + atr;
      if (i === 0) {
        pmaxArr[i] = up;
        dirArr[i] = 1;
      } else {
        const prevDir = dirArr[i - 1];
        const prevPmax = pmaxArr[i - 1];
        const prevVal = t3[i - 1];
        const trailUp = prevVal > prevPmax && prevDir === 1 ? Math.max(up, prevPmax) : up;
        const trailDn = prevVal < prevPmax && prevDir === -1 ? Math.min(dn, prevPmax) : dn;
        if (prevDir === 1) {
          if (val < trailUp) {
            dirArr[i] = -1;
            pmaxArr[i] = trailDn;
          } else {
            dirArr[i] = 1;
            pmaxArr[i] = trailUp;
          }
        } else {
          if (val > trailDn) {
            dirArr[i] = 1;
            pmaxArr[i] = trailUp;
          } else {
            dirArr[i] = -1;
            pmaxArr[i] = trailDn;
          }
        }
      }
      s.plot0[i] = { time, value: i < warmup ? NaN : val };
      s.plot1[i] = i < warmup ? { time, value: NaN } : { time, value: pmaxArr[i], color: dirArr[i] === 1 ? "#26A69A" : "#EF5350" };
      if (i >= warmup + 1) {
        const prevT3 = t3[i - 1];
        const prevPmax = pmaxArr[i - 1];
        if (prevT3 <= prevPmax && val > pmaxArr[i]) {
          s.markers.push({ time: bar.time, position: "belowBar", shape: "labelUp", color: "#26A69A", text: "Buy" });
        }
        if (prevT3 >= prevPmax && val < pmaxArr[i]) {
          s.markers.push({ time: bar.time, position: "aboveBar", shape: "labelDown", color: "#EF5350", text: "Sell" });
        }
      }
      const hl2 = s.hl2;
      hl2[i] = (bar.high + bar.low) / 2;
      const xo = (a) => i > warmup && a[i] > pmaxArr[i] && a[i - 1] <= pmaxArr[i - 1];
      const xu = (a) => i > warmup && a[i] < pmaxArr[i] && a[i - 1] >= pmaxArr[i - 1];
      const t3Over = xo(t3), t3Under = xu(t3);
      const srcOver = xo(hl2), srcUnder = xu(hl2);
      [t3Over || t3Under, t3Over, t3Under, srcOver || srcUnder, srcOver, srcUnder].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      });
      s.plot2[i] = { time, value: i < rsiLen || rsiV == null || isNaN(rsiV) ? NaN : rsiV };
      s.fillColors[i] = i < warmup ? "transparent" : val > pmaxArr[i] ? "rgba(38,166,154,0.20)" : "rgba(239,83,80,0.20)";
      s.band1[i] = { time, value: i < warmup ? NaN : 70 };
      s.band0[i] = { time, value: i < warmup ? NaN : 30 };
      s.bandFillColors[i] = i < warmup ? "transparent" : "rgba(153,21,255,0.10)";
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "band1": s.band1.slice(), "band0": s.band0.slice() },
        hlines: [
          { value: 70, options: { color: "#787B86", linestyle: "dashed", title: "Overbought" } },
          { value: 30, options: { color: "#787B86", linestyle: "dashed", title: "Oversold" } }
        ],
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() },
          { plot1: "band1", plot2: "band0", colors: s.bandFillColors.slice() }
        ],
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
  { id: "alert0", title: "Cross Alert", message: "PMax - Moving Avg Crossing!" },
  { id: "alert1", title: "Crossover Alarm", message: "Moving Avg BUY SIGNAL!" },
  { id: "alert2", title: "Crossunder Alarm", message: "Moving Avg SELL SIGNAL!" },
  { id: "alert3", title: "Price Cross Alert", message: "PMax - Price Crossing!" },
  { id: "alert4", title: "Price Crossover Alarm", message: "PRICE OVER PMax - BUY SIGNAL!" },
  { id: "alert5", title: "Price Crossunder Alarm", message: "PRICE UNDER PMax - SELL SIGNAL!" }
];
var PMaxRSIT3 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PMaxRSIT3,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
