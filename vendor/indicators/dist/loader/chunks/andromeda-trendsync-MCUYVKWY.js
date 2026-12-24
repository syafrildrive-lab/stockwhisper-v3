import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/andromeda-trendsync.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  emaLength1: 9,
  emaLength2: 20,
  maType1: "EMA",
  maType2: "EMA",
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  rsiSource: "hlc3",
  rsiLength: 6,
  rsiOverbought: 80,
  rsiOversold: 20,
  rsiOverColor: color.orange,
  rsiUnderColor: color.orange
};
var inputConfig = [
  { id: "emaLength1", type: "int", title: "Per\xEDodo da M\xE9dia M\xF3vel 1", defval: 9 },
  { id: "emaLength2", type: "int", title: "Per\xEDodo da M\xE9dia M\xF3vel 2", defval: 20 },
  { id: "maType1", type: "string", title: "Tipo da M\xE9dia M\xF3vel 1", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "maType2", type: "string", title: "Tipo da M\xE9dia M\xF3vel 2", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "fastLength", type: "int", title: "MACD M\xE9dia Curta", defval: 12 },
  { id: "slowLength", type: "int", title: "MACD M\xE9dia Longa", defval: 26 },
  { id: "signalLength", type: "int", title: "MACD Linha de Sinal", defval: 9 },
  { id: "rsiSource", type: "source", title: "Fonte do RSI", defval: "hlc3" },
  { id: "rsiLength", type: "int", title: "Per\xEDodo RSI", defval: 6, min: 1 },
  { id: "rsiOverbought", type: "int", title: "N\xEDvel Sobrecompra RSI", defval: 80 },
  { id: "rsiOversold", type: "int", title: "N\xEDvel Sobrevenda RSI", defval: 20 },
  { id: "rsiOverColor", type: "color", title: "Cor Sobrecompra", defval: color.orange },
  { id: "rsiUnderColor", type: "color", title: "Cor Sobrevenda", defval: color.orange }
];
var plotConfig = [
  { id: "plot0", title: "M\xE9dia M\xF3vel 1", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "M\xE9dia M\xF3vel 2", color: color.gray, lineWidth: 3 }
];
var metadata = {
  title: "ANDROMEDA - TrendSync",
  shortTitle: "ANDROMEDA - TrendSync",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const rsiValue = barSource(cfg.rsiSource);
  const ma = (len, type) => {
    if (type === "EMA")
      return taStep.ema(len);
    return new WindowSma(len);
  };
  const crossSite = (cross, k, over, a, b) => {
    const pa = cross[2 * k];
    const pb = cross[2 * k + 1];
    const r = over ? a > b && pa <= pb : a < b && pa >= pb;
    if (!isNaN(a) && !isNaN(b)) {
      cross[2 * k] = a;
      cross[2 * k + 1] = b;
    }
    return r;
  };
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const s = {
        ma1: ma(cfg.emaLength1, cfg.maType1),
        ma2: ma(cfg.emaLength2, cfg.maType2),
        macd: taStep.macd(cfg.fastLength, cfg.slowLength, cfg.signalLength),
        rsi: taStep.rsi(cfg.rsiLength),
        ma2Arr: [],
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        alertCalls: [],
        steps: [],
        vars: { cross: new Array(8).fill(NaN) },
        lists: [],
        series: []
      };
      s.steps = [s.ma1, s.ma2, s.macd, s.rsi];
      s.lists = [s.markers, s.barColors, s.alertCalls];
      s.series = [s.ma2Arr, s.plot0, s.plot1];
      return s;
    },
    copyVars: (v) => ({ cross: v.cross.slice() }),
    bar(s, i, bars) {
      const b = bars[i];
      const cross = s.vars.cross;
      const ma1 = s.ma1.step(b.close);
      const ma2 = s.ma2.step(b.close);
      s.ma2Arr[i] = ma2;
      const macdHist = s.macd.step(b.close)[2];
      const rsi = s.rsi.step(rsiValue(b));
      const slope = i > 0 ? ma2 - s.ma2Arr[i - 1] : NaN;
      const trendBuy = gt(macdHist, 0) && gt(ma1, ma2) && gt(slope, 0);
      const trendSell = lt(macdHist, 0) && lt(ma1, ma2) && lt(slope, 0);
      const crossUnder = crossSite(cross, 0, false, b.low, ma1) || crossSite(cross, 1, false, b.low, ma2);
      const crossOver = crossSite(cross, 2, true, b.high, ma1) || crossSite(cross, 3, true, b.high, ma2);
      const buySignal = trendBuy && crossUnder;
      const sellSignal = trendSell && crossOver;
      if (buySignal)
        s.alertCalls.push({ time: b.time, message: "ALERTA DE COMPRA", freq: "once_per_bar" });
      if (sellSignal)
        s.alertCalls.push({ time: b.time, message: "ALERTA DE VENDA", freq: "once_per_bar" });
      const maColor = trendBuy ? color.blue : trendSell ? color.red : color.gray;
      s.plot0[i] = { time: b.time, value: ma1, color: maColor };
      s.plot1[i] = { time: b.time, value: ma2, color: maColor };
      const rsiColor = gt(rsi, cfg.rsiOverbought) ? cfg.rsiOverColor : lt(rsi, cfg.rsiOversold) ? cfg.rsiUnderColor : null;
      const barColor = rsiColor ?? (trendBuy ? color.blue : trendSell ? color.red : null);
      if (barColor !== null)
        s.barColors.push({ time: b.time, color: barColor });
      if (buySignal)
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      if (sellSignal)
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
var AndromedaTrendSync = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  AndromedaTrendSync,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
