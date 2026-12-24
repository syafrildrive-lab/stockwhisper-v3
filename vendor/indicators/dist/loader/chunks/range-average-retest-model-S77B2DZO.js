import {
  lastBarConfirmedOf,
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/range-average-retest-model.ts
import {
  ta,
  Series,
  math,
  line,
  box,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  pivotLength: 20,
  areaSelectionMode: "BOTH",
  areaThresholdMultiplier: 4,
  maximumDistanceFromArea: 200,
  minimumDistanceFromArea: 10,
  takeProfitMultiplier: 8,
  stopLossMultiplier: 4,
  showAreas: true,
  bullAreaColor: "#089981",
  bearAreaColor: "#F23645",
  showAverage: true,
  bullAvgColor: "#089981",
  bearAvgColor: "#F23645",
  showTPAreas: true,
  takeProfitColor: "rgba(8, 153, 129, 0.25)",
  showSLAreas: true,
  stopLossColor: "rgba(242, 54, 69, 0.25)",
  overlappingTrades: false
};
var SHOW_AREAS_TIP = "Activate/deactivate areas, select colours for bullish and bearish areas.";
var inputConfig = [
  {
    id: "pivotLength",
    type: "int",
    title: "Pivot Length",
    defval: 20,
    min: 1,
    group: "SWINGS",
    tooltip: "How many bars are used to confirm a turn. The larger this parameter is, the larger and fewer swing areas will be detected."
  },
  {
    id: "areaSelectionMode",
    type: "string",
    title: "Selection Mode",
    defval: "BOTH",
    options: ["BULLISH", "BEARISH", "BOTH"],
    group: "SWINGS",
    tooltip: "Swing area detection mode, detect only bullish swings, only bearish swings or both."
  },
  {
    id: "areaThresholdMultiplier",
    type: "float",
    title: "Threshold",
    defval: 4,
    step: 0.25,
    group: "SWINGS",
    tooltip: "Swing area comparator. This threshold is multiplied by a measure of volatility (average true range over the last 200 bars), for a new swing area to be detected it must have an average level that is sufficiently distant from the average level of any untouched swing area, this parameter controls that distance."
  },
  { id: "maximumDistanceFromArea", type: "int", title: "Maximum distance", defval: 200, group: "TRADES", tooltip: "Maximum distance allowed between a swing area and a trade" },
  { id: "minimumDistanceFromArea", type: "int", title: "Minimum distance", defval: 10, group: "TRADES", tooltip: "Minimum distance allowed between a swing area and a trade" },
  {
    id: "takeProfitMultiplier",
    type: "float",
    title: "Take profit",
    defval: 8,
    group: "TRADES",
    tooltip: "The size of the take profit - this threshold is multiplied by a measure of volatility (the average true range over the last 200 bars)."
  },
  {
    id: "stopLossMultiplier",
    type: "float",
    title: "Stop loss",
    defval: 4,
    group: "TRADES",
    tooltip: "The size of the stop-loss: this threshold is multiplied by a measure of volatility (the average true range over the last 200 bars)."
  },
  { id: "showAreas", type: "bool", title: "Show Ranges", defval: true, group: "STYLE", inline: "1", tooltip: SHOW_AREAS_TIP },
  { id: "bullAreaColor", type: "color", title: "", defval: "#089981", group: "STYLE", inline: "1" },
  { id: "bearAreaColor", type: "color", title: "", defval: "#F23645", group: "STYLE", inline: "1" },
  { id: "showAverage", type: "bool", title: "Show Average", defval: true, group: "STYLE", inline: "2", tooltip: SHOW_AREAS_TIP },
  { id: "bullAvgColor", type: "color", title: "", defval: "#089981", group: "STYLE", inline: "2" },
  { id: "bearAvgColor", type: "color", title: "", defval: "#F23645", group: "STYLE", inline: "2" },
  { id: "showTPAreas", type: "bool", title: "Show TP Areas", defval: true, group: "STYLE", inline: "3", tooltip: SHOW_AREAS_TIP },
  { id: "takeProfitColor", type: "color", title: "", defval: "rgba(8, 153, 129, 0.25)", group: "STYLE", inline: "3" },
  { id: "showSLAreas", type: "bool", title: "Show SL Areas", defval: true, group: "STYLE", inline: "4", tooltip: SHOW_AREAS_TIP },
  { id: "stopLossColor", type: "color", title: "", defval: "rgba(242, 54, 69, 0.25)", group: "STYLE", inline: "4" },
  { id: "overlappingTrades", type: "bool", title: "Overlap trades", defval: false, group: "STYLE", tooltip: "Activate/deactivate overlapping trades." }
];
var plotConfig = [];
var metadata = {
  title: "Range Average Retest Model [LuxAlgo]",
  shortTitle: "LuxAlgo - Range Average Retest Model",
  overlay: true
};
var MAX_OBJECTS = 500;
var ARRAY_MAX_SIZE = 165;
var BULLISH_LEG = 1;
var BEARISH_LEG = 0;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => b - a >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = cfg.pivotLength;
  const mintick = mintickOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const ms = n > 0 && bars[0].time >= 1e12;
  const timeMs = (i) => ms ? bars[i].time : bars[i].time * 1e3;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const fastAtr = A(ta.atr(bars, 20));
  const slowAtr = A(ta.atr(bars, 200));
  const highest = A(ta.highest(new Series(bars, (b) => b.high), len));
  const lowest = A(ta.lowest(new Series(bars, (b) => b.low), len));
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS });
  const areas = [];
  const trades = [];
  let leg = 0;
  let prevLeg = NaN;
  let bearSiteLast = NaN;
  let bullSiteLast = NaN;
  const drawBar = lastConfirmed ? n - 1 : n - 2;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = timeMs(i);
    const vol = i < 200 ? fastAtr[i] : slowAtr[i];
    const areaThreshold = cfg.areaThresholdMultiplier * vol;
    const takeProfit = cfg.takeProfitMultiplier * vol;
    const stopLoss = cfg.stopLossMultiplier * vol;
    const legIndex = i >= len ? i - len : NaN;
    const legHigh = i >= len ? bars[i - len].high : NaN;
    const legLow = i >= len ? bars[i - len].low : NaN;
    const legTime = i >= len ? timeMs(i - len) : NaN;
    if (gt(legHigh, highest[i]))
      leg = BEARISH_LEG;
    else if (lt(legLow, lowest[i]))
      leg = BULLISH_LEG;
    const confirmed = i < n - 1 || lastConfirmed;
    if (confirmed) {
      const crossOver = (level) => i > 0 && lt(bars[i - 1].close, level) && gt(b.close, level);
      const crossUnder = (level) => i > 0 && gt(bars[i - 1].close, level) && lt(b.close, level);
      const updateAreaValues = (a, high, low) => {
        if (!Number.isNaN(high))
          a.areaHigh = high;
        if (!Number.isNaN(low))
          a.areaLow = low;
      };
      const createNewArea = (high, low, areaColor) => {
        const a = {
          startTime: legTime,
          endTime: NaN,
          endIndex: NaN,
          areaHigh: NaN,
          areaLow: NaN,
          averagePrice: NaN,
          areaColor,
          touched: false
        };
        updateAreaValues(a, high, low);
        if (areas.length >= ARRAY_MAX_SIZE)
          areas.shift();
        areas.push(a);
      };
      const validAveragePrice = (avg) => {
        const size = areas.length;
        for (let k = 0; k < size; k++) {
          const a = areas[k];
          if (k < size - 1 && !a.touched && i - a.endIndex <= cfg.maximumDistanceFromArea) {
            if (le(Math.abs(a.averagePrice - avg), areaThreshold))
              return false;
          }
        }
        return true;
      };
      const updateLastArea = (high, low) => {
        if (areas.length > 0) {
          const a = areas[areas.length - 1];
          updateAreaValues(a, high, low);
          a.endIndex = legIndex;
          a.endTime = legTime;
          a.averagePrice = math.round_to_mintick(0.5 * (a.areaHigh + a.areaLow), mintick);
          if (!validAveragePrice(a.averagePrice))
            areas.pop();
        }
      };
      const newLeg = !Number.isNaN(prevLeg) && leg - prevLeg !== 0;
      prevLeg = leg;
      if (newLeg) {
        const bearish = !Number.isNaN(bearSiteLast) && leg - bearSiteLast === -1;
        bearSiteLast = leg;
        if (bearish) {
          if (cfg.areaSelectionMode === "BULLISH")
            updateLastArea(legHigh, NaN);
          else if (cfg.areaSelectionMode === "BEARISH")
            createNewArea(legHigh, NaN, cfg.bearAreaColor);
          else {
            updateLastArea(legHigh, NaN);
            createNewArea(legHigh, NaN, cfg.bearAreaColor);
          }
        }
        const bullish = !Number.isNaN(bullSiteLast) && leg - bullSiteLast === 1;
        bullSiteLast = leg;
        if (bullish) {
          if (cfg.areaSelectionMode === "BULLISH")
            createNewArea(NaN, legLow, cfg.bullAreaColor);
          else if (cfg.areaSelectionMode === "BEARISH")
            updateLastArea(NaN, legLow);
          else {
            updateLastArea(NaN, legLow);
            createNewArea(NaN, legLow, cfg.bullAreaColor);
          }
        }
      }
      const reach = (a) => {
        const openTrade = trades.length > 0 ? trades[trades.length - 1].openTrade : false;
        const disabled = !cfg.overlappingTrades && openTrade;
        const distance = i - a.endIndex;
        if (distance <= cfg.maximumDistanceFromArea && distance >= cfg.minimumDistanceFromArea && i > 20 && !disabled) {
          return crossOver(a.averagePrice) || crossUnder(a.averagePrice);
        }
        return false;
      };
      const pushTrade = (tr) => {
        if (trades.length >= ARRAY_MAX_SIZE)
          trades.shift();
        trades.push(tr);
      };
      for (const a of areas) {
        if (!a.touched && reach(a)) {
          a.touched = true;
          if (crossOver(a.averagePrice)) {
            pushTrade({
              entry: a.averagePrice,
              top: a.averagePrice + stopLoss,
              bottom: Math.max(a.averagePrice - takeProfit, 0),
              topColor: cfg.stopLossColor,
              bottomColor: cfg.takeProfitColor,
              startTime: t,
              endTime: t,
              startLineTime: a.startTime,
              tradeColor: cfg.bearAvgColor,
              openTrade: true,
              dir: -1
            });
          }
          if (crossUnder(a.averagePrice)) {
            pushTrade({
              entry: a.averagePrice,
              top: a.averagePrice + takeProfit,
              bottom: Math.max(a.averagePrice - stopLoss, 0),
              topColor: cfg.takeProfitColor,
              bottomColor: cfg.stopLossColor,
              startTime: t,
              endTime: t,
              startLineTime: a.startTime,
              tradeColor: cfg.bullAvgColor,
              openTrade: true,
              dir: 1
            });
          }
        }
      }
      for (const tr of trades) {
        if (tr.openTrade && (gt(b.high, tr.top) || lt(b.low, tr.bottom))) {
          tr.endTime = t;
          tr.openTrade = false;
        }
      }
    }
    if (i === drawBar) {
      if (cfg.showAreas) {
        for (const a of areas) {
          if (a.touched) {
            line.new(a.startTime, a.areaHigh, a.endTime, a.areaHigh, "bar_time", void 0, a.areaColor);
            line.new(a.startTime, a.areaLow, a.endTime, a.areaLow, "bar_time", void 0, a.areaColor);
          }
        }
      }
      if (cfg.showTPAreas || cfg.showSLAreas) {
        for (const tr of trades) {
          const right = tr.openTrade ? t : tr.endTime;
          if (tr.dir === 1 && cfg.showTPAreas || tr.dir === -1 && cfg.showSLAreas) {
            box.new(tr.startTime, tr.top, right, tr.entry, "transparent", void 0, void 0, void 0, "bar_time", tr.topColor);
          }
          if (tr.dir === 1 && cfg.showSLAreas || tr.dir === -1 && cfg.showTPAreas) {
            box.new(tr.startTime, tr.entry, right, tr.bottom, "transparent", void 0, void 0, void 0, "bar_time", tr.bottomColor);
          }
          if (cfg.showAverage) {
            line.new(tr.startLineTime, tr.entry, right, tr.entry, "bar_time", void 0, tr.tradeColor, "dashed");
          }
        }
      }
    }
  }
  setDrawingBar(null);
  const byTime = /* @__PURE__ */ new Map();
  for (let i = 0; i < n; i++)
    byTime.set(timeMs(i), bars[i].time);
  const T = (x) => byTime.get(x) ?? (ms ? x : x / 1e3);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: line.all().filter((l) => !Number.isNaN(l.y1) && !Number.isNaN(l.x1) && !Number.isNaN(l.x2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      ...l.style === "dashed" ? { style: "dashed" } : {}
    })),
    boxes: box.all().map((bx) => ({
      time1: T(bx.left),
      price1: bx.top,
      time2: T(bx.right),
      price2: bx.bottom,
      bgColor: String(bx.bgcolor),
      borderColor: "transparent"
    }))
  };
}
var RangeAverageRetestModel = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RangeAverageRetestModel,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
