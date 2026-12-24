import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/normalized-qqe.ts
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
  rsiLen: 14,
  smoothFactor: 5,
  qqeFactor: 4.236,
  src: "close",
  showSignals: false
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "smoothFactor", type: "int", title: "Smooth Factor", defval: 5, min: 1 },
  { id: "qqeFactor", type: "float", title: "QQE Factor", defval: 4.236, min: 0.01, step: 1e-3 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showSignals", type: "bool", title: "Show Crossing Signals?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "FAST", color: "#800000", lineWidth: 2 },
  { id: "plot1", title: "SLOW", color: "#0007E1", lineWidth: 2 }
];
var metadata = {
  title: "Normalized QQE",
  shortTitle: "nQQE",
  overlay: false
};
function study(inputs) {
  const { rsiLen, smoothFactor, qqeFactor, src, showSignals } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const wwalpha = 1 / rsiLen;
  const warmup = rsiLen + smoothFactor;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(rsiLen);
      const ema = taStep.ema(smoothFactor);
      const s = {
        rsi,
        ema,
        QQEF: [],
        WWMA: [],
        ATRRSI: [],
        QQES: [],
        plot0: [],
        plot1: [],
        markers: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [rsi, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.QQEF, s.WWMA, s.ATRRSI, s.QQES, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const qf = s.ema.step(s.rsi.step(value(b)));
      s.QQEF[i] = qf;
      const cur = qf ?? NaN;
      const prev = i > 0 ? s.QQEF[i - 1] ?? NaN : NaN;
      const TR = Math.abs(cur - prev);
      let wwma;
      let atrrsi;
      if (i === 0) {
        wwma = TR;
        atrrsi = wwma;
      } else {
        const pw = s.WWMA[i - 1];
        const pa2 = s.ATRRSI[i - 1];
        wwma = wwalpha * TR + (1 - wwalpha) * (isNaN(pw) ? 0 : pw);
        atrrsi = wwalpha * wwma + (1 - wwalpha) * (isNaN(pa2) ? 0 : pa2);
      }
      s.WWMA[i] = wwma;
      s.ATRRSI[i] = atrrsi;
      const f = qf ?? 0;
      const dar = atrrsi * qqeFactor;
      const QUP = f + dar;
      const QDN = f - dar;
      let qs;
      if (i === 0) {
        qs = 0;
      } else {
        const prevS = s.QQES[i - 1];
        const prevF = s.QQEF[i - 1] ?? 0;
        if (QUP < prevS) {
          qs = QUP;
        } else if (f > prevS && prevF < prevS) {
          qs = QDN;
        } else if (QDN > prevS) {
          qs = QDN;
        } else if (f < prevS && prevF > prevS) {
          qs = QUP;
        } else {
          qs = prevS;
        }
      }
      s.QQES[i] = qs;
      if (qf == null || i < warmup) {
        s.plot0[i] = { time, value: NaN };
      } else {
        const val = qf - 50;
        const color = val > 10 ? "#007002" : val < -10 ? "#FF0000" : "#E8E81A";
        s.plot0[i] = { time, value: val, color };
      }
      s.plot1[i] = i < warmup ? { time, value: NaN } : { time, value: qs - 50 };
      if (showSignals && i >= warmup) {
        const curF = qf ?? 0;
        const prevF = s.QQEF[i - 1] ?? 0;
        const prevS = s.QQES[i - 1];
        if (prevF <= prevS && curF > qs) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#008000", text: "Buy" });
        } else if (prevF >= prevS && curF < qs) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#FF0000", text: "Sell" });
        }
      }
      const a = qf ?? NaN;
      const pa = i > 0 ? s.QQEF[i - 1] ?? NaN : NaN;
      const ps = i > 0 ? s.QQES[i - 1] : NaN;
      const up = a > qs && pa <= ps;
      const dn = a < qs && pa >= ps;
      setFlag(s, 0, i, time, up || dn);
      setFlag(s, 1, i, time, up);
      setFlag(s, 2, i, time, dn);
      setFlag(s, 3, i, time, a > 50 && pa <= 50);
      setFlag(s, 4, i, time, a < 50 && pa >= 50);
      setFlag(s, 5, i, time, a > 60 && pa <= 60);
      setFlag(s, 6, i, time, a < 40 && pa >= 40);
      setFlag(s, 7, i, time, a < 60 && pa >= 60 || a > 40 && pa <= 40);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [
          { value: 10, options: { color: "#787B86", linestyle: "dashed", title: "Upper" } },
          { value: -10, options: { color: "#787B86", linestyle: "dashed", title: "Lower" } }
        ],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function setFlag(s, k, i, time, f) {
  s.flags[k][i] = f;
  if (f)
    s.times[k].push(time);
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var NormalizedQQE = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  NormalizedQQE,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
