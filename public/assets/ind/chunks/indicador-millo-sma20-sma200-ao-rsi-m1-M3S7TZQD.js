import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/indicador-millo-sma20-sma200-ao-rsi-m1.ts
import { ta, Series, callsite, color } from "oakscriptjs";
var defaultInputs = {
  useLong: true,
  useShort: true,
  smaFastLen: 20,
  smaSlowLen: 200,
  rsiLen: 14,
  rsiThresh: 50,
  confirmBarsAO: 4,
  cooldownBars: 10,
  confirmClose: true
};
var inputConfig = [
  { id: "useLong", type: "bool", title: "Activar se\xF1ales de COMPRA (Long)", defval: true },
  { id: "useShort", type: "bool", title: "Activar se\xF1ales de VENTA (Short)", defval: true },
  { id: "smaFastLen", type: "int", title: "SMA r\xE1pida (20)", defval: 20, min: 1 },
  { id: "smaSlowLen", type: "int", title: "SMA lenta (200) - filtro de tendencia", defval: 200, min: 5 },
  { id: "rsiLen", type: "int", title: "RSI length", defval: 14, min: 2 },
  { id: "rsiThresh", type: "float", title: "Umbral RSI (50)", defval: 50, step: 0.1 },
  { id: "confirmBarsAO", type: "int", title: "M\xE1x. velas para confirmar con AO", defval: 4, min: 0, max: 20 },
  { id: "cooldownBars", type: "int", title: "Velas de cooldown por tipo de se\xF1al", defval: 10, min: 0, max: 500 },
  { id: "confirmClose", type: "bool", title: "Confirmar al cierre de vela (anti-repaint)", defval: true }
];
var SMA_FAST_COL = String(color.new(color.teal, 0));
var SMA_SLOW_COL = String(color.new(color.orange, 0));
var BUY_COL = String(color.new(color.green, 0));
var SELL_COL = String(color.new(color.red, 0));
var plotConfig = [
  { id: "plot0", title: "SMA 20", color: SMA_FAST_COL, lineWidth: 2 },
  { id: "plot1", title: "SMA 200", color: SMA_SLOW_COL, lineWidth: 2 }
];
var metadata = {
  title: "Crypto M1 - SMA20 SMA200 RSI50 AO confirm (cooldown)",
  shortTitle: "Crypto M1 - SMA20 SMA200 RSI50 AO confirm (cooldown)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  const hl2 = Series.fromArray(bars, bars.map((b) => (b.high + b.low) / 2));
  const sma20 = A(ta.sma(close, cfg.smaFastLen));
  const sma200 = A(ta.sma(close, cfg.smaSlowLen));
  const rsiVal = A(ta.rsi(close, cfg.rsiLen));
  const sma5 = A(ta.sma(hl2, 5));
  const sma34 = A(ta.sma(hl2, 34));
  const priceUpSite = callsite.crossover();
  const priceDownSite = callsite.crossunder();
  const aoUpSite = callsite.crossover();
  const aoDownSite = callsite.crossunder();
  const sinceUpSite = callsite.barssince();
  const sinceDownSite = callsite.barssince();
  let lastBuyBar = NaN;
  let lastSellBar = NaN;
  const plot0 = [];
  const plot1 = [];
  const markers = [];
  const buyFlags = [];
  const sellFlags = [];
  for (let i = 0; i < n; i++) {
    const c = bars[i].close;
    const aoVal = sma5[i] - sma34[i];
    const trendUp = gt(c, sma200[i]);
    const trendDn = lt(c, sma200[i]);
    const priceCrossUp = priceUpSite(c, sma20[i]);
    const priceCrossDown = priceDownSite(c, sma20[i]);
    const aoCrossUp = aoUpSite(aoVal, 0);
    const aoCrossDown = aoDownSite(aoVal, 0);
    const rsiAboveNow = gt(rsiVal[i], cfg.rsiThresh);
    const rsiBelowNow = lt(rsiVal[i], cfg.rsiThresh);
    const sUp = sinceUpSite(priceCrossUp);
    const sDown = sinceDownSite(priceCrossDown);
    const barsSincePriceUp = isNaN(sUp) ? 1e6 : sUp;
    const barsSincePriceDown = isNaN(sDown) ? 1e6 : sDown;
    const buyConfirmWindow = le(barsSincePriceUp, cfg.confirmBarsAO);
    const sellConfirmWindow = le(barsSincePriceDown, cfg.confirmBarsAO);
    const buyCooldownOK = isNaN(lastBuyBar) || ge(i - lastBuyBar, cfg.cooldownBars);
    const sellCooldownOK = isNaN(lastSellBar) || ge(i - lastSellBar, cfg.cooldownBars);
    const rawBuy = cfg.useLong && trendUp && buyConfirmWindow && aoCrossUp && rsiAboveNow && buyCooldownOK;
    const rawSell = cfg.useShort && trendDn && sellConfirmWindow && aoCrossDown && rsiBelowNow && sellCooldownOK;
    const buySignal = rawBuy && (!cfg.confirmClose || barIsConfirmed(i));
    const sellSignal = rawSell && (!cfg.confirmClose || barIsConfirmed(i));
    if (buySignal)
      lastBuyBar = i;
    if (sellSignal)
      lastSellBar = i;
    buyFlags.push(buySignal);
    sellFlags.push(sellSignal);
    const time = bars[i].time;
    plot0.push({ time, value: sma20[i], color: SMA_FAST_COL });
    plot1.push({ time, value: sma200[i], color: SMA_SLOW_COL });
    if (buySignal) {
      markers.push({ time, position: "belowBar", shape: "labelUp", color: BUY_COL, text: "BUY", textColor: color.white, size: "tiny" });
    }
    if (sellSignal) {
      markers.push({ time, position: "aboveBar", shape: "labelDown", color: SELL_COL, text: "SELL", textColor: color.white, size: "tiny" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    markers,
    // alertcondition(buySignal, "Buy", ...) / alertcondition(sellSignal, "Sell", ...)
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy", message: "BUY - Precio cruza SMA20, RSI>50 y AO 0 up dentro de la ventana (cooldown activo)" },
  { id: "alert1", title: "Sell", message: "SELL - Precio cruza SMA20, RSI<50 y AO 0 down dentro de la ventana (cooldown activo)" }
];
var IndicadorMilloSma20Sma200AoRsiM1 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  IndicadorMilloSma20Sma200AoRsiM1,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
