import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/otto.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  period: 2,
  percent: 0.6,
  fastVidyaLen: 10,
  slowVidyaLen: 25,
  correctingConst: 1e5,
  src: "close",
  showSignals: true,
  highlighting: true,
  mav: "VAR"
};
var inputConfig = [
  { id: "period", type: "int", title: "OTT Period", defval: 2, min: 1 },
  { id: "percent", type: "float", title: "OTT Optimization Coeff", defval: 0.6, min: 0, step: 0.1 },
  { id: "fastVidyaLen", type: "int", title: "Fast VIDYA Length", defval: 10, min: 1 },
  { id: "slowVidyaLen", type: "int", title: "Slow VIDYA Length", defval: 25, min: 1 },
  { id: "correctingConst", type: "int", title: "Correcting Constant", defval: 1e5, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showSignals", type: "bool", title: "OTTO Crossing Signals?", defval: true },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off?", defval: true },
  { id: "mav", type: "string", title: "Moving Average Type", defval: "VAR", options: ["SMA", "EMA", "WMA", "DEMA", "TMA", "VAR", "WWMA", "ZLEMA", "TSF", "HULL"] }
];
var plotConfig = [
  { id: "hott", title: "HOTT", color: "#FF0000", lineWidth: 2 },
  { id: "lott", title: "LOTT", color: "#0000FF", lineWidth: 2 }
];
var metadata = {
  title: "OTT Oscillator",
  shortTitle: "OTTO",
  overlay: false
};
function varAt(srcArr, out, i, valpha) {
  const s = srcArr[i];
  let vUD = 0;
  let vDD = 0;
  for (let j = Math.max(0, i - 8); j <= i; j++) {
    const cur = srcArr[j];
    const prev = j > 0 ? srcArr[j - 1] : cur;
    if (cur > prev)
      vUD += cur - prev;
    if (cur < prev)
      vDD += prev - cur;
  }
  const vCMO = vUD + vDD === 0 ? 0 : (vUD - vDD) / (vUD + vDD);
  return i === 0 ? s : valpha * Math.abs(vCMO) * s + (1 - valpha * Math.abs(vCMO)) * out[i - 1];
}
function wwmaAt(srcArr, out, i, wwalpha) {
  return i === 0 ? srcArr[i] : wwalpha * srcArr[i] + (1 - wwalpha) * out[i - 1];
}
function study(inputs) {
  const { period, percent, fastVidyaLen, slowVidyaLen, correctingConst, src, showSignals, highlighting, mav } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = period + 9;
  const valpha1 = 2 / (slowVidyaLen / 2 + 1);
  const valpha2 = 2 / (slowVidyaLen + 1);
  const valpha3 = 2 / (slowVidyaLen * fastVidyaLen + 1);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        ma: () => NaN,
        srcArr: [],
        mov1: [],
        mov2: [],
        mov3: [],
        ns: [],
        raw: [],
        longStop: [],
        shortStop: [],
        dir: [],
        ott: [],
        hottPlot: [],
        lottPlot: [],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      const steps = [];
      const add = (m) => {
        steps.push(m);
        return m;
      };
      if (mav === "SMA") {
        const m = add(new WindowSma(period));
        s.ma = (v) => m.step(v);
      } else if (mav === "EMA") {
        const m = add(taStep.ema(period));
        s.ma = (v) => m.step(v);
      } else if (mav === "WMA") {
        const m = add(taStep.wma());
        s.ma = (v) => m.step(v, period);
      } else if (mav === "DEMA") {
        const e1 = add(taStep.ema(period));
        const e2 = add(taStep.ema(period));
        s.ma = (v) => {
          const ema1 = e1.step(v);
          return ema1 * 2 - e2.step(ema1);
        };
      } else if (mav === "TMA") {
        const a = add(new WindowSma(Math.max(1, Math.ceil(period / 2))));
        const b = add(new WindowSma(Math.floor(period / 2) + 1));
        s.ma = (v) => b.step(a.step(v));
      } else if (mav === "WWMA") {
        s.ma = (_v, i) => s.raw[i] = wwmaAt(s.ns, s.raw, i, 1 / period);
      } else if (mav === "ZLEMA") {
        const zxLag = period / 2 === Math.round(period / 2) ? Math.floor(period / 2) : Math.floor((period - 1) / 2);
        const e = add(taStep.ema(period));
        s.ma = (v, i) => {
          const lagged = i >= zxLag ? s.ns[i - zxLag] : s.ns[0];
          return e.step(v + v - lagged);
        };
      } else if (mav === "TSF") {
        const l0 = add(taStep.linreg(period, 0));
        const l1 = add(taStep.linreg(period, 1));
        s.ma = (v) => {
          const lrc = l0.step(v);
          const lrc1 = l1.step(v);
          return (lrc ?? 0) + ((lrc ?? 0) - (lrc1 ?? 0));
        };
      } else if (mav === "HULL") {
        const m = add(taStep.hma(period));
        s.ma = (v) => m.step(v);
      } else {
        const valpha = 2 / (period + 1);
        s.ma = (_v, i) => s.raw[i] = varAt(s.ns, s.raw, i, valpha);
      }
      s.steps = steps;
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.srcArr,
        s.mov1,
        s.mov2,
        s.mov3,
        s.ns,
        s.raw,
        s.longStop,
        s.shortStop,
        s.dir,
        s.ott,
        s.hottPlot,
        s.lottPlot,
        s.fillColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      s.srcArr[i] = value(bars[i]) ?? 0;
      const mov1 = s.mov1[i] = varAt(s.srcArr, s.mov1, i, valpha1);
      const mov2 = s.mov2[i] = varAt(s.srcArr, s.mov2, i, valpha2);
      const mov3 = s.mov3[i] = varAt(s.srcArr, s.mov3, i, valpha3);
      const ns = s.ns[i] = mov1 / (mov2 - mov3 + correctingConst);
      let mavg = s.ma(ns, i);
      if (mavg == null || isNaN(mavg))
        mavg = 0;
      const fark = mavg * percent * 0.01;
      let longStop = mavg - fark;
      let shortStop = mavg + fark;
      let dir;
      if (i > 0) {
        if (mavg > s.longStop[i - 1])
          longStop = Math.max(longStop, s.longStop[i - 1]);
        if (mavg < s.shortStop[i - 1])
          shortStop = Math.min(shortStop, s.shortStop[i - 1]);
        dir = s.dir[i - 1];
        if (s.dir[i - 1] === -1 && mavg > s.shortStop[i - 1])
          dir = 1;
        else if (s.dir[i - 1] === 1 && mavg < s.longStop[i - 1])
          dir = -1;
      } else {
        dir = 1;
      }
      s.longStop[i] = longStop;
      s.shortStop[i] = shortStop;
      s.dir[i] = dir;
      const mt = dir === 1 ? longStop : shortStop;
      s.ott[i] = mavg > mt ? mt * (200 + percent) / 200 : mt * (200 - percent) / 200;
      const ott = s.ott;
      s.hottPlot[i] = { time, value: i < warmup + 2 ? NaN : ott[i - 2] };
      s.lottPlot[i] = { time, value: i < warmup ? NaN : ns };
      s.fillColors[i] = i < warmup + 2 || !highlighting ? "transparent" : ns < ott[i - 2] ? "rgba(255,0,0,0.80)" : "rgba(0,128,0,0.80)";
      if (showSignals && i >= warmup + 3) {
        const curHOTT = ott[i - 2];
        const prevHOTT = ott[i - 3];
        const prevLOTT = s.ns[i - 1];
        if (prevHOTT >= prevLOTT && curHOTT < ns) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#00FF00", text: "Buy" });
        }
        if (prevHOTT <= prevLOTT && curHOTT > ns) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#FF0000", text: "Sell" });
        }
      }
      const h2 = i >= 2 ? ott[i - 2] : NaN;
      const ph2 = i >= 3 ? ott[i - 3] : NaN;
      const pns = i > 0 ? s.ns[i - 1] : NaN;
      const under = h2 < ns && ph2 >= pns;
      const over = h2 > ns && ph2 <= pns;
      s.flags[0][i] = under;
      s.flags[1][i] = over;
      if (under)
        s.times[0].push(time);
      if (over)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "hott": s.hottPlot.slice(), "lott": s.lottPlot.slice() },
        fills: [{ plot1: "hott", plot2: "lott", options: { color: "#008000" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Crossover Alarm", message: "OTTO - BUY SIGNAL!" },
  { id: "alert1", title: "Crossunder Alarm", message: "OTTO - SELL SIGNAL!" }
];
var OTTO = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  OTTO,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
