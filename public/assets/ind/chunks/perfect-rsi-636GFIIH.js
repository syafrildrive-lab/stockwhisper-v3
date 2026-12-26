import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/perfect-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  len: 5,
  src: "close",
  rsiLength: 5,
  len1: 5,
  rsiLength2: 5,
  long: 10,
  short: 5,
  len4: 5,
  src2: "close",
  shortlen: 5,
  longlen: 10,
  src3: "close",
  exp: false,
  lengthRsi: 5,
  len3_1: 5,
  src_1: "hlcc4",
  rsiLength_2: 5,
  len_3: 5,
  rsiLength2_2: 5,
  long_3: 10,
  short_3: 5,
  len4_4: 5,
  src4_4: "hlcc4",
  shortlen_5: 5,
  longlen_5: 10,
  src2_5: "hlcc4",
  exp_5: false,
  lengthRsi_5: 5,
  ob: 70,
  os: 30
};
var inputConfig = [
  { id: "len", type: "int", title: "RSI Length (Regular) - 1", defval: 5, min: 1, group: "RSI" },
  { id: "src", type: "source", title: "Source (Regular) - 1", defval: "close" },
  { id: "rsiLength", type: "int", title: "RSI Length (Dynamic) - 1", defval: 5, min: 1, group: "Dynamic RSI" },
  { id: "len1", type: "int", title: "RSI Length (DMI) - 1", defval: 5, min: 1, group: "DMI RSI" },
  { id: "rsiLength2", type: "int", title: "RSI Length (Wilder) - 1", defval: 5, group: "Wilder RSI" },
  { id: "long", type: "int", title: "Long Length (TSI) - 1", defval: 10, group: "TSI RSI" },
  { id: "short", type: "int", title: "Short Length (TSI) - 1", defval: 5, group: "TSI RSI" },
  { id: "len4", type: "int", title: "RSI Length (Momentum) - 1", defval: 5, min: 1, group: "Momentum RSI" },
  { id: "src2", type: "source", title: "Source (Momentum) - 1", defval: "close", group: "Momentum RSI" },
  { id: "shortlen", type: "int", title: "Short Length (PPO) - 1", defval: 5, min: 1, group: "PPO RSI" },
  { id: "longlen", type: "int", title: "Long Length (PPO) - 1", defval: 10, min: 1, group: "PPO RSI" },
  { id: "src3", type: "source", title: "Source (PPO) - 1", defval: "close", group: "PPO RSI" },
  { id: "exp", type: "bool", title: "exponential (PPO) - 1", defval: false, group: "PPO RSI" },
  { id: "lengthRsi", type: "int", title: "RSI Length (PPO) - 1", defval: 5, min: 1, group: "PPO RSI" },
  { id: "len3_1", type: "int", title: "RSI Length (Regular - 2)", defval: 5, min: 1, group: "RSI" },
  { id: "src_1", type: "source", title: "Source (Regular) - 2", defval: "hlcc4", group: "RSI" },
  { id: "rsiLength_2", type: "int", title: "RSI Length (Dynamic) - 2", defval: 5, min: 1, group: "Dynamic RSI" },
  { id: "len_3", type: "int", title: "RSI Length (DMI) - 2", defval: 5, min: 1, group: "DMI RSI" },
  { id: "rsiLength2_2", type: "int", title: "RSI Length (Wilder) - 2", defval: 5, group: "Wilder RSI" },
  { id: "long_3", type: "int", title: "Long Length (TSI) - 2", defval: 10, group: "TSI RSI" },
  { id: "short_3", type: "int", title: "Short Length (TSI) - 2", defval: 5, group: "TSI RSI" },
  { id: "len4_4", type: "int", title: "RSI Length (Momentum) - 2", defval: 5, min: 1, group: "Momentum RSI" },
  { id: "src4_4", type: "source", title: "Source (Momentum) - 2", defval: "hlcc4", group: "Momentum RSI" },
  { id: "shortlen_5", type: "int", title: "Short Length (PPO) - 2", defval: 5, min: 1, group: "PPO RSI" },
  { id: "longlen_5", type: "int", title: "Long Length (PPO) - 2", defval: 10, min: 1, group: "PPO RSI" },
  { id: "src2_5", type: "source", title: "Source (PPO) - 2", defval: "hlcc4", group: "PPO RSI" },
  { id: "exp_5", type: "bool", title: "exponential (PPO) - 2", defval: false, group: "PPO RSI" },
  { id: "lengthRsi_5", type: "int", title: "RSI Length (PPO) - 2", defval: 5, min: 1, group: "PPO RSI" },
  { id: "ob", type: "int", title: "OB Level", defval: 70, group: "OB/OS Levels" },
  { id: "os", type: "int", title: "OS Level", defval: 30, group: "OB/OS Levels" }
];
var plotConfig = [
  { id: "plot0", title: "Improved RSI", color: "rgb(246, 249, 252)", lineWidth: 1 }
];
var metadata = {
  title: "Enhanced RSI",
  shortTitle: "Enhanced RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var CC = 0.972741476;
var CORRELATION_THRESHOLD = 0.95;
var hlcc4Of = (b) => (b.high + b.low + b.close + b.close) / 4;
var closeOf = (b) => b.close;
function dynamicRsi(p, len) {
  const rHigh = taStep.rsi(len);
  const rLow = taStep.rsi(len);
  return {
    steps: [rHigh, rLow],
    step(bars, i) {
      const b = bars[i];
      const v = p(b);
      const h = rHigh.step((b.high + v) / 2);
      const l = rLow.step((b.low + v) / 2);
      return gt((i >= 1 ? p(bars[i - 1]) : NaN) - v, 0) ? h : l;
    }
  };
}
function wilderRsi(p, len) {
  const gains = taStep.ema(len);
  const losses = taStep.ema(len);
  return {
    steps: [gains, losses],
    step(bars, i) {
      const d = p(bars[i]) - (i >= 1 ? p(bars[i - 1]) : NaN);
      const g = gains.step(max(d, 0));
      return 100 - 100 / (1 + g / losses.step(Math.abs(min(d, 0))));
    }
  };
}
function tsiRsi(p, long, short) {
  const num1 = taStep.ema(long);
  const num2 = taStep.ema(short);
  const den1 = taStep.ema(long);
  const den2 = taStep.ema(short);
  const rsi = taStep.rsi(short);
  return {
    steps: [num1, num2, den1, den2, rsi],
    step(bars, i) {
      const pc = p(bars[i]) - (i >= 1 ? p(bars[i - 1]) : NaN);
      const num = num2.step(num1.step(pc));
      const den = den2.step(den1.step(Math.abs(pc)));
      return rsi.step(100 * (num / den));
    }
  };
}
function momRsi(p, len) {
  const rsi = taStep.rsi(len);
  return {
    steps: [rsi],
    step(bars, i) {
      return rsi.step(p(bars[i]) - (i - len >= 0 ? p(bars[i - len]) : NaN));
    }
  };
}
function plainRsi(p, len) {
  const rsi = taStep.rsi(len);
  return { steps: [rsi], step: (bars, i) => rsi.step(p(bars[i])) };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lineColor = "rgb(246, 249, 252)";
  let set1 = [];
  let set2 = [];
  return {
    fullRunReason: () => [cfg.src, cfg.src2, cfg.src_1, cfg.src4_4].every(isBarSource) ? null : "source of another study",
    init() {
      set1 = [
        plainRsi(barSource(cfg.src), cfg.len),
        dynamicRsi(closeOf, cfg.rsiLength),
        wilderRsi(closeOf, cfg.rsiLength2),
        tsiRsi(closeOf, cfg.long, cfg.short),
        momRsi(barSource(cfg.src2), cfg.len4),
        plainRsi(closeOf, cfg.lengthRsi)
      ];
      set2 = [
        plainRsi(barSource(cfg.src_1), cfg.len3_1),
        dynamicRsi(hlcc4Of, cfg.rsiLength_2),
        wilderRsi(hlcc4Of, cfg.rsiLength2_2),
        tsiRsi(hlcc4Of, cfg.long_3, cfg.short_3),
        momRsi(barSource(cfg.src4_4), cfg.len4_4),
        plainRsi(hlcc4Of, cfg.lengthRsi_5)
      ];
      const s = {
        tr: taStep.tr(false),
        trur: taStep.rma(cfg.len_3),
        rmaPlus: taStep.rma(cfg.len_3),
        plusRsi: taStep.rsi(cfg.len_3),
        plot0: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { lastPlus: NaN },
        lists: [],
        series: []
      };
      s.steps = [...set1.flatMap((x) => x.steps), ...set2.flatMap((x) => x.steps), s.tr, s.trur, s.rmaPlus, s.plusRsi];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const tr = s.tr.step(b.high, b.low, b.close);
      const [rsiValue, rsiPlusDynamic, rsi2Advanced, RSITSI, rsimom, rsiPpo] = set1.map((x) => x.step(bars, i));
      const [rsiValue1, rsiPlusDynamic2, rsi2Advanced2, RSITSI3, rsimom4, rsiPpo5] = set2.map((x) => x.step(bars, i));
      const u = hlcc4Of(b) - (i >= 1 ? hlcc4Of(bars[i - 1]) : NaN);
      const plusDM = isNaN(u) ? NaN : gt(u, -u) && gt(u, 0) ? u : 0;
      const trur = s.trur.step(tr);
      const pv = 100 * s.rmaPlus.step(plusDM) / trur;
      if (!Number.isNaN(pv))
        s.vars.lastPlus = pv;
      const rsiPlus1 = s.plusRsi.step(Number.isNaN(pv) ? s.vars.lastPlus : pv);
      const RSI1 = (rsiPlusDynamic + rsi2Advanced + rsimom + rsiPpo + RSITSI + rsiValue) / 6;
      const RSI2 = (rsiValue1 + rsiPlusDynamic2 + rsimom4 + rsiPpo5 + RSITSI3 + rsi2Advanced2 + rsiPlus1) / 7;
      const RSI = (RSI1 + RSI2) / 2;
      const rsiDiff = Math.abs(RSI - RSITSI);
      const overboughtLevel = max(cfg.ob - rsiDiff * (CC - CORRELATION_THRESHOLD), 0);
      const oversoldLevel = min(cfg.os + rsiDiff * (CC - CORRELATION_THRESHOLD), 100);
      const overboughtZone = gt(RSI, overboughtLevel);
      const oversoldZone = lt(RSI, oversoldLevel);
      s.flags[0][i] = oversoldZone;
      s.flags[1][i] = overboughtZone;
      if (oversoldZone)
        s.times[0].push(b.time);
      if (overboughtZone)
        s.times[1].push(b.time);
      if (overboughtZone)
        s.bgColors.push({ time: b.time, color: "#ff000080" });
      else if (oversoldZone)
        s.bgColors.push({ time: b.time, color: "#00ff0880" });
      s.plot0[i] = { time: b.time, value: Number.isFinite(RSI) ? RSI : NaN, color: lineColor };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.ob, options: { title: "Overbought", color: "#6a00ff", linestyle: "dashed" } },
          { value: cfg.os, options: { title: "Oversold", color: "#6a00ff", linestyle: "dashed" } }
        ],
        bgColors: s.bgColors.slice(),
        // alertcondition(oversoldZone, 'RSI Oversold') / alertcondition(overboughtZone, 'RSI Overbought')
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
  { id: "alert0", title: "RSI Oversold", message: "RSI is oversold!" },
  { id: "alert1", title: "RSI Overbought", message: "RSI is overbought!" }
];
var PerfectRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PerfectRsi,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
