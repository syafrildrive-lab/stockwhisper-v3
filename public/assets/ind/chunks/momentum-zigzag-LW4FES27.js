import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/momentum-zigzag.ts
import { taStep, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  momentumSelect: "QQE",
  colorLines: true,
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  macdOscType: "EMA",
  macdSigType: "EMA",
  maType: "SMA",
  maLength: 20,
  rsiPeriod: 14,
  qqeFactor: 4.238,
  rsiSmoothing: 5,
  qqeThreshold: 10,
  takeProfitLevel: 200
};
var inputConfig = [
  { id: "momentumSelect", type: "string", title: "Select Momentum Indicator", defval: "QQE", options: ["MACD", "MovingAverage", "QQE"] },
  { id: "colorLines", type: "bool", title: "Color ZigZag lines to show force direction", defval: true },
  { id: "fastLength", type: "int", title: "MACD Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "MACD Slow Length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "MACD Signal Smoothing", defval: 9, min: 1 },
  { id: "macdOscType", type: "string", title: "MACD Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "macdSigType", type: "string", title: "MACD Signal MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["EMA", "SMA", "WMA", "HMA", "RMA"] },
  { id: "maLength", type: "int", title: "MA Length", defval: 20, min: 1 },
  { id: "rsiPeriod", type: "int", title: "QQE RSI Length", defval: 14, min: 1 },
  { id: "qqeFactor", type: "float", title: "QQE Factor", defval: 4.238, min: 1e-3, step: 1e-3 },
  { id: "rsiSmoothing", type: "int", title: "QQE RSI Smoothing", defval: 5, min: 1 },
  { id: "qqeThreshold", type: "int", title: "QQE Threshold", defval: 10, min: 0 },
  { id: "takeProfitLevel", type: "int", title: "TakeProfitLevel", defval: 200 }
];
var plotConfig = [
  { id: "plot0", title: "ZigZag", color: "#000000", lineWidth: 5 }
];
var metadata = {
  title: "Momentum-based ZigZag",
  shortTitle: "MomZZ",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ob = 80;
  const os = 20;
  const wildPeriod = cfg.rsiPeriod * 2 - 1;
  const smaOrEma = (type, length) => type === "SMA" ? new WindowSma(length) : taStep.ema(length);
  const maOf = () => {
    switch (cfg.maType) {
      case "EMA":
        return taStep.ema(cfg.maLength);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, cfg.maLength), commit: () => m.commit() };
      }
      case "HMA":
        return taStep.hma(cfg.maLength);
      case "RMA":
        return taStep.rma(cfg.maLength);
      default:
        return new WindowSma(cfg.maLength);
    }
  };
  const tp = str.tostring(cfg.takeProfitLevel);
  return {
    init() {
      let machines;
      if (cfg.momentumSelect === "MACD") {
        machines = [
          smaOrEma(cfg.macdOscType, cfg.fastLength),
          smaOrEma(cfg.macdOscType, cfg.slowLength),
          smaOrEma(cfg.macdSigType, cfg.signalLength)
        ];
      } else if (cfg.momentumSelect === "MovingAverage") {
        machines = [maOf()];
      } else {
        machines = [taStep.rsi(cfg.rsiPeriod), taStep.ema(cfg.rsiSmoothing), taStep.ema(wildPeriod), taStep.ema(wildPeriod)];
      }
      const rsi5 = taStep.rsi(5);
      const s = {
        machines,
        rsi5,
        a: [],
        b: [],
        rsiMa: [],
        longband: [],
        shortband: [],
        trend: [],
        qqeLong: [],
        qqeShort: [],
        lastQqeHigh: [],
        lastQqeLow: [],
        momDir: [],
        zzPeak: [],
        zzBottom: [],
        zzLine: [],
        plot0: [],
        markers: [],
        alertCalls: [],
        steps: [...machines, rsi5],
        vars: {
          long1: -1,
          long2: -1,
          short1: -1,
          short2: -1,
          lastUp: -1,
          lastDown: -1,
          lastAbove: -1,
          lastBelow: -1,
          lastColor: "#808080",
          stoplossLong: NaN,
          stoplossShort: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      s.series = [
        s.a,
        s.b,
        s.rsiMa,
        s.longband,
        s.shortband,
        s.trend,
        s.qqeLong,
        s.qqeShort,
        s.lastQqeHigh,
        s.lastQqeLow,
        s.momDir,
        s.zzPeak,
        s.zzBottom,
        s.zzLine,
        s.plot0
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const close = bar.close;
      const high = bar.high;
      const low = bar.low;
      if (i === 0) {
        v.stoplossLong = low;
        v.stoplossShort = high;
      }
      let momentumUp = false;
      let momentumDown = false;
      if (cfg.momentumSelect === "MACD") {
        const fastMa = s.machines[0].step(close);
        const slowMa = s.machines[1].step(close);
        const m = (fastMa ?? 0) - (slowMa ?? 0);
        const sig = s.machines[2].step(m);
        s.a[i] = m;
        s.b[i] = sig;
        if (i >= 1) {
          const mPrev = s.a[i - 1];
          const sg = sig ?? 0;
          const sPrev = s.b[i - 1] ?? 0;
          if (mPrev <= sPrev && m > sg)
            momentumUp = true;
          if (mPrev >= sPrev && m < sg)
            momentumDown = true;
        }
      } else if (cfg.momentumSelect === "MovingAverage") {
        s.a[i] = s.machines[0].step(close);
        if (i >= 2) {
          const cur = s.a[i] ?? 0;
          const prev = s.a[i - 1] ?? 0;
          const prev2 = s.a[i - 2] ?? 0;
          if (cur > prev && prev2 > prev)
            momentumUp = true;
          if (cur < prev && prev2 < prev)
            momentumDown = true;
        }
      } else {
        const rsi = s.machines[0].step(close);
        const rsiMaArr = s.rsiMa;
        rsiMaArr[i] = s.machines[1].step(rsi ?? 50);
        const atrRsi = i >= 1 ? Math.abs((rsiMaArr[i - 1] ?? 50) - (rsiMaArr[i] ?? 50)) : 0;
        const maAtrRsi = s.machines[2].step(atrRsi);
        const darRaw = s.machines[3].step(maAtrRsi ?? 0);
        const { longband, shortband, trend, qqeLong, qqeShort, lastQqeHigh, lastQqeLow } = s;
        if (i === 0) {
          longband[0] = 0;
          shortband[0] = 0;
          trend[0] = 1;
          qqeLong[0] = 0;
          qqeShort[0] = 0;
          lastQqeHigh[0] = 0;
          lastQqeLow[0] = 0;
        } else {
          const dar = (darRaw ?? 0) * cfg.qqeFactor;
          const rsiIndex = rsiMaArr[i] ?? 50;
          const rsiIndexPrev = rsiMaArr[i - 1] ?? 50;
          const newLongband = rsiIndex - dar;
          const newShortband = rsiIndex + dar;
          longband[i] = rsiIndexPrev > longband[i - 1] && rsiIndex > longband[i - 1] ? Math.max(longband[i - 1], newLongband) : newLongband;
          shortband[i] = rsiIndexPrev < shortband[i - 1] && rsiIndex < shortband[i - 1] ? Math.min(shortband[i - 1], newShortband) : newShortband;
          const barsSinceUp = v.long1 >= 0 ? i - v.long1 : Infinity;
          const barsSinceDown = v.short1 >= 0 ? i - v.short1 : Infinity;
          const goingUp2 = barsSinceUp < barsSinceDown;
          const goingDown2 = barsSinceUp > barsSinceDown;
          let prevGoingUp2 = false;
          let prevGoingDown2 = false;
          if (i >= 2) {
            const u = v.long1 === i - 1 ? v.long2 : v.long1;
            const d = v.short1 === i - 1 ? v.short2 : v.short1;
            const bsU2 = u >= 0 ? i - 1 - u : Infinity;
            const bsD2 = d >= 0 ? i - 1 - d : Infinity;
            prevGoingUp2 = bsU2 < bsD2;
            prevGoingDown2 = bsU2 > bsD2;
          }
          lastQqeHigh[i] = high > lastQqeHigh[i - 1] && goingUp2 || prevGoingDown2 && goingUp2 ? high : lastQqeHigh[i - 1] || high;
          lastQqeLow[i] = low < lastQqeLow[i - 1] && goingDown2 || prevGoingUp2 && goingDown2 ? low : lastQqeLow[i - 1] || low;
          const crossOverShort = rsiIndex > shortband[i - 1] && rsiIndexPrev <= shortband[i - 1];
          const crossUnderLong = rsiIndex < longband[i - 1] && rsiIndexPrev >= longband[i - 1];
          const breakHigh = high > lastQqeHigh[i - 1] && (i < 2 || bars[i - 1].high <= lastQqeHigh[i - 2]);
          const breakLow = low < lastQqeLow[i - 1] && (i < 2 || bars[i - 1].low >= lastQqeLow[i - 2]);
          if (crossOverShort || breakHigh) {
            trend[i] = 1;
          } else if (crossUnderLong || breakLow) {
            trend[i] = -1;
          } else {
            trend[i] = trend[i - 1];
          }
          qqeLong[i] = trend[i] === 1 && trend[i - 1] === -1 ? 1 : 0;
          qqeShort[i] = trend[i] === -1 && trend[i - 1] === 1 ? 1 : 0;
          if (qqeLong[i] === 1) {
            v.long2 = v.long1;
            v.long1 = i;
          }
          if (qqeShort[i] === 1) {
            v.short2 = v.short1;
            v.short1 = i;
          }
        }
        if (qqeLong[i] === 1)
          momentumUp = true;
        if (qqeShort[i] === 1)
          momentumDown = true;
      }
      const momDir = s.momDir;
      momDir[i] = momentumUp ? 1 : momentumDown ? -1 : i > 0 ? momDir[i - 1] : 0;
      const rsi5 = s.rsi5.step(close);
      let forceUpColor = "#808080";
      let wasForceUp = false;
      let wasForceDown = false;
      if (i >= 1) {
        if (momentumDown) {
          wasForceUp = i - 1 - v.lastUp >= i - 1 - v.lastAbove;
          if (wasForceUp)
            forceUpColor = "#00FF00";
        }
        if (momentumUp) {
          wasForceDown = i - 1 - v.lastDown >= i - 1 - v.lastBelow;
          if (wasForceDown)
            forceUpColor = "#FF0000";
        }
      }
      const { zzPeak, zzBottom } = s;
      const goingUp = momDir[i] === 1;
      const goingDown = momDir[i] === -1;
      const prevGoingUp = i > 0 ? momDir[i - 1] === 1 : false;
      const prevGoingDown = i > 0 ? momDir[i - 1] === -1 : false;
      if (i === 0) {
        zzPeak[i] = high;
      } else if (high > zzPeak[i - 1] && goingUp || prevGoingDown && goingUp) {
        zzPeak[i] = high;
      } else {
        zzPeak[i] = zzPeak[i - 1] || high;
      }
      if (i === 0) {
        zzBottom[i] = low;
      } else if (low < zzBottom[i - 1] && goingDown || prevGoingUp && goingDown) {
        zzBottom[i] = low;
      } else {
        zzBottom[i] = zzBottom[i - 1] || low;
      }
      let zigzag = NaN;
      if (i > 0) {
        if (goingUp && prevGoingDown) {
          zigzag = zzBottom[i - 1];
        } else if (prevGoingUp && goingDown) {
          zigzag = zzPeak[i - 1];
        }
      }
      const zzLine = s.zzLine;
      if (!isNaN(zigzag)) {
        zzLine[i] = zigzag;
      } else if (momDir[i] === 1) {
        zzLine[i] = zzPeak[i];
      } else if (momDir[i] === -1) {
        zzLine[i] = zzBottom[i];
      } else if (i > 0) {
        zzLine[i] = zzLine[i - 1];
      } else {
        zzLine[i] = NaN;
      }
      if (forceUpColor !== "#808080") {
        v.lastColor = forceUpColor;
      }
      if (momentumUp || momentumDown) {
        if (forceUpColor !== "#808080") {
          v.lastColor = forceUpColor;
        } else {
          v.lastColor = "#808080";
        }
      }
      s.plot0[i] = { time: bar.time, value: zzLine[i], color: cfg.colorLines ? v.lastColor : "#000000" };
      if (i >= 1) {
        let goLong = false, goShort = false;
        if (momentumDown) {
          goShort = !wasForceUp;
          if (!wasForceUp && !isNaN(zigzag)) {
            s.markers.push({
              time: bar.time,
              position: "aboveBar",
              shape: "labelDown",
              color: "#FF0000",
              text: "SHORT\npivot high:\n" + zigzag.toFixed(2)
            });
          }
        }
        if (momentumUp) {
          goLong = !wasForceDown;
          if (!wasForceDown && !isNaN(zigzag)) {
            s.markers.push({
              time: bar.time,
              position: "belowBar",
              shape: "labelUp",
              color: "#00FF00",
              text: "LONG\npivot low:\n" + zigzag.toFixed(2)
            });
          }
        }
        if (goLong)
          v.stoplossLong = low < zigzag ? low : zigzag;
        if (goShort)
          v.stoplossShort = high > zigzag ? high : zigzag;
        if (goLong)
          s.alertCalls.push({ time: bar.time, message: "long slprice=" + str.tostring(v.stoplossLong) + " tp=" + tp, freq: "once_per_bar_close" });
        if (goShort)
          s.alertCalls.push({ time: bar.time, message: "short slprice=" + str.tostring(v.stoplossShort) + " tp=" + tp, freq: "once_per_bar_close" });
      }
      if (momentumUp)
        v.lastUp = i;
      if (momentumDown)
        v.lastDown = i;
      if ((rsi5 ?? 0) > ob)
        v.lastAbove = i;
      if ((rsi5 ?? 0) < os)
        v.lastBelow = i;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice()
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
var MomentumZigZag = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  MomentumZigZag,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
