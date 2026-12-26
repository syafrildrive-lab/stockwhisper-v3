import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";

// src/community/strong-demands-supplies-liquidity-zonas-de.ts
import {
  ta,
  color,
  array,
  callsite,
  Series,
  timeframe,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  showPreviousDayHighLow: true,
  colorTextPrevHighLow: "rgba(19, 133, 133, 0.87)",
  englishLanguageSelected: true,
  showInternalStruc: false,
  showDemandSupplyZones: false,
  colorImbalance: "rgba(247, 186, 233, 0.56)",
  colorLiquidityLines: "rgba(241, 103, 103, 0.82)",
  colorDemandZone: "rgba(132, 234, 154, 0.56)",
  colorSupplyZone: "rgba(232, 82, 82, 0.43)",
  showEngulfing: true,
  showEh: false,
  showLast: 10,
  ehpdaCss: "#25bcc7"
};
var inputConfig = [
  {
    id: "showPreviousDayHighLow",
    type: "bool",
    title: "Show Previous day High and Low",
    defval: true,
    inline: "Show prev day levels",
    group: "Configuration"
  },
  {
    id: "colorTextPrevHighLow",
    type: "color",
    title: "Color of previous day high and low",
    defval: "rgba(19, 133, 133, 0.87)",
    group: "Configuration"
  },
  { id: "englishLanguageSelected", type: "bool", title: "Show Labels in English", defval: true, group: "Configuration" },
  { id: "showInternalStruc", type: "bool", title: "Show Internal Structure", defval: false, group: "Configuration" },
  { id: "showDemandSupplyZones", type: "bool", title: "Show Demand and Supply Zones", defval: false, group: "Configuration" },
  { id: "colorImbalance", type: "color", title: "Color of imbalances", defval: "rgba(247, 186, 233, 0.56)", group: "Configuration" },
  {
    id: "colorLiquidityLines",
    type: "color",
    title: "Color of liquidity lines",
    defval: "rgba(241, 103, 103, 0.82)",
    group: "Configuration"
  },
  {
    id: "colorDemandZone",
    type: "color",
    title: "Color of demand_zone and choch lines",
    defval: "rgba(132, 234, 154, 0.56)",
    group: "Configuration"
  },
  {
    id: "colorSupplyZone",
    type: "color",
    title: "Color of supply_zone and choch lines",
    defval: "rgba(232, 82, 82, 0.43)",
    group: "Configuration"
  },
  { id: "showEngulfing", type: "bool", title: "Mark Engulfing candles with arrows", defval: true },
  { id: "showEh", type: "bool", title: "Show EHPDA: averages between New Week and New Day opening gaps", defval: false },
  { id: "showLast", type: "int", title: "Amount", defval: 10, min: 1 },
  { id: "ehpdaCss", type: "color", title: "Color of EHPDA", defval: "#25bcc7" }
];
var plotConfig = [];
var metadata = {
  title: "Strong Demands & Supplies + Liquidity | Zonas de Compra e Venda",
  shortTitle: "Strong Demands & Supplies + Liquidity",
  overlay: true
};
var MAX_LINES = 500;
var MAX_BOXES = 500;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var TRANSP_COLOR = "#ffffff00";
var OG_CSS_BULL = "#5b9cf600";
var OG_CSS_BEAR = "#ba68c800";
var PDHL_CSS = "#ffffff";
var DETECTION_LENGTH = 7;
var MARGIN = 10 / 6.9;
var BUY_SIDE_MARGIN = 2.3;
var SELL_SIDE_MARGIN = 2.3;
var VISIBLE_LEVELS = 3;
var ZZ_SIZE = 50;
var LENGTH = 50;
var INTERNAL_LENGTH = 5;
var OB_SHOWLAST = 5;
var FVG_EXTEND = 5;
var FUTURE_BARS = 20;
function swings(bars, len) {
  const n = bars.length;
  const upper = ta.highest(new Series(bars, (b) => b.high), len).toArray();
  const lower = ta.lowest(new Series(bars, (b) => b.low), len).toArray();
  const top = [];
  const btm = [];
  let os = NaN;
  for (let i = 0; i < n; i++) {
    const before = os;
    const h = i >= len ? bars[i - len].high : NaN;
    const l = i >= len ? bars[i - len].low : NaN;
    os = gt(h, upper[i] ?? NaN) ? 0 : lt(l, lower[i] ?? NaN) ? 1 : before;
    top.push(os === 0 && !isNaN(before) && before !== 0 ? h : 0);
    btm.push(os === 1 && !isNaN(before) && before !== 1 ? l : 0);
  }
  return { top, btm };
}
function thresholdHistory() {
  const callBars = [];
  const values = [];
  return {
    push(bar, value) {
      callBars.push(bar);
      values.push(value);
    },
    at(bar) {
      let lo = 0;
      let hi = callBars.length - 1;
      let found = -1;
      while (lo <= hi) {
        const mid = lo + hi >> 1;
        if (callBars[mid] <= bar) {
          found = mid;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }
      return found < 0 ? NaN : values[found];
    }
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const ms = n > 0 && bars[0].time >= 1e12;
  const T = (i) => i >= 0 && i < n ? ms ? bars[i].time : bars[i].time * 1e3 : NaN;
  const showLast = Math.trunc(cfg.showLast);
  const english = cfg.englishLanguageSelected;
  const showPdhl = cfg.showPreviousDayHighLow;
  const showSd = cfg.showDemandSupplyZones;
  const demandLblTxt = english ? "Demand/Buy Zone" : "Zona de Compra";
  const supplyLblTxt = english ? "Supply/Sell Zone" : "Zona de Venda";
  const strongHighLbl = english ? "Strong High" : "Alto Forte";
  const strongLowLbl = english ? "Strong Low" : "Baixo Forte";
  const weakLowLbl = english ? "Weak Low" : "Baixo Fraco";
  const weakHighLbl = english ? "Weak High" : "Alto Fraco";
  const previousDayHighLbl = english ? "Previous Day Highest Price" : "Pre\xE7o M\xE1ximo do dia Anterior";
  const previousDayLowLbl = english ? "Previous Day Lowest Price" : "Pre\xE7o Minimo do dia Anterior";
  const bullCss = cfg.colorDemandZone;
  const bearCss = cfg.colorSupplyZone;
  const liqCss = cfg.colorLiquidityLines;
  const liqText = String(color.new(liqCss, 25));
  const liqLine = String(color.new(liqCss, 0));
  let pdh = [];
  let pdl = [];
  if (showPdhl && n > 0) {
    const chartTf = chartTimeframe(bars, chart);
    const daySeconds = timeframe.in_seconds("D");
    const chartSeconds = chartTf === "" ? daySeconds : timeframe.in_seconds(chartTf);
    if (chartSeconds > daySeconds) {
      throw new Error(`Strong Demands & Supplies + Liquidity: "Show Previous day High and Low" needs the daily bars, which are below the chart timeframe ${chartTf} and not available (switch that option off)`);
    }
    if (chartSeconds === daySeconds) {
      pdh = bars.map((b) => b.high);
      pdl = bars.map((b) => b.low);
    } else {
      const s = higherTimeframeBars(bars, "D", chart);
      pdh = s.group.map((g) => s.htf[g].high);
      pdl = s.group.map((g) => s.htf[g].low);
    }
  }
  const dtf = n > 0 ? periodChanges(bars, "D", chart) : [];
  const atr10 = ta.atr(bars, 10).toArray();
  const atr200 = ta.atr(bars, 200).toArray();
  const pivotHighs = ta.pivothigh(new Series(bars, (b) => b.high), DETECTION_LENGTH, 1).toArray();
  const pivotLows = ta.pivotlow(new Series(bars, (b) => b.low), DETECTION_LENGTH, 1).toArray();
  const swing = swings(bars, LENGTH);
  const internal = swings(bars, INTERNAL_LENGTH);
  resetDrawings({ line: MAX_LINES, box: MAX_BOXES, label: MAX_LABELS });
  const markers = [];
  const bullFlags = [];
  const bearFlags = [];
  const alertCalls = [];
  const alertOnce = (i, message) => {
    const time = bars[i].time;
    if (!alertCalls.some((c) => c.time === time && c.message === message))
      alertCalls.push({ time, message, freq: "once_per_bar" });
  };
  const ogTop = [];
  const ogBtm = [];
  const ogAvg = [];
  const ogLoc = [];
  let ogSorted = [];
  const ogAvgLines = [];
  const ehpda = [];
  const zzDirections = new Array(ZZ_SIZE).fill(0);
  const zzIndices = new Array(ZZ_SIZE).fill(0);
  const zzPrices = new Array(ZZ_SIZE).fill(NaN);
  const emptyLiquidity = () => ({
    levelBox: null,
    zoneBox: null,
    labelBox: null,
    isZoneBroken: false,
    isLevelBroken: false,
    levelLine: null,
    extendedLine: null
  });
  const buySideLiquidity = [emptyLiquidity()];
  const sellSideLiquidity = [emptyLiquidity()];
  const updateZigZag = (direction, index, price) => {
    zzDirections.unshift(direction);
    zzIndices.unshift(index);
    zzPrices.unshift(price);
    zzDirections.pop();
    zzIndices.pop();
    zzPrices.pop();
  };
  const deleteLiquidity = (o) => {
    if (o.levelBox)
      box.delete(o.levelBox);
    if (o.zoneBox)
      box.delete(o.zoneBox);
    if (o.labelBox)
      box.delete(o.labelBox);
    if (o.levelLine)
      line.delete(o.levelLine);
    if (o.extendedLine)
      line.delete(o.extendedLine);
  };
  const lineY1 = (l) => l ? line.get_y1(l) : NaN;
  let trend = 0;
  let itrend = 0;
  let topY = 0;
  let topX = 0;
  let btmY = 0;
  let btmX = 0;
  let itopY = 0;
  let itopX = 0;
  let ibtmY = 0;
  let ibtmX = 0;
  let trailUp = n > 0 ? bars[0].high : NaN;
  let trailDn = n > 0 ? bars[0].low : NaN;
  let trailUpX = 0;
  let trailDnX = 0;
  let topCross = true;
  let btmCross = true;
  let itopCross = true;
  let ibtmCross = true;
  const extendTop = varDrawing();
  const extendBtm = varDrawing();
  const extendTopLbl = varDrawing();
  const extendBtmLbl = varDrawing();
  const crossIntBull = callsite.crossover();
  const crossBull = callsite.crossover();
  const crossIntBear = callsite.crossunder();
  const crossBear = callsite.crossunder();
  const obTop = [];
  const obBtm = [];
  const obLeft = [];
  const obType = [];
  const obBoxes = [];
  const obThresholdBull = thresholdHistory();
  const obThresholdBear = thresholdHistory();
  const bullishFvg = [];
  const bearishFvg = [];
  let fvgCum = 0;
  const highLine = varDrawing();
  const highLbl = varDrawing();
  const lowLine = varDrawing();
  const lowLbl = varDrawing();
  let hyLast = NaN;
  let hyPrev = NaN;
  let hxLast = NaN;
  let hxPrev = NaN;
  let lyLast = NaN;
  let lyPrev = NaN;
  let lxLast = NaN;
  let lxPrev = NaN;
  const premium = varDrawing();
  const premiumLbl = varDrawing();
  const discount = varDrawing();
  const discountLbl = varDrawing();
  const displayStructure = (i, x, y, txt, css, dashed, down, size) => {
    line.new(x, y, i, y, "bar_index", "none", css, dashed ? "dashed" : "solid");
    label.new(Math.trunc((x + i) / 2), y, txt, "bar_index", "price", TRANSP_COLOR, down ? "label_down" : "label_up", css, size);
  };
  const obCoord = (i, useMax, loc) => {
    const history = useMax ? obThresholdBear : obThresholdBull;
    history.push(i, atr200[i] ?? NaN);
    let min = 99999999;
    let max = 0;
    let idx = 1;
    const end = i - loc - 1;
    const step = end >= 1 ? 1 : -1;
    for (let k = 1; step > 0 ? k <= end : k >= end; k += step) {
      const b = bars[i - k];
      const th = history.at(i - k);
      if (lt(b.high - b.low, th * 2)) {
        if (useMax) {
          max = Math.max(b.high, max);
          min = eq(max, b.high) ? b.low : min;
          idx = eq(max, b.high) ? k : idx;
        } else {
          min = Math.min(b.low, min);
          max = eq(min, b.low) ? b.high : max;
          idx = eq(min, b.low) ? k : idx;
        }
      }
    }
    obTop.unshift(max);
    obBtm.unshift(min);
    obLeft.unshift(T(i - idx));
    obType.unshift(useMax ? -1 : 1);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === last);
    const b = bars[i];
    const p1 = i > 0 ? bars[i - 1] : null;
    const p2 = i > 1 ? bars[i - 2] : null;
    const close1 = p1 ? p1.close : NaN;
    const t = T(i);
    const open1 = p1 ? p1.open : NaN;
    const bullishEngulfing = !gt(b.open, close1) && !isNaN(close1) && lt(b.open, open1) && gt(b.close, open1);
    const bearishEngulfing = !lt(b.open, close1) && !isNaN(close1) && gt(b.open, open1) && lt(b.close, open1);
    bullFlags.push(bullishEngulfing);
    bearFlags.push(bearishEngulfing);
    if (bullishEngulfing && cfg.showEngulfing) {
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: "#4caf50", size: "tiny" });
    }
    if (bearishEngulfing && cfg.showEngulfing) {
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: "#f23645", size: "tiny" });
    }
    if (i === 0) {
      for (let k = 0; k <= showLast - 1; k++) {
        const lvl = line.new(NaN, NaN, NaN, NaN, "bar_time", "none", cfg.ehpdaCss, "dashed");
        const lbl = label.new(NaN, NaN, "EHPDA", "bar_time", "price", "transparent", "label_left", cfg.ehpdaCss, "small");
        ehpda.push({ lvl, lbl });
      }
    }
    if (dtf[i]) {
      const max = Math.max(close1, b.open);
      const min = Math.min(close1, b.open);
      const avg = (max + min) / 2;
      ogTop.unshift(max);
      ogBtm.unshift(min);
      ogAvg.unshift(avg);
      ogLoc.unshift(t);
      const css = gt(b.open, close1) ? OG_CSS_BULL : OG_CSS_BEAR;
      ogAvgLines.unshift(line.new(t, avg, t + 1, avg, "bar_time", "right", css, "dotted"));
      if (ogAvgLines.length > showLast) {
        ogTop.pop();
        ogBtm.pop();
        ogLoc.pop();
        ogAvg.pop();
        line.delete(ogAvgLines.pop());
      }
      ogSorted = array.sort_indices(ogAvg);
    }
    if (cfg.showEh) {
      if (dtf[i] && ogAvgLines.length > 2) {
        for (let k = 0; k <= ogAvgLines.length - 2; k++) {
          const getbtm = ogTop[ogSorted[k]];
          const gettop = ogBtm[ogSorted[k + 1]];
          const avg = (getbtm + gettop) / 2;
          const eh = ehpda[k];
          if (eh === void 0)
            throw new Error(`Index ${k} is out of bounds, array size is ${ehpda.length}`);
          line.set_xy1(eh.lvl, ogLoc[ogSorted[k]], avg);
          line.set_xy2(eh.lvl, t, avg);
          label.set_xy(eh.lbl, t, avg);
        }
      } else {
        for (const eh of ehpda) {
          line.set_x2(eh.lvl, t);
          label.set_x(eh.lbl, t);
        }
      }
    }
    const atr = atr10[i] ?? NaN;
    const isPresent = last - i <= 500;
    const pivotIndex2 = i - 1;
    const pivotHigh = pivotHighs[i] ?? NaN;
    const pivotLow = pivotLows[i] ?? NaN;
    const band = atr / MARGIN;
    if (!isNaN(pivotHigh)) {
      const direction = zzDirections[0];
      const pivotPrice1 = zzPrices[0];
      const pivotPrice2 = p1 && !isNaN(p1.high) ? p1.high : 0;
      if (direction < 1)
        updateZigZag(1, pivotIndex2, pivotPrice2);
      else if (direction === 1 && gt(pivotHigh, pivotPrice1)) {
        zzIndices[0] = pivotIndex2;
        zzPrices[0] = pivotPrice2;
      }
      if (isPresent) {
        let count = 0;
        let startPrice = 0;
        let startIndex = 0;
        let minPrice = 0;
        let maxPrice = 1e7;
        for (let k = 0; k < ZZ_SIZE; k++) {
          if (zzDirections[k] === 1) {
            const p = zzPrices[k];
            if (gt(p, pivotHigh + band))
              break;
            else if (gt(p, pivotHigh - band) && lt(p, pivotHigh + band)) {
              count += 1;
              startIndex = zzIndices[k];
              startPrice = p;
              if (gt(p, minPrice))
                minPrice = p;
              if (lt(p, maxPrice))
                maxPrice = p;
            }
          }
        }
        if (count > 2) {
          const getBuySide = buySideLiquidity[0];
          const mid = (minPrice + maxPrice) / 2;
          if (getBuySide.levelBox && startIndex === box.get_left(getBuySide.levelBox)) {
            box.set_top(getBuySide.levelBox, mid + band);
            box.set_rightbottom(getBuySide.levelBox, i + 10, mid - band);
          } else {
            const levelBox = box.new(
              startIndex,
              mid + band,
              i + 10,
              mid - band,
              "transparent",
              void 0,
              void 0,
              void 0,
              void 0,
              "transparent"
            );
            const zoneBox = box.new(NaN, NaN, NaN, NaN, "transparent", void 0, void 0, void 0, void 0, "transparent");
            const labelBox = box.new(
              startIndex,
              startPrice,
              i + 10,
              startPrice,
              "transparent",
              void 0,
              void 0,
              void 0,
              void 0,
              "transparent",
              "Liquidity zone",
              "tiny",
              liqText,
              "left",
              "bottom"
            );
            const levelLine = line.new(startIndex, startPrice, i - 1, startPrice, "bar_index", "none", liqLine);
            const extendedLine = line.new(i - 1, startPrice, NaN, startPrice, "bar_index", "none", liqLine, "dotted");
            buySideLiquidity.unshift({
              levelBox,
              zoneBox,
              labelBox,
              isZoneBroken: false,
              isLevelBroken: false,
              levelLine,
              extendedLine
            });
          }
          if (buySideLiquidity.length > VISIBLE_LEVELS)
            deleteLiquidity(buySideLiquidity.pop());
        }
      }
    }
    if (!isNaN(pivotLow)) {
      const direction = zzDirections[0];
      const pivotPrice1 = zzPrices[0];
      const pivotPrice2 = p1 && !isNaN(p1.low) ? p1.low : 0;
      if (direction > -1)
        updateZigZag(-1, pivotIndex2, pivotPrice2);
      else if (direction === -1 && lt(pivotLow, pivotPrice1)) {
        zzIndices[0] = pivotIndex2;
        zzPrices[0] = pivotPrice2;
      }
      if (isPresent) {
        let count = 0;
        let startPrice = 0;
        let startIndex = 0;
        let minPrice = 0;
        let maxPrice = 1e7;
        for (let k = 0; k < ZZ_SIZE; k++) {
          if (zzDirections[k] === -1) {
            const p = zzPrices[k];
            if (lt(p, pivotLow - band))
              break;
            else if (gt(p, pivotLow - band) && lt(p, pivotLow + band)) {
              count += 1;
              startIndex = zzIndices[k];
              startPrice = p;
              if (gt(p, minPrice))
                minPrice = p;
              if (lt(p, maxPrice))
                maxPrice = p;
            }
          }
        }
        if (count > 2) {
          const getSellSide = sellSideLiquidity[0];
          const mid = (minPrice + maxPrice) / 2;
          if (getSellSide.levelBox && startIndex === box.get_left(getSellSide.levelBox)) {
            box.set_top(getSellSide.levelBox, mid + band);
            box.set_rightbottom(getSellSide.levelBox, i + 10, mid - band);
          } else {
            const levelBox = box.new(
              startIndex,
              mid + band,
              i + 10,
              mid - band,
              "transparent",
              void 0,
              void 0,
              void 0,
              void 0,
              "transparent"
            );
            const zoneBox = box.new(NaN, NaN, NaN, NaN, "transparent", void 0, void 0, void 0, void 0, "transparent");
            const labelBox = box.new(
              startIndex,
              startPrice,
              i + 10,
              startPrice,
              "transparent",
              void 0,
              void 0,
              void 0,
              void 0,
              "transparent",
              "Liquidity zone",
              "tiny",
              liqText,
              "left",
              "top"
            );
            const levelLine = line.new(startIndex, startPrice, i - 1, startPrice, "bar_index", "none", liqLine);
            const extendedLine = line.new(i - 1, startPrice, NaN, startPrice, "bar_index", "none", liqLine, "dotted");
            sellSideLiquidity.unshift({
              levelBox,
              zoneBox,
              labelBox,
              isZoneBroken: false,
              isLevelBroken: false,
              levelLine,
              extendedLine
            });
            alertOnce(i, "sellside liquidity level detected/updated for " + tickerOf(chart));
          }
          if (sellSideLiquidity.length > VISIBLE_LEVELS)
            deleteLiquidity(sellSideLiquidity.pop());
        }
      }
    }
    for (const liqItem of buySideLiquidity) {
      if (!liqItem.isLevelBroken) {
        if (liqItem.extendedLine)
          line.set_x2(liqItem.extendedLine, i);
        if (gt(b.high, lineY1(liqItem.levelLine))) {
          liqItem.isLevelBroken = true;
          liqItem.isZoneBroken = true;
        }
      } else if (liqItem.isZoneBroken) {
        const y = lineY1(liqItem.levelLine);
        if (gt(b.low, y - BUY_SIDE_MARGIN * atr) && lt(b.high, y + BUY_SIDE_MARGIN * atr)) {
          if (liqItem.extendedLine)
            line.set_x2(liqItem.extendedLine, i + 1);
        } else {
          liqItem.isZoneBroken = false;
        }
      }
    }
    for (const liqItem of sellSideLiquidity) {
      if (!liqItem.isLevelBroken) {
        if (liqItem.extendedLine)
          line.set_x2(liqItem.extendedLine, i);
        if (lt(b.low, lineY1(liqItem.levelLine))) {
          liqItem.isLevelBroken = true;
          liqItem.isZoneBroken = true;
          alertOnce(i, "Price crossed sellside liquidity level");
        }
      } else if (liqItem.isZoneBroken) {
        const y = lineY1(liqItem.levelLine);
        if (gt(b.low, y - SELL_SIDE_MARGIN * atr) && lt(b.high, y + SELL_SIDE_MARGIN * atr)) {
          if (liqItem.extendedLine)
            line.set_x2(liqItem.extendedLine, i + 1);
        } else {
          liqItem.isZoneBroken = false;
        }
      }
    }
    if (i === 0) {
      extendTopLbl.value = label.new(NaN, NaN, "", "bar_index", "price", TRANSP_COLOR, "label_down", bearCss, "small");
    }
    const top = swing.top[i];
    if (top !== 0 && !isNaN(top)) {
      topCross = true;
      const txtTop = gt(top, topY) ? "HH" : "LH";
      label.new(i - LENGTH, top, txtTop, "bar_index", "price", TRANSP_COLOR, "label_down", bearCss, "small");
      if (extendTop.value)
        line.delete(extendTop.value);
      extendTop.value = line.new(i - LENGTH, top, i, top, "bar_index", "none", bearCss);
      topY = top;
      topX = i - LENGTH;
      trailUp = top;
      trailUpX = i - LENGTH;
    }
    const itop = internal.top[i];
    if (itop !== 0 && !isNaN(itop)) {
      itopCross = true;
      itopY = itop;
      itopX = i - INTERNAL_LENGTH;
    }
    trailUp = Math.max(b.high, trailUp);
    trailUpX = eq(trailUp, b.high) ? i : trailUpX;
    if (i === last) {
      if (extendTop.value) {
        line.set_xy1(extendTop.value, trailUpX, trailUp);
        line.set_xy2(extendTop.value, i + 20, trailUp);
      }
      label.set_x(extendTopLbl.value, i + 20);
      label.set_y(extendTopLbl.value, trailUp);
      label.set_text(extendTopLbl.value, trend < 0 ? strongHighLbl : weakHighLbl);
    }
    if (i === 0) {
      extendBtmLbl.value = label.new(NaN, NaN, "", "bar_index", "price", TRANSP_COLOR, "label_up", bullCss, "small");
    }
    const btm = swing.btm[i];
    if (btm !== 0 && !isNaN(btm)) {
      btmCross = true;
      const txtBtm = lt(btm, btmY) ? "LL" : "HL";
      label.new(i - LENGTH, btm, txtBtm, "bar_index", "price", TRANSP_COLOR, "label_up", bullCss, "small");
      if (extendBtm.value)
        line.delete(extendBtm.value);
      extendBtm.value = line.new(i - LENGTH, btm, i, btm, "bar_index", "none", bullCss);
      btmY = btm;
      btmX = i - LENGTH;
      trailDn = btm;
      trailDnX = i - LENGTH;
    }
    const ibtm = internal.btm[i];
    if (ibtm !== 0 && !isNaN(ibtm)) {
      ibtmCross = true;
      ibtmY = ibtm;
      ibtmX = i - INTERNAL_LENGTH;
    }
    trailDn = Math.min(b.low, trailDn);
    trailDnX = eq(trailDn, b.low) ? i : trailDnX;
    if (i === last) {
      if (extendBtm.value) {
        line.set_xy1(extendBtm.value, trailDnX, trailDn);
        line.set_xy2(extendBtm.value, i + 20, trailDn);
      }
      label.set_x(extendBtmLbl.value, i + 20);
      label.set_y(extendBtmLbl.value, trailDn);
      label.set_text(extendBtmLbl.value, trend > 0 ? strongLowLbl : weakLowLbl);
    }
    if (crossIntBull(b.close, itopY) && itopCross && ne(topY, itopY)) {
      const choch = itrend < 0;
      const txt = english ? choch ? "CHoCH" : "BOS" : choch ? "Altera\xE7\xE3o de Car\xE1ter" : "Quebra Estrutura";
      if (cfg.showInternalStruc)
        displayStructure(i, itopX, itopY, txt, bullCss, true, true, "tiny");
      itopCross = false;
      itrend = 1;
    }
    if (crossBull(b.close, topY) && topCross) {
      const choch = trend < 0;
      const txt = english ? choch ? "CHoCH" : "Break of Structure" : choch ? "Altera\xE7\xE3o Car\xE1ter" : "Quebra Estrutura";
      displayStructure(i, topX, topY, txt, cfg.colorDemandZone, false, true, "small");
      if (showSd)
        obCoord(i, false, topX);
      topCross = false;
      trend = 1;
    }
    if (crossIntBear(b.close, ibtmY) && ibtmCross && ne(btmY, ibtmY)) {
      const choch = itrend > 0;
      const txt = english ? choch ? "CHoCH" : "Break of Structure" : choch ? "Altera\xE7\xE3o Car\xE1ter" : "Quebra Estrutura";
      if (cfg.showInternalStruc)
        displayStructure(i, ibtmX, ibtmY, txt, bearCss, true, false, "small");
      ibtmCross = false;
      itrend = -1;
    }
    if (crossBear(b.close, btmY) && btmCross) {
      const choch = trend > 0;
      const txt = english ? choch ? "CHoch" : "Break of Structure" : choch ? "Altera\xE7\xE3o Car\xE1ter" : "Quebra Estrutura";
      displayStructure(i, btmX, btmY, txt, cfg.colorSupplyZone, true, false, "small");
      if (showSd)
        obCoord(i, true, btmX);
      btmCross = false;
      trend = -1;
    }
    for (let k = 0; k < obType.length; k++) {
      const element = obType[k];
      const index = obType.indexOf(element);
      if (lt(b.close, obBtm[index]) && element === 1) {
        obTop.splice(index, 1);
        obBtm.splice(index, 1);
        obLeft.splice(index, 1);
        obType.splice(index, 1);
      } else if (gt(b.close, obTop[index]) && element === -1) {
        obTop.splice(index, 1);
        obBtm.splice(index, 1);
        obLeft.splice(index, 1);
        obType.splice(index, 1);
      }
    }
    if (i === 0) {
      for (let k = 0; k < OB_SHOWLAST; k++)
        obBoxes.push(box.new(NaN, NaN, NaN, NaN, void 0, void 0, void 0, void 0, "bar_time"));
    }
    const obSize = obType.length;
    if (obSize > 0 && i === last) {
      for (let k = 0; k <= Math.min(OB_SHOWLAST - 1, obSize - 1); k++) {
        const getBox = obBoxes[k];
        box.set_lefttop(getBox, obLeft[k], obTop[k]);
        box.set_rightbottom(getBox, obLeft[k], obBtm[k]);
        box.set_extend(getBox, "right");
        const css = obType[k] === 1 ? bullCss : bearCss;
        box.set_border_color(getBox, css);
        box.set_bgcolor(getBox, css);
      }
    }
    {
      const srcC1 = close1;
      const srcO1 = open1;
      const srcH2 = p2 ? p2.high : NaN;
      const srcL2 = p2 ? p2.low : NaN;
      const deltaPer = (srcC1 - srcO1) / srcO1 * 100;
      const add = Math.abs(deltaPer);
      if (!isNaN(add))
        fvgCum += add;
      const threshold = (isNaN(add) ? NaN : fvgCum) / i * 2;
      const bullishFvgCnd = gt(b.low, srcH2) && gt(srcC1, srcH2) && gt(deltaPer, threshold);
      const bearishFvgCnd = lt(b.high, srcL2) && lt(srcC1, srcL2) && gt(-deltaPer, threshold);
      const css = cfg.colorImbalance;
      if (bullishFvgCnd) {
        const mid = (b.low + srcH2) / 2;
        const maxBox = box.new(i - 1, b.low, i + FVG_EXTEND, mid, css, void 0, void 0, void 0, void 0, css);
        const minBox = box.new(i - 1, mid, i + FVG_EXTEND, srcH2, css, void 0, void 0, void 0, void 0, css);
        bullishFvg.unshift([minBox, maxBox]);
      }
      if (bearishFvgCnd) {
        const mid = (b.high + srcL2) / 2;
        const maxBox = box.new(i - 1, b.high, i + FVG_EXTEND, mid, css, void 0, void 0, void 0, void 0, css);
        const minBox = box.new(i - 1, mid, i + FVG_EXTEND, srcL2, css, void 0, void 0, void 0, void 0, css);
        bearishFvg.unshift([maxBox, minBox]);
      }
      for (let k = 0; k < bullishFvg.length; k++) {
        const [bx, other] = bullishFvg[k];
        const bottom = box.get_bottom(bx);
        if (isNaN(bottom)) {
          bullishFvg.splice(k--, 1);
        } else if (lt(b.low, bottom)) {
          box.delete(bx);
          box.delete(other);
          bullishFvg.splice(k--, 1);
        }
      }
      for (let k = 0; k < bearishFvg.length; k++) {
        const [bx, other] = bearishFvg[k];
        const topPrice = box.get_top(bx);
        if (isNaN(topPrice)) {
          bearishFvg.splice(k--, 1);
        } else if (gt(b.high, topPrice)) {
          box.delete(bx);
          box.delete(other);
          bearishFvg.splice(k--, 1);
        }
      }
    }
    if (showPdhl) {
      if (i === 0) {
        highLine.value = line.new(NaN, NaN, NaN, NaN, "bar_time", "none", PDHL_CSS, "dotted");
        highLbl.value = label.new(
          NaN,
          NaN,
          previousDayHighLbl,
          "bar_time",
          "price",
          TRANSP_COLOR,
          "label_left",
          cfg.colorTextPrevHighLow,
          "small"
        );
        lowLine.value = line.new(NaN, NaN, NaN, NaN, "bar_time", "none", PDHL_CSS, "dotted");
        lowLbl.value = label.new(
          NaN,
          NaN,
          previousDayLowLbl,
          "bar_time",
          "price",
          TRANSP_COLOR,
          "label_left",
          cfg.colorTextPrevHighLow,
          "small"
        );
      }
      const h = pdh[i];
      const l = pdl[i];
      if (i > 0 && ne(h, pdh[i - 1])) {
        hyPrev = hyLast;
        hyLast = h;
      }
      if (eq(h, b.high)) {
        hxPrev = hxLast;
        hxLast = t;
      }
      if (i > 0 && ne(l, pdl[i - 1])) {
        lyPrev = lyLast;
        lyLast = l;
      }
      if (eq(l, b.low)) {
        lxPrev = lxLast;
        lxLast = t;
      }
      if (i === last) {
        const ext = t + (t - T(i - 1)) * 20;
        line.set_xy1(highLine.value, hxPrev, hyPrev);
        line.set_xy2(highLine.value, ext, hyPrev);
        label.set_xy(highLbl.value, ext, hyPrev);
        line.set_xy1(lowLine.value, lxPrev, lyPrev);
        line.set_xy2(lowLine.value, ext, lyPrev);
        label.set_xy(lowLbl.value, ext, lyPrev);
      }
    }
    if (i === 0) {
      premium.value = box.new(
        NaN,
        NaN,
        NaN,
        NaN,
        "transparent",
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(cfg.colorSupplyZone, 80))
      );
      premiumLbl.value = label.new(
        NaN,
        NaN,
        supplyLblTxt,
        "bar_index",
        "price",
        TRANSP_COLOR,
        "label_down",
        cfg.colorSupplyZone,
        "normal"
      );
      discount.value = box.new(
        NaN,
        NaN,
        NaN,
        NaN,
        "transparent",
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(cfg.colorDemandZone, 80))
      );
      discountLbl.value = label.new(
        NaN,
        NaN,
        demandLblTxt,
        "bar_index",
        "price",
        TRANSP_COLOR,
        "label_up",
        cfg.colorDemandZone,
        "normal"
      );
    }
    if (i === last && showSd) {
      const left = Math.max(topX, btmX);
      box.set_lefttop(premium.value, left, trailUp);
      box.set_rightbottom(premium.value, i, 0.95 * trailUp + 0.05 * trailDn);
      label.set_xy(premiumLbl.value, Math.trunc((left + i) / 2), trailUp);
      box.set_lefttop(discount.value, left, 0.95 * trailDn + 0.05 * trailUp);
      box.set_rightbottom(discount.value, i, trailDn);
      label.set_xy(discountLbl.value, Math.trunc((left + i) / 2), trailDn);
    }
  }
  setDrawingBar(null);
  const times = bars.map((b) => ({ time: b.time }));
  for (let k = 1; k <= FUTURE_BARS && n > 1; k++)
    times.push({ time: timeAfterLastBar(bars, k, chart) });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    ...drawingOutputs(times, ms ? "ms" : "s"),
    // alertcondition(bullishEngulfing, "Bullish Engulfing") / alertcondition(bearishEngulfing, "Bearish Engulfing")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags]),
    alertCalls
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Engulfing", message: "[CurrencyPair] [TimeFrame], Bullish candle engulfing previous candle" },
  { id: "alert1", title: "Bearish Engulfing", message: "[CurrencyPair] [TimeFrame], Bearish candle engulfing previous candle" }
];
var StrongDemandsSuppliesLiquidity = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  StrongDemandsSuppliesLiquidity,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
