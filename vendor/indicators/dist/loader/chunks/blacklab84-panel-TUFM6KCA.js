import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/blacklab84-panel.ts
import { ta, Series, math, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "CMO Cross OS Up", message: "EDGE Panel: CMO crossed above oversold \u2014 bullish momentum!" },
  { id: "alert1", title: "CMO Cross OB Down", message: "EDGE Panel: CMO crossed below overbought \u2014 bearish momentum!" },
  { id: "alert2", title: "CMO Bull Cross", message: "EDGE Panel: CMO bullish signal cross!" },
  { id: "alert3", title: "CMO Bear Cross", message: "EDGE Panel: CMO bearish signal cross!" },
  { id: "alert4", title: "CMO Bull Divergence", message: "EDGE Panel: Bullish divergence on CMO!" },
  { id: "alert5", title: "CMO Bear Divergence", message: "EDGE Panel: Bearish divergence on CMO!" },
  { id: "alert6", title: "Trend Starting", message: "EDGE Panel: Trend strength breaking out \u2014 ADX rising!" },
  { id: "alert7", title: "Trend Weakening", message: "EDGE Panel: Trend weakening \u2014 ADX falling below threshold!" }
];
var defaultInputs = {
  cmoLen: 14,
  cmoOB: 50,
  cmoOS: -50,
  showDiv: true,
  adxLen: 14,
  adxStrong: 25,
  showADX: true,
  p_atrLen: 14,
  p_atrPctLen: 100,
  showVolLine: true
};
var G1 = "Chande Momentum";
var G2 = "Trend Strength";
var G3 = "Volatility Line";
var inputConfig = [
  { id: "cmoLen", type: "int", title: "CMO Length", defval: 14, min: 3, group: G1 },
  { id: "cmoOB", type: "int", title: "Overbought", defval: 50, group: G1 },
  { id: "cmoOS", type: "int", title: "Oversold", defval: -50, group: G1 },
  { id: "showDiv", type: "bool", title: "Show Divergence", defval: true, group: G1 },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 14, min: 3, group: G2 },
  { id: "adxStrong", type: "int", title: "Strong Trend >", defval: 25, group: G2 },
  { id: "showADX", type: "bool", title: "Show Trend Strength Bar", defval: true, group: G2 },
  { id: "p_atrLen", type: "int", title: "ATR Length", defval: 14, min: 1, group: G3 },
  { id: "p_atrPctLen", type: "int", title: "Percentile Window", defval: 100, min: 20, group: G3 },
  { id: "showVolLine", type: "bool", title: "Show Volatility Line", defval: true, group: G3 }
];
var C_BULL_BRIGHT = String(color.new("#00e5a0", 0));
var C_BULL_FADE = String(color.new("#00e5a0", 80));
var C_BEAR_BRIGHT = String(color.new("#ff4455", 0));
var C_BEAR_FADE = String(color.new("#ff4455", 80));
var C_AMBER = String(color.new("#f0c040", 0));
var C_SLATE_FADE = String(color.new("#7c8db5", 70));
var C_BG_OB = String(color.new("#ff4455", 93));
var C_BG_OS = String(color.new("#00e5a0", 93));
var ANCHOR = String(color.new(color.white, 100));
var GOLD = String(color.new("#ffd600", 0));
var WHITE_DOT = String(color.new("#ffffff", 10));
var VOL_HIGH = String(color.new("#f0c040", 55));
var VOL_LOW = String(color.new("#7c8db5", 70));
var plotConfig = [
  { id: "plot0", title: "_top", color: ANCHOR, lineWidth: 1 },
  { id: "plot1", title: "_bottom", color: ANCHOR, lineWidth: 1 },
  { id: "plot2", title: "CMO", color: C_BEAR_FADE, lineWidth: 3 },
  { id: "plot3", title: "CMO Sig", color: C_AMBER, lineWidth: 1 },
  { id: "plot4", title: "Bear Div (CMO)", color: GOLD, lineWidth: 4, style: "circles" },
  { id: "plot5", title: "Bull Div (CMO)", color: GOLD, lineWidth: 4, style: "circles" },
  { id: "plot6", title: "Bear Div (RSI)", color: WHITE_DOT, lineWidth: 3, style: "circles" },
  { id: "plot7", title: "Bull Div (RSI)", color: WHITE_DOT, lineWidth: 3, style: "circles" },
  { id: "plot8", title: "Trend Strength", color: C_SLATE_FADE, lineWidth: 4 },
  { id: "plot9", title: "Volatility State", color: VOL_LOW, lineWidth: 2 }
];
var metadata = {
  title: "EDGE Panel",
  shortTitle: "EDGE Panel",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne0 = (x) => !isNaN(x) && Math.abs(x) > EPS;
var pmax = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const prev = (a, i, k = 1) => i - k >= 0 ? a[i - k] : NaN;
  const momUp = close.map((c, i) => pmax(c - prev(close, i), 0));
  const momDn = close.map((c, i) => pmax(prev(close, i) - c, 0));
  const sumUp = math.sum(momUp, cfg.cmoLen);
  const sumDn = math.sum(momDn, cfg.cmoLen);
  const cmo = bars.map((_b, i) => ne0(sumUp[i] + sumDn[i]) ? 100 * (sumUp[i] - sumDn[i]) / (sumUp[i] + sumDn[i]) : 0);
  const cmoSig = A(ta.ema(S(cmo), 5));
  const cmoColor = (v) => ge(v, cfg.cmoOB) ? C_BEAR_BRIGHT : le(v, cfg.cmoOS) ? C_BULL_BRIGHT : gt(v, 0) ? C_BULL_FADE : C_BEAR_FADE;
  const pivLen = 10;
  const priceH = A(ta.pivothigh(S(high), pivLen, pivLen));
  const priceL = A(ta.pivotlow(S(low), pivLen, pivLen));
  const rsi14 = A(ta.rsi(S(close), 14));
  const bearDiv = new Array(n).fill(false);
  const bullDiv = new Array(n).fill(false);
  const rsiBearDiv = new Array(n).fill(false);
  const rsiBullDiv = new Array(n).fill(false);
  let pH1 = NaN;
  let cH1 = NaN;
  let pH2 = NaN;
  let cH2 = NaN;
  let pL1 = NaN;
  let cL1 = NaN;
  let pL2 = NaN;
  let cL2 = NaN;
  let rH1 = NaN;
  let rH2 = NaN;
  let rL1 = NaN;
  let rL2 = NaN;
  let rPH1 = NaN;
  let rPH2 = NaN;
  let rPL1 = NaN;
  let rPL2 = NaN;
  for (let i = 0; i < n; i++) {
    const cmoAt = prev(cmo, i, pivLen);
    const rsiAt = prev(rsi14, i, pivLen);
    if (!isNaN(priceH[i])) {
      pH2 = pH1;
      cH2 = cH1;
      pH1 = priceH[i];
      cH1 = cmoAt;
      if (!isNaN(pH2) && !isNaN(cH2) && gt(pH1, pH2) && lt(cH1, cH2))
        bearDiv[i] = true;
    }
    if (!isNaN(priceL[i])) {
      pL2 = pL1;
      cL2 = cL1;
      pL1 = priceL[i];
      cL1 = cmoAt;
      if (!isNaN(pL2) && !isNaN(cL2) && lt(pL1, pL2) && gt(cL1, cL2))
        bullDiv[i] = true;
    }
    if (!isNaN(priceH[i])) {
      rPH2 = rPH1;
      rH2 = rH1;
      rPH1 = priceH[i];
      rH1 = rsiAt;
      if (!isNaN(rPH2) && !isNaN(rH2) && gt(rPH1, rPH2) && lt(rH1, rH2))
        rsiBearDiv[i] = true;
    }
    if (!isNaN(priceL[i])) {
      rPL2 = rPL1;
      rL2 = rL1;
      rPL1 = priceL[i];
      rL1 = rsiAt;
      if (!isNaN(rPL2) && !isNaN(rL2) && lt(rPL1, rPL2) && gt(rL1, rL2))
        rsiBullDiv[i] = true;
    }
  }
  const trueRange = bars.map((b, i) => pmax(
    b.high - b.low,
    pmax(Math.abs(b.high - prev(close, i)), Math.abs(b.low - prev(close, i)))
  ));
  const dmPlus = bars.map((b, i) => {
    const up = b.high - prev(high, i);
    const dn = prev(low, i) - b.low;
    return gt(up, dn) ? pmax(up, 0) : 0;
  });
  const dmMinus = bars.map((b, i) => {
    const up = b.high - prev(high, i);
    const dn = prev(low, i) - b.low;
    return gt(dn, up) ? pmax(dn, 0) : 0;
  });
  const smTR = A(ta.rma(S(trueRange), cfg.adxLen));
  const smDMPlus = A(ta.rma(S(dmPlus), cfg.adxLen));
  const smDMMinus = A(ta.rma(S(dmMinus), cfg.adxLen));
  const dx = bars.map((_b, i) => {
    const diPlus = ne0(smTR[i]) ? smDMPlus[i] / smTR[i] * 100 : 0;
    const diMinus = ne0(smTR[i]) ? smDMMinus[i] / smTR[i] * 100 : 0;
    return ne0(diPlus + diMinus) ? Math.abs(diPlus - diMinus) / (diPlus + diMinus) * 100 : 0;
  });
  const adx = A(ta.rma(S(dx), cfg.adxLen));
  const atr = A(ta.atr(bars, cfg.p_atrLen));
  const atrPct = bars.map((_b, i) => {
    if (!barIsConfirmed(i))
      return 0;
    let count = 0;
    for (let k = 1; k <= cfg.p_atrPctLen; k++) {
      if (lt(prev(atr, i, k), atr[i]))
        count += 1;
    }
    return count / cfg.p_atrPctLen * 100;
  });
  const interval = barInterval(bars);
  const t = (i) => bars[i].time;
  const P = (f) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = f(i);
      if (p)
        out.push(p);
    }
    return out;
  };
  const divPlot = (flags, level) => P((i) => i - pivLen < 0 ? null : { time: barTime(bars, i - pivLen, interval), value: cfg.showDiv && flags[i] ? level : NaN });
  const plots = {
    plot0: P((i) => ({ time: t(i), value: 105 })),
    plot1: P((i) => ({ time: t(i), value: -105 })),
    plot2: P((i) => ({ time: t(i), value: cmo[i], color: cmoColor(cmo[i]) })),
    plot3: P((i) => ({ time: t(i), value: cmoSig[i] })),
    plot4: divPlot(bearDiv, 97),
    plot5: divPlot(bullDiv, -97),
    plot6: divPlot(rsiBearDiv, 88),
    plot7: divPlot(rsiBullDiv, -88),
    plot8: P((i) => ({
      time: t(i),
      value: cfg.showADX ? 85 + adx[i] / 100 * 15 : NaN,
      color: gt(adx[i], cfg.adxStrong) ? C_AMBER : C_SLATE_FADE
    })),
    plot9: P((i) => ({
      time: t(i),
      value: cfg.showVolLine ? -105 + atrPct[i] / 100 * 20 : NaN,
      color: ge(atrPct[i], 70) ? VOL_HIGH : VOL_LOW
    }))
  };
  const bgColors = [];
  for (let i = 0; i < n; i++) {
    if (le(cmo[i], cfg.cmoOS))
      bgColors.push({ time: t(i), color: C_BG_OS });
    else if (ge(cmo[i], cfg.cmoOB))
      bgColors.push({ time: t(i), color: C_BG_OB });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    hlines: [
      { value: cfg.cmoOB, options: { title: "OB", color: String(color.new("#ff4466", 50)), linestyle: "dashed" } },
      { value: 0, options: { title: "Zero", color: String(color.new("#7c8db5", 50)), linestyle: "dotted" } },
      { value: cfg.cmoOS, options: { title: "OS", color: String(color.new("#00e5a0", 50)), linestyle: "dashed" } },
      {
        value: 85 + cfg.adxStrong / 100 * 15,
        options: { title: "Trend Threshold", color: String(color.new("#f0c040", 70)), linestyle: "dotted" }
      }
    ],
    bgColors,
    alerts: alertStates(alertConditions, bars, [
      crossedOver(cmo, cfg.cmoOS),
      crossedUnder(cmo, cfg.cmoOB),
      crossedOver(cmo, cmoSig).map((x, i) => x && lt(cmo[i], 0)),
      crossedUnder(cmo, cmoSig).map((x, i) => x && gt(cmo[i], 0)),
      bullDiv,
      bearDiv,
      crossedOver(adx, cfg.adxStrong),
      crossedUnder(adx, cfg.adxStrong)
    ])
  };
}
var Blacklab84Panel = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Blacklab84Panel,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
