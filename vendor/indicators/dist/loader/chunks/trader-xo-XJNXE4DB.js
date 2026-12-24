import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trader-xo.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastEMA: 12,
  slowEMA: 25,
  defEMA: 25,
  bothEMAs: true,
  smoothK: 3,
  smoothD: 3,
  rsiLength: 14,
  stochLength: 14,
  upperBand: 80,
  middleBand: 50,
  lowerBand: 20,
  crossoverBgMid: false,
  crossoverBgOBOS: false,
  crossoverBgGreater: false,
  crossoverBgLess: false,
  maType: "EMA",
  maLength: 200
};
var inputConfig = [
  { id: "fastEMA", type: "int", title: "Fast EMA", defval: 12, min: 1 },
  { id: "slowEMA", type: "int", title: "Slow EMA", defval: 25, min: 1 },
  { id: "defEMA", type: "int", title: "Consolidated EMA", defval: 25, min: 1 },
  { id: "bothEMAs", type: "bool", title: "Show Both EMAs", defval: true },
  { id: "smoothK", type: "int", title: "K", defval: 3, min: 1 },
  { id: "smoothD", type: "int", title: "D", defval: 3, min: 1 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "stochLength", type: "int", title: "Stochastic Length", defval: 14, min: 1 },
  { id: "upperBand", type: "int", title: "Upper Band", defval: 80, min: 1 },
  { id: "middleBand", type: "int", title: "Middle Band", defval: 50, min: 1 },
  { id: "lowerBand", type: "int", title: "Lower Band", defval: 20, min: 1 },
  { id: "crossoverBgMid", type: "bool", title: "Crossover Alert BG (Middle Level)", defval: false },
  { id: "crossoverBgOBOS", type: "bool", title: "Crossover Alert BG (OB/OS Level)", defval: false },
  { id: "crossoverBgGreater", type: "bool", title: "Crossover Alert >input", defval: false },
  { id: "crossoverBgLess", type: "bool", title: "Crossover Alert <input", defval: false },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "WMA", "SMA", "None"] },
  { id: "maLength", type: "int", title: "MA Length", defval: 200, min: 1 }
];
var plotConfig = [
  { id: "consolidatedEMA", title: "Consolidated EMA", color: "#26A69A", lineWidth: 3 },
  { id: "fastEMAPlot", title: "Fast EMA", color: "#26A69A", lineWidth: 1 },
  { id: "slowEMAPlot", title: "Slow EMA", color: "#26A69A", lineWidth: 1 }
];
var metadata = {
  title: "Trader XO Macro Trend Scanner",
  shortTitle: "TraderXO",
  overlay: true
};
function study(inputs) {
  const {
    fastEMA,
    slowEMA,
    defEMA,
    bothEMAs,
    smoothK,
    smoothD,
    rsiLength,
    stochLength,
    upperBand,
    middleBand,
    lowerBand,
    crossoverBgMid,
    crossoverBgOBOS,
    crossoverBgGreater,
    crossoverBgLess,
    maType,
    maLength
  } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(fastEMA, slowEMA, defEMA);
  const maStep = () => {
    if (maType === "EMA")
      return taStep.ema(maLength);
    if (maType === "WMA") {
      const m = taStep.wma();
      return { step: (v) => m.step(v, maLength), commit: () => m.commit() };
    }
    if (maType === "SMA")
      return new WindowSma(maLength);
    return null;
  };
  return {
    init() {
      const fast = taStep.ema(fastEMA);
      const slow = taStep.ema(slowEMA);
      const bias = taStep.ema(defEMA);
      const ma = maStep();
      const rsi = taStep.rsi(rsiLength);
      const rsiHigh = new WindowExtreme(false, stochLength);
      const rsiLow = new WindowExtreme(true, stochLength);
      const kSma = new WindowSma(smoothK);
      const dSma = new WindowSma(smoothD);
      const s = {
        fast,
        slow,
        bias,
        ma,
        rsi,
        rsiHigh,
        rsiLow,
        kSma,
        dSma,
        fastArr: [],
        slowArr: [],
        kArr: [],
        dArr: [],
        plots: [[], [], []],
        markers: [],
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [fast, slow, bias, ...ma ? [ma] : [], rsi, rsiHigh, rsiLow, kSma, dSma],
        vars: { countBuy: 0, countSell: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, s.bgColors, ...s.times];
      s.series = [s.fastArr, s.slowArr, s.kArr, s.dArr, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const close = bar.close;
      const t = bar.time;
      const v = s.vars;
      const fEMA = s.fast.step(close);
      const sEMA = s.slow.step(close);
      const bEMA = s.bias.step(close);
      s.fastArr[i] = fEMA;
      s.slowArr[i] = sEMA;
      const maVal = s.ma ? s.ma.step(close) : NaN;
      const r = s.rsi.step(close);
      const h = s.rsiHigh.step(r);
      const l = s.rsiLow.step(r);
      const stochRSI = r == null || isNaN(r) || h == null || isNaN(h) || l == null || isNaN(l) || h === l ? NaN : (r - l) / (h - l) * 100;
      const kVal = s.kSma.step(stochRSI);
      const dVal = s.dSma.step(kVal);
      s.kArr[i] = kVal;
      s.dArr[i] = dVal;
      let emaColor = "#FF530D";
      if (!isNaN(fEMA) && !isNaN(sEMA)) {
        if (fEMA > sEMA)
          emaColor = "#26A69A";
        else if (fEMA < sEMA)
          emaColor = "#EF5350";
      }
      s.plots[0][i] = { time: t, value: !bothEMAs && i >= warmup ? bEMA : NaN, color: emaColor };
      s.plots[1][i] = { time: t, value: bothEMAs && i >= warmup ? fEMA : NaN, color: emaColor };
      s.plots[2][i] = { time: t, value: bothEMAs && i >= warmup ? sEMA : NaN, color: emaColor };
      const buy = fEMA > sEMA;
      const sell = fEMA < sEMA;
      if (buy) {
        v.countBuy += 1;
      }
      if (buy) {
        v.countSell = 0;
      }
      if (sell) {
        v.countSell += 1;
      }
      if (sell) {
        v.countBuy = 0;
      }
      const { countBuy, countSell } = v;
      let stochCross = false;
      const fEMAPrev = i >= 1 ? s.fastArr[i - 1] : NaN;
      const sEMAPrev = i >= 1 ? s.slowArr[i - 1] : NaN;
      if (i >= 1) {
        const prevBuy = !isNaN(fEMAPrev) && !isNaN(sEMAPrev) && fEMAPrev > sEMAPrev;
        const prevSell = !isNaN(fEMAPrev) && !isNaN(sEMAPrev) && fEMAPrev < sEMAPrev;
        const buysignal = countBuy < 2 && countBuy > 0 && countSell < 1 && buy && !prevBuy;
        const sellsignal = countSell > 0 && countSell < 2 && countBuy < 1 && sell && !prevSell;
        const bull = countBuy > 1;
        const bear = countSell > 1;
        if (buysignal || bull) {
          s.barColors.push({ id: buysignal ? "barcolor0" : "barcolor2", time: t, color: "#26A69A" });
        } else if (sellsignal || bear) {
          s.barColors.push({ id: sellsignal ? "barcolor1" : "barcolor3", time: t, color: "#EF5350" });
        }
        if (buysignal) {
          s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: "#26A69A", text: "Bull" });
        }
        if (sellsignal) {
          s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: "#EF5350", text: "Bear" });
        }
        const kPrev = s.kArr[i - 1];
        const dPrev = s.dArr[i - 1];
        if (kVal != null && !isNaN(kVal) && dVal != null && !isNaN(dVal) && kPrev != null && !isNaN(kPrev) && dPrev != null && !isNaN(dPrev)) {
          const crossUp = kPrev <= dPrev && kVal > dVal;
          const crossDown = kPrev >= dPrev && kVal < dVal;
          const crossupCHECK = maType === "None" || !isNaN(maVal) && bar.open > maVal;
          const crossdownCHECK = maType === "None" || !isNaN(maVal) && bar.open < maVal;
          const crossupalert = crossupCHECK && crossUp && (kVal < middleBand || dVal < middleBand);
          const crossdownalert = crossdownCHECK && crossDown && (kVal > middleBand || dVal > middleBand);
          const crossupOSalert = crossupCHECK && crossUp && (kVal < lowerBand || dVal < lowerBand);
          const crossdownOBalert = crossdownCHECK && crossDown && (kVal > upperBand || dVal > upperBand);
          const aboveBandalert = kPrev >= upperBand && kVal < upperBand;
          const belowBandalert = kPrev <= lowerBand && kVal > lowerBand;
          stochCross = crossupalert || crossdownalert;
          if (crossoverBgMid) {
            if (crossupalert) {
              s.bgColors.push({ id: "bgcolor0", time: t, color: "rgba(76,175,80,0.30)" });
            } else if (crossdownalert) {
              s.bgColors.push({ id: "bgcolor0", time: t, color: "rgba(255,0,0,0.30)" });
            }
          }
          if (crossoverBgOBOS) {
            if (crossupOSalert) {
              s.bgColors.push({ id: "bgcolor1", time: t, color: "rgba(251,192,45,0.30)" });
            } else if (crossdownOBalert) {
              s.bgColors.push({ id: "bgcolor1", time: t, color: "rgba(0,0,0,0.30)" });
            }
          }
          if (aboveBandalert && crossoverBgGreater) {
            s.bgColors.push({ id: "bgcolor2", time: t, color: "rgba(255,0,20,0.30)" });
          } else if (crossdownalert && crossoverBgMid) {
            s.bgColors.push({ id: "bgcolor2", time: t, color: "rgba(255,0,0,0.30)" });
          }
          if (belowBandalert && crossoverBgLess) {
            s.bgColors.push({ id: "bgcolor3", time: t, color: "rgba(76,175,80,0.30)" });
          } else if (crossdownalert && crossoverBgMid) {
            s.bgColors.push({ id: "bgcolor3", time: t, color: "rgba(255,0,0,0.30)" });
          }
        }
      }
      const flags = [
        fEMA > sEMA && fEMAPrev <= sEMAPrev,
        fEMA < sEMA && fEMAPrev >= sEMAPrev,
        stochCross
      ];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "consolidatedEMA": s.plots[0].slice(),
          "fastEMAPlot": s.plots[1].slice(),
          "slowEMAPlot": s.plots[2].slice()
        },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Bullish EMA Cross", message: "Bullish EMA crossover" },
  { id: "alert1", title: "Bearish EMA Cross", message: "Bearish EMA Crossover" },
  { id: "alert2", title: "Stoch RSI Crossover", message: "STOCH RSI CROSSOVER" }
];
var TraderXO = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  TraderXO,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
