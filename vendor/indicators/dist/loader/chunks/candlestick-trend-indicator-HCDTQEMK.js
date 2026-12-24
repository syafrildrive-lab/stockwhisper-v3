import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candlestick-trend-indicator.ts
import {
  taStep,
  compare,
  color
} from "oakscriptjs";
var defaultInputs = {
  matype: "HullMA",
  malength: 20,
  src: "close",
  hidefractals: false,
  hidelevels: false,
  ufb: false,
  udc: true,
  upl: true,
  ube: true,
  ubh: true,
  upb: true,
  pctP: 66,
  urpb: false,
  usb: false,
  uob: false,
  uib: false,
  pctRP: 72,
  pctS: 5,
  pblb: 6,
  stnd: true,
  umacd: true,
  fastMA: 12,
  slowMA: 26,
  signal: 9,
  sgb: false,
  salc: true
};
var inputConfig = [
  {
    id: "matype",
    type: "string",
    defval: "HullMA",
    title: "Fast MA Type: SMA, EMA, WMA, VWMA, SMMA, DEMA, TEMA, HullMA, TMA, ZEMA ( case sensitive )"
  },
  { id: "malength", type: "int", title: "Moving Average Length", defval: 20, min: 1 },
  { id: "src", type: "source", title: "Moving average Source", defval: "close" },
  { id: "hidefractals", type: "bool", title: "hidefractals", defval: false },
  { id: "hidelevels", type: "bool", title: "hidelevels", defval: false },
  { id: "ufb", type: "bool", title: "Use Fractal S/R Cross Patterns", defval: false },
  { id: "udc", type: "bool", title: "Use Dark Cloud Cover Patterns", defval: true },
  { id: "upl", type: "bool", title: "Use Piecing Line Patterns", defval: true },
  { id: "ube", type: "bool", title: "Use Engulfing Candle Patterns", defval: true },
  { id: "ubh", type: "bool", title: "Use Harami Candle Patterns", defval: true },
  { id: "upb", type: "bool", title: "Use Defined PinBar Patterns", defval: true },
  { id: "pctP", type: "int", title: "Directional PBars, % of Range of Candle the Long Wick Has To Be", defval: 66, min: 1, max: 99 },
  { id: "urpb", type: "bool", title: "Use CM Price Action Reversal Pin Bars", defval: false },
  { id: "usb", type: "bool", title: "Use CM Price Action Shaved Bars", defval: false },
  { id: "uob", type: "bool", title: "Use CM Price Action Outside Bars", defval: false },
  { id: "uib", type: "bool", title: "Use CM Price Action Inside Bars", defval: false },
  { id: "pctRP", type: "int", title: "CM Reversal PBars, % of Range of Candle the Long Wick Has To Be", defval: 72, min: 1, max: 99 },
  { id: "pctS", type: "int", title: "CM Shaved Bars, % of Range it Has To Close On The Lows or Highs", defval: 5, min: 1, max: 99 },
  { id: "pblb", type: "int", title: "CM Reversal Pin Bar Lookback Length", defval: 6, min: 1 },
  { id: "stnd", type: "bool", title: "Alert Only Patterns Following Trend", defval: true },
  { id: "umacd", type: "bool", title: "Alert Only Patterns Confirmed by MACD", defval: true },
  { id: "fastMA", type: "int", title: "MACD Fast MA Length", defval: 12, min: 2 },
  { id: "slowMA", type: "int", title: "MACD Slow MA Length", defval: 26, min: 7 },
  { id: "signal", type: "int", title: "MACD Signal Length", defval: 9, min: 1 },
  { id: "sgb", type: "bool", title: "Check Box To Turn Bars Gray", defval: false },
  { id: "salc", type: "bool", title: "Show Alert condition Dot", defval: true }
];
var GREEN = "#008000";
var RED = "#FF0000";
var FUCHSIA = "#FF00FF";
var AQUA = "#00FFFF";
var YELLOW = "#FFFF00";
var ORANGE = "#FF7F00";
var MAROON = "#800000";
var LIME = "#00FF00";
var GRAY = "#808080";
var SHAPE_RED = String(color.new(RED, 35));
var SHAPE_GREEN = String(color.new(GREEN, 35));
var TEXT_COLOR = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Moving Average", color: GREEN, lineWidth: 4 },
  { id: "plot1", title: "Top Fractal Level", color: GREEN, lineWidth: 2 },
  { id: "plot2", title: "Bottom Fractal Level", color: RED, lineWidth: 2 }
];
var metadata = {
  title: "Candlestick Trend Indicator v0.5 by JustUncleL",
  shortTitle: "CDLTRD v0.5 by JustUncleL",
  overlay: true
};
var { gt, lt, ge, le, ne } = compare;
function variantStep(type, len) {
  const sma = () => {
    const m = taStep.sma();
    return { step: (v) => m.step(v, len), commit: () => m.commit() };
  };
  switch (type) {
    case "EMA": {
      const v2 = taStep.ema(len);
      return { step: (v) => v2.step(v), commit: () => v2.commit() };
    }
    case "WMA": {
      const w = taStep.wma();
      return { step: (v) => w.step(v, len), commit: () => w.commit() };
    }
    case "VWMA": {
      const w = taStep.vwma(len);
      return { step: (v, vol) => w.step(v, vol), commit: () => w.commit() };
    }
    case "SMMA": {
      const v1 = sma();
      let prev = NaN;
      let next = NaN;
      return {
        step: (v) => {
          const s = v1.step(v);
          next = isNaN(prev) ? s : (prev * (len - 1) + v) / len;
          return next;
        },
        commit: () => {
          v1.commit();
          prev = next;
        }
      };
    }
    case "DEMA": {
      const v2 = taStep.ema(len);
      const e = taStep.ema(len);
      return {
        step: (v) => {
          const a = v2.step(v);
          return a * 2 - e.step(a);
        },
        commit: () => {
          v2.commit();
          e.commit();
        }
      };
    }
    case "TEMA": {
      const v2 = taStep.ema(len);
      const e2 = taStep.ema(len);
      const e3 = taStep.ema(len);
      return {
        step: (v) => {
          const a = v2.step(v);
          const b = e2.step(a);
          return (a - b) * 3 + e3.step(b);
        },
        commit: () => {
          v2.commit();
          e2.commit();
          e3.commit();
        }
      };
    }
    case "HullMA": {
      const half = taStep.wma();
      const full = taStep.wma();
      const outer = taStep.wma();
      const halfLen = Math.trunc(len / 2);
      const sqrtLen = Math.round(Math.sqrt(len));
      return {
        step: (v) => outer.step(half.step(v, halfLen) * 2 - full.step(v, len), sqrtLen),
        commit: () => {
          half.commit();
          full.commit();
          outer.commit();
        }
      };
    }
    case "ZEMA": {
      const v2 = taStep.ema(len);
      const ema2 = taStep.ema(len);
      return {
        step: (v) => {
          const a = v2.step(v);
          return a + (a - ema2.step(a));
        },
        commit: () => {
          v2.commit();
          ema2.commit();
        }
      };
    }
    case "TMA": {
      const v1 = sma();
      const t = taStep.sma();
      return { step: (v) => t.step(v1.step(v), len), commit: () => {
        v1.commit();
        t.commit();
      } };
    }
    default:
      return sma();
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const pctCp = cfg.pctP * 0.01;
  const pctCs = cfg.pctS * 0.01;
  const pctCRp = cfg.pctRP * 0.01;
  const pctCRPO = 1 - pctCRp;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        ma: variantStep(cfg.matype, cfg.malength),
        // MACD of close and of close[1]
        currMacd: taStep.macd(cfg.fastMA, cfg.slowMA, cfg.signal),
        prevMacd: taStep.macd(cfg.fastMA, cfg.slowMA, cfg.signal),
        lowest: taStep.lowest(),
        highest: taStep.highest(),
        zlema: [],
        topfractals: [],
        botfractals: [],
        barAlert: [],
        barAlertDn: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ma, s.currMacd, s.prevMacd, s.lowest, s.highest];
      s.lists = [s.markers, s.barColors];
      s.series = [s.zlema, s.topfractals, s.botfractals, s.barAlert, s.barAlertDn, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const H = (k) => k >= 0 ? bars[k].high : NaN;
      const L = (k) => k >= 0 ? bars[k].low : NaN;
      const O = (k) => k >= 0 ? bars[k].open : NaN;
      const C = (k) => k >= 0 ? bars[k].close : NaN;
      const markers = s.markers;
      const arrowDown = (id, on, text) => {
        if (on)
          markers.push({ id, time: bars[i].time, position: "aboveBar", shape: "arrowDown", color: SHAPE_RED, text, textColor: TEXT_COLOR });
      };
      const arrowUp = (id, on, text) => {
        if (on)
          markers.push({ id, time: bars[i].time, position: "belowBar", shape: "arrowUp", color: SHAPE_GREEN, text, textColor: TEXT_COLOR });
      };
      const b = bars[i];
      const open = O(i);
      const high = H(i);
      const low = L(i);
      const close = C(i);
      const zlema = s.ma.step(value(b), b.volume ?? NaN);
      s.zlema[i] = zlema;
      const zPrev = i > 0 ? s.zlema[i - 1] : NaN;
      const up = gt(zlema, zPrev);
      const down = lt(zlema, zPrev);
      const maColor = up ? GREEN : RED;
      const currMacd = s.currMacd.step(close)[0];
      const prevMacd = s.prevMacd.step(i > 0 ? bars[i - 1].close : NaN)[0];
      const lowestLow = s.lowest.step(low, cfg.pblb);
      const highestHigh = s.highest.step(high, cfg.pblb);
      const topfractal = gt(H(i - 2), H(i - 1)) && gt(H(i - 2), high) && gt(H(i - 2), H(i - 3)) && gt(H(i - 2), H(i - 4));
      const botfractal = lt(L(i - 2), L(i - 1)) && lt(L(i - 2), low) && lt(L(i - 2), L(i - 3)) && lt(L(i - 2), L(i - 4));
      if (!cfg.hidefractals && topfractal) {
        markers.push({ id: "shape0", time: bars[i - 2].time, position: "aboveBar", shape: "triangleUp", color: GREEN, size: "tiny" });
      }
      if (!cfg.hidefractals && botfractal) {
        markers.push({ id: "shape1", time: bars[i - 2].time, position: "belowBar", shape: "triangleDown", color: RED, size: "tiny" });
      }
      const topPrev = i > 0 ? s.topfractals[i - 1] : NaN;
      const botPrev = i > 0 ? s.botfractals[i - 1] : NaN;
      const topF = topfractal ? H(i - 2) : topPrev;
      const botF = botfractal ? L(i - 2) : botPrev;
      s.topfractals[i] = topF;
      s.botfractals[i] = botF;
      const topLevelColor = ne(topF, topPrev) ? void 0 : GREEN;
      const botLevelColor = ne(botF, botPrev) ? void 0 : RED;
      const macdGreen = gt(currMacd, 0) ? gt(currMacd, prevMacd) : !lt(currMacd, prevMacd);
      const sbarUp = (!cfg.umacd || macdGreen) && (!cfg.stnd || up);
      const sbarDn = (!cfg.umacd || !macdGreen) && (!cfg.stnd || down);
      const range = high - low;
      const pBarRUp = cfg.urpb && gt(open, high - range * pctCRPO) && gt(close, high - range * pctCRPO) && le(low, lowestLow);
      const pBarRDn = cfg.urpb && lt(open, high - range * pctCRp) && lt(close, high - range * pctCRp) && ge(high, highestHigh);
      const sBarUp = cfg.usb && ge(close, high - range * pctCs);
      const sBarDown = cfg.usb && le(close, low + range * pctCs);
      const inside = lt(high, H(i - 1)) && gt(low, L(i - 1));
      const outside = gt(high, H(i - 1)) && lt(low, L(i - 1));
      const insideBar = cfg.uib && inside;
      const outsideBar = cfg.uob && outside;
      const pBarDn = cfg.upb && lt(open, high - range * pctCp) && lt(close, high - range * pctCp);
      arrowDown("shape2", pBarDn && !pBarRUp && !pBarRDn, "Bearish\nPinBar");
      const pBarUp = cfg.upb && gt(open, low + range * pctCp) && gt(close, low + range * pctCp);
      arrowUp("shape3", pBarUp && !pBarRUp && !pBarRDn, "Bullish\nPinBar");
      const o1 = O(i - 1);
      const c1 = C(i - 1);
      const range1 = H(i - 1) - L(i - 1);
      const dcc = cfg.udc && gt(c1, o1) && ge(Math.abs(c1 - o1) / range1, 0.7) && lt(close, open) && ge(Math.abs(close - open) / range, 0.7) && ge(open, c1) && gt(close, o1) && lt(close, (o1 + c1) / 2);
      arrowDown("shape4", dcc, "DarkCloud\nCover");
      const pln = cfg.upl && lt(c1, o1) && ge(Math.abs(o1 - c1) / range1, 0.7) && gt(close, open) && ge(Math.abs(close - open) / range, 0.7) && le(open, c1) && lt(close, o1) && gt(close, (o1 + c1) / 2);
      arrowUp("shape5", pln, "Piercing\nLine");
      const beh = cfg.ubh && gt(c1, o1) && gt(open, close) && le(open, c1) && ge(low, o1) && lt(open - close, c1 - o1) && inside;
      arrowDown("shape6", beh && !dcc, "Bear\nHarami");
      const blh = cfg.ubh && gt(o1, c1) && gt(close, open) && le(close, o1) && le(high, o1) && lt(close - open, o1 - c1) && inside;
      arrowUp("shape7", blh && !pln, "Bull\nHarami");
      const bee = cfg.ube && gt(c1, o1) && lt(close, open) && le(close, L(i - 1)) && ge(open, c1);
      arrowDown("shape8", bee, "Bearish\nEngulf");
      const ble = cfg.ube && lt(c1, o1) && gt(close, open) && ge(close, H(i - 1)) && le(open, c1);
      arrowUp("shape9", ble, "Bullish\nEngulf");
      const blfr = cfg.ufb && i > 0 && close > topF && c1 <= topPrev;
      arrowUp("shape10", blfr && !ble && !blh && !sBarUp, "Fractal\nCross");
      const befr = cfg.ufb && i > 0 && close < botF && c1 >= botPrev;
      arrowDown("shape11", befr && !bee && !beh && !sBarDown, "Fractal\nCross");
      const bcolorDn = sbarDn && !(pBarRDn || pBarRUp || sBarDown || insideBar || outsideBar) && (beh || bee || dcc || befr || pBarDn);
      const bcolorUp = sbarUp && !(pBarRDn || pBarRUp || sBarUp || insideBar || outsideBar) && (blh || ble || pln || blfr || pBarUp);
      const barcolorCalls = [
        [pBarRUp, GREEN],
        [pBarRDn, RED],
        [sBarDown, FUCHSIA],
        [sBarUp, AQUA],
        [insideBar, YELLOW],
        [outsideBar, ORANGE],
        [bcolorDn, MAROON],
        [bcolorUp, LIME],
        [cfg.sgb && !isNaN(close) && close !== 0, GRAY]
      ];
      let barColorCall = -1;
      barcolorCalls.forEach(([on], k) => {
        if (on)
          barColorCall = k;
      });
      if (barColorCall >= 0) {
        s.barColors.push({ id: `barcolor${barColorCall}`, time: b.time, color: barcolorCalls[barColorCall][1] });
      }
      const barAlertDn = sbarDn && (befr || bee || beh || pBarDn || dcc) || sbarDn && (insideBar || outsideBar || sBarDown) || pBarRDn;
      const barAlertUp = sbarUp && (blfr || ble || blh || pBarUp || pln) || sbarUp && (insideBar || outsideBar || sBarUp) || pBarRUp;
      s.barAlertDn[i] = barAlertDn;
      s.barAlert[i] = barAlertDn || barAlertUp;
      if (cfg.salc && i > 0 && s.barAlert[i - 1]) {
        markers.push({ id: "shape12", time: bars[i - 1].time, position: "bottom", shape: "circle", color: s.barAlertDn[i - 1] ? RED : GREEN });
      }
      s.plot0[i] = { time: b.time, value: zlema, color: maColor };
      s.plot1[i] = { time: b.time, value: cfg.hidelevels ? NaN : topF, color: topLevelColor ?? "transparent" };
      s.plot2[i] = { time: b.time, value: cfg.hidelevels ? NaN : botF, color: botLevelColor ?? "transparent" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var CandlestickTrendIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CandlestickTrendIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
