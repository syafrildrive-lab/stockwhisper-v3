import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stochastic-ott.ts
import { taCore } from "oakscriptjs";
var defaultInputs = {
  kLen: 500,
  kSmooth: 200,
  ottPeriod: 2,
  ottPct: 0.5,
  showSupport: false
};
var inputConfig = [
  { id: "kLen", type: "int", title: "%K Length", defval: 500, min: 1 },
  { id: "kSmooth", type: "int", title: "%K Smoothing", defval: 200, min: 1 },
  { id: "ottPeriod", type: "int", title: "OTT Period", defval: 2, min: 1 },
  { id: "ottPct", type: "float", title: "OTT Percent", defval: 0.5, min: 0, step: 0.1 },
  { id: "showSupport", type: "bool", title: "Show Support Line?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "%K", color: "#0094FF", lineWidth: 1 },
  { id: "plot1", title: "OTT", color: "#B800D9", lineWidth: 2 },
  { id: "plot2", title: "Support Line", color: "#0585E1", lineWidth: 2 }
];
var metadata = {
  title: "Stochastic OTT",
  shortTitle: "StochOTT",
  overlay: false
};
function varFunc(srcArr, result, i, length) {
  const valpha = 2 / (length + 1);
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
  return i === 0 ? s : valpha * Math.abs(vCMO) * s + (1 - valpha * Math.abs(vCMO)) * result[i - 1];
}
var StochStep = class {
  highest;
  lowest;
  previous = NaN;
  next = NaN;
  stepped = false;
  constructor(length) {
    taCore.stoch([], [], [], length);
    this.highest = new WindowExtreme(false, length);
    this.lowest = new WindowExtreme(true, length);
  }
  step(source, high, low) {
    this.stepped = true;
    const lo = this.lowest.step(low);
    const k = 100 * (source - lo) / (this.highest.step(high) - lo);
    this.next = Number.isNaN(k) ? this.previous : k;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.previous = this.next;
    this.highest.commit();
    this.lowest.commit();
  }
};
function study(inputs) {
  const { kLen, kSmooth, ottPeriod, ottPct, showSupport } = { ...defaultInputs, ...inputs };
  const warmup = kLen + kSmooth;
  return {
    init() {
      const stoch = new StochStep(kLen);
      const s = {
        stoch,
        rawK: [],
        kArr: [],
        srcArr: [],
        mAvg: [],
        longStop: [],
        shortStop: [],
        dir: [],
        ott: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [stoch],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.rawK,
        s.kArr,
        s.srcArr,
        s.mAvg,
        s.longStop,
        s.shortStop,
        s.dir,
        s.ott,
        s.plot0,
        s.plot1,
        s.plot2,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const raw = s.stoch.step(b.close, b.high, b.low);
      s.rawK[i] = raw != null && !isNaN(raw) ? raw : 0;
      s.kArr[i] = varFunc(s.rawK, s.kArr, i, kSmooth);
      const src = s.kArr[i] + 1e3;
      s.srcArr[i] = src;
      const mAvg = varFunc(s.srcArr, s.mAvg, i, ottPeriod);
      s.mAvg[i] = mAvg;
      const fark = mAvg * ottPct * 0.01;
      const { longStop, shortStop, dir, ott } = s;
      longStop[i] = mAvg - fark;
      shortStop[i] = mAvg + fark;
      if (i > 0) {
        if (mAvg > longStop[i - 1])
          longStop[i] = Math.max(longStop[i], longStop[i - 1]);
        if (mAvg < shortStop[i - 1])
          shortStop[i] = Math.min(shortStop[i], shortStop[i - 1]);
        dir[i] = dir[i - 1];
        if (dir[i - 1] === -1 && mAvg > shortStop[i - 1])
          dir[i] = 1;
        else if (dir[i - 1] === 1 && mAvg < longStop[i - 1])
          dir[i] = -1;
      } else {
        dir[i] = 1;
      }
      const mt = dir[i] === 1 ? longStop[i] : shortStop[i];
      ott[i] = mAvg > mt ? mt * (200 + ottPct) / 200 : mt * (200 - ottPct) / 200;
      s.plot0[i] = { time, value: i < warmup ? NaN : src };
      s.plot1[i] = { time, value: i < warmup + 2 ? NaN : ott[i - 2] };
      s.plot2[i] = { time, value: i < warmup || !showSupport ? NaN : mAvg };
      if (i >= warmup + 3) {
        const srcPrev = s.srcArr[i - 1];
        const ottLag = ott[i - 2];
        const ottLagPrev = ott[i - 3];
        if (srcPrev <= ottLagPrev && src > ottLag) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#26A69A", text: "Buy" });
        }
        if (srcPrev >= ottLagPrev && src < ottLag) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#EF5350", text: "Sell" });
        }
      }
      const w = i >= 2 ? ott[i - 2] : NaN;
      const pv = i > 0 ? s.srcArr[i - 1] : NaN;
      const pw = i >= 3 ? ott[i - 3] : NaN;
      const up = src > w && pv <= pw;
      const down = src < w && pv >= pw;
      s.flags[0][i] = up || down;
      s.flags[1][i] = up;
      s.flags[2][i] = down;
      if (up || down)
        s.times[0].push(time);
      if (up)
        s.times[1].push(time);
      if (down)
        s.times[2].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          // Pine: fill(h0, h1, color=#9915FF, transp=80) between hlines at 1080 and 1020
          { plot1: "plot0", plot2: "plot1", options: { color: "rgba(153,21,255,0.2)" } }
        ],
        hlines: [
          { value: 1080, options: { color: "#606060", linestyle: "solid", title: "Upper Band" } },
          { value: 1020, options: { color: "#606060", linestyle: "solid", title: "Lower Band" } }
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
  { id: "alert0", title: "Price Cross Alert", message: "OTT - Price Crossing!" },
  { id: "alert1", title: "Price Crossover Alarm", message: "PRICE OVER OTT - BUY SIGNAL!" },
  { id: "alert2", title: "Price Crossunder Alarm", message: "PRICE UNDER OTT - SELL SIGNAL!" }
];
var StochasticOTT = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  StochasticOTT,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
