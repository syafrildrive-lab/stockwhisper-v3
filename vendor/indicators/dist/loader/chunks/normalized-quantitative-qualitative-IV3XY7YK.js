import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/normalized-quantitative-qualitative.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Cross Alert", message: "QQE Crossing Signal!" },
  { id: "alert1", title: "Crossover Alarm", message: "QQE BUY SIGNAL!" },
  { id: "alert2", title: "Crossunder Alarm", message: "QQE SELL SIGNAL!" },
  { id: "alert3", title: "Cross 0 Up Alert", message: "QQE FAST Crossing 0 UP!" },
  { id: "alert4", title: "Cross 0 Down Alert", message: "QQE FAST Crossing 0 DOWN!" },
  { id: "alert5", title: "Cross 10 Up Alert", message: "QQE Above 10 UPTREND SIGNAL!" },
  { id: "alert6", title: "Cross -10 Down Alert", message: "QQE Below -10 DOWNTREND SIGNAL!" },
  { id: "alert7", title: "SIDEWAYS", message: "QQE Entering Sideways Market!" }
];
var defaultInputs = {
  src: "close",
  length: 14,
  ssf: 5,
  showSignals: false
};
var inputConfig = [
  { id: "src", type: "source", title: "src", defval: "close" },
  { id: "length", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "ssf", type: "int", title: "SF RSI SMoothing Factor", defval: 5, min: 1 },
  { id: "showSignals", type: "bool", title: "Show Crossing Signals?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "FAST", color: "#880E4F", lineWidth: 2 },
  { id: "plot1", title: "Plot", color: "#E8E81A", lineWidth: 2, style: "columns" },
  { id: "plot2", title: "SLOW", color: "#0007E1", lineWidth: 2 }
];
var metadata = {
  title: " Normalized Quantitative Qualitative Estimation",
  shortTitle: "nQQE",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isNaN(x) ? 0 : x;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const wwalpha = 1 / cfg.length;
  const v = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.length);
      const ema = taStep.ema(cfg.ssf);
      const buy = taStep.crossover();
      const sell = taStep.crossunder();
      const s = {
        rsi,
        ema,
        buy,
        sell,
        qqef: [],
        qqes: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [rsi, ema, buy, sell],
        vars: { wwma: 0, atrRsi: 0, prevQqes: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.qqef, s.qqes, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vr = s.vars;
      const f = s.ema.step(s.rsi.step(value(b)));
      s.qqef[i] = f;
      const f1 = i > 0 ? s.qqef[i - 1] : NaN;
      const tr = Math.abs(f - f1);
      vr.wwma = wwalpha * tr + (1 - wwalpha) * nz(vr.wwma);
      vr.atrRsi = wwalpha * vr.wwma + (1 - wwalpha) * nz(vr.atrRsi);
      const qup = f + vr.atrRsi * 4.236;
      const qdn = f - vr.atrRsi * 4.236;
      const p = nz(vr.prevQqes);
      let q;
      if (lt(qup, p))
        q = qup;
      else if (gt(f, p) && lt(f1, p))
        q = qdn;
      else if (gt(qdn, p))
        q = qdn;
      else if (lt(f, p) && gt(f1, p))
        q = qup;
      else
        q = p;
      s.qqes[i] = q;
      vr.prevQqes = q;
      const time = b.time;
      const fast = f - 50;
      const colorh = gt(fast, 10) ? "#007002" : lt(fast, -10) ? "#FF5252" : "#E8E81A";
      s.plot0[i] = { time, value: v(fast) };
      s.plot1[i] = { time, value: v(fast), color: colorh };
      s.plot2[i] = { time, value: v(q - 50) };
      const isBuy = s.buy.step(f, q);
      const isSell = s.sell.step(f, q);
      if (cfg.showSignals) {
        if (isBuy) {
          s.markers.push({
            time,
            position: "atPriceBottom",
            price: (q - 50) * 0.995,
            shape: "labelUp",
            color: "#4CAF50",
            text: "Buy",
            textColor: "#FFFFFF",
            size: "tiny"
          });
        }
        if (isSell) {
          s.markers.push({
            time,
            position: "atPriceTop",
            price: (q - 50) * 1.005,
            shape: "labelDown",
            color: "#FF5252",
            text: "Sell",
            textColor: "#FFFFFF",
            size: "tiny"
          });
        }
      }
      const pf = f1;
      const pq = i > 0 ? s.qqes[i - 1] : NaN;
      const up = f > q && pf <= pq;
      const dn = f < q && pf >= pq;
      const over = (lvl) => f > lvl && pf <= lvl;
      const under = (lvl) => f < lvl && pf >= lvl;
      const flags = [
        up || dn,
        // cross(QQEF, QQES)
        up,
        dn,
        over(50),
        under(50),
        over(60),
        under(40),
        under(60) || over(40)
        // crossunder(QQEF, 60) or crossover(QQEF, 40)
      ];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 10, options: { title: "Level", color: "#787B86", linestyle: "dashed" } },
          { value: -10, options: { title: "Level", color: "#787B86", linestyle: "dashed" } }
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
var NormalizedQuantitativeQualitative = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  NormalizedQuantitativeQualitative,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
