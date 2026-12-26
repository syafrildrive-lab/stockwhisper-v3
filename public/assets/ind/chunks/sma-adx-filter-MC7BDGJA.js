import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/sma-adx-filter.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  maType: "SMA",
  maLength: 25,
  useAdxFilter: false,
  adxLen: 14,
  adxThreshold: 22,
  useLongFilter: true,
  longMaType: "EMA",
  longMaLength: 100
};
var inputConfig = [
  { id: "maType", type: "string", title: "Tipe MA Utama", defval: "SMA", options: ["SMA", "EMA"] },
  { id: "maLength", type: "int", title: "Panjang MA", defval: 25 },
  { id: "useAdxFilter", type: "bool", title: "Gunakan Filter ADX (Deteksi Sideways)?", defval: false },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxThreshold", type: "float", title: "Batas Minimum ADX", defval: 22 },
  { id: "useLongFilter", type: "bool", title: "Gunakan Filter Long Period?", defval: true },
  { id: "longMaType", type: "string", title: "Tipe Long Period MA", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "longMaLength", type: "int", title: "Panjang Long Period", defval: 100, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Garis MA Utama", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Long Period MA", color: color.orange, lineWidth: 2 }
];
var metadata = {
  title: "MA+ADX+LongPeriodFilter[yusufk]",
  shortTitle: "MA+ADX+LongPeriodFilter[yusufk]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var nz = (x) => Number.isFinite(x) ? x : 0;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const closeArr = bars.map((b) => b.close);
  const closeS = S(closeArr);
  const dx = new Array(n);
  let sTr = 0;
  let sPlus = 0;
  let sMinus = 0;
  for (let i = 0; i < n; i++) {
    const { high, low } = bars[i];
    const pc = i > 0 ? bars[i - 1].close : NaN;
    const ph = i > 0 ? bars[i - 1].high : NaN;
    const pl = i > 0 ? bars[i - 1].low : NaN;
    const trueRange = Math.max(Math.max(high - low, Math.abs(high - nz(pc))), Math.abs(low - nz(pc)));
    const dmPlus = gt(high - nz(ph), nz(pl) - low) ? Math.max(high - nz(ph), 0) : 0;
    const dmMinus = gt(nz(pl) - low, high - nz(ph)) ? Math.max(nz(pl) - low, 0) : 0;
    sTr = nz(sTr) - nz(sTr) / cfg.adxLen + trueRange;
    sPlus = nz(sPlus) - nz(sPlus) / cfg.adxLen + dmPlus;
    sMinus = nz(sMinus) - nz(sMinus) / cfg.adxLen + dmMinus;
    const diPlus = sPlus / sTr * 100;
    const diMinus = sMinus / sTr * 100;
    dx[i] = Math.abs(diPlus - diMinus) / (diPlus + diMinus) * 100;
  }
  const adx = A(ta.sma(S(dx), cfg.adxLen));
  const ma = (type, len) => A(type === "SMA" ? ta.sma(closeS, len) : ta.ema(closeS, len));
  const maValue = ma(cfg.maType, cfg.maLength);
  const longMaValue = ma(cfg.longMaType, cfg.longMaLength);
  const markers = [];
  const buyLogic = A(ta.crossover(closeS, S(maValue)));
  const sellLogic = A(ta.crossunder(closeS, S(maValue)));
  const buyFlags = [];
  const sellFlags = [];
  for (let i = 0; i < n; i++) {
    const close = closeArr[i];
    const adxFilter = cfg.useAdxFilter ? ge(adx[i], cfg.adxThreshold) : true;
    const longBuyFilter = cfg.useLongFilter ? gt(close, longMaValue[i]) : true;
    const longSellFilter = cfg.useLongFilter ? gt(longMaValue[i], close) : true;
    const buyCondition = Boolean(buyLogic[i]) && adxFilter && longBuyFilter;
    const sellCondition = Boolean(sellLogic[i]) && adxFilter && longSellFilter;
    buyFlags.push(buyCondition && barIsConfirmed(i));
    sellFlags.push(sellCondition && barIsConfirmed(i));
    if (buyCondition) {
      markers.push({
        time: bars[i].time,
        position: "belowBar",
        shape: "labelUp",
        color: color.green,
        text: "B",
        textColor: color.white,
        size: "small"
      });
    }
    if (sellCondition) {
      markers.push({
        time: bars[i].time,
        position: "aboveBar",
        shape: "labelDown",
        color: color.red,
        text: "S",
        textColor: color.white,
        size: "small"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      // maColor = close > maValue ? color.green : color.red
      plot0: bars.map((b, i) => ({
        time: b.time,
        value: maValue[i],
        color: gt(b.close, maValue[i]) ? color.green : color.red
      })),
      plot1: bars.map((b, i) => ({ time: b.time, value: cfg.useLongFilter ? longMaValue[i] : NaN, color: color.orange }))
    },
    markers,
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Buy Signal" },
  { id: "alert1", title: "Sell Signal", message: "Sell Signal" }
];
var SmaAdxFilter = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmaAdxFilter,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
