import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/support-resistance-high-volume-boxes.ts
import { ta, Series, color, str, math, callsite } from "oakscriptjs";
var defaultInputs = {
  lookbackPeriod: 20,
  volLen: 2,
  boxWidth: 1
};
var inputConfig = [
  { id: "lookbackPeriod", type: "int", title: "Lookback Period", defval: 20, min: 1, group: "Settings" },
  {
    id: "volLen",
    type: "int",
    title: "Delta Volume Filter Length",
    defval: 2,
    group: "Settings",
    tooltip: "Higher input, will filter low volume boxes"
  },
  { id: "boxWidth", type: "float", title: "Adjust Box Width", defval: 1, min: 0, max: 1e3, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Support and Resistance (High Volume Boxes) [ChartPrime]",
  shortTitle: "SR Breaks and Retests [ChartPrime]",
  overlay: true
};
var GREEN = "#4CAF50";
var RED = "#FF5252";
var MAX_BOXES = 50;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function register(list, obj, max, onDelete) {
  list.push(obj);
  if (list.length > max + 5) {
    const removed = list.splice(0, list.length - max);
    if (onDelete)
      removed.forEach(onDelete);
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartFg = foregroundColorOf(chart);
  const n = bars.length;
  const lookback = Math.trunc(cfg.lookbackPeriod);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const vol = new Array(n);
  let isBuyVolume = true;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (gt(b.close, b.open))
      isBuyVolume = true;
    else if (lt(b.close, b.open))
      isBuyVolume = false;
    const v = b.volume ?? NaN;
    vol[i] = isBuyVolume ? 0 + v : 0 - v;
  }
  const volScaled = S(vol.map((v) => v / 2.5));
  const volHi = A(ta.highest(volScaled, cfg.volLen));
  const volLo = A(ta.lowest(volScaled, cfg.volLen));
  const closeSeries = new Series(bars, (b) => b.close);
  const pivotHigh = A(ta.pivothigh(closeSeries, lookback, lookback));
  const pivotLow = A(ta.pivotlow(closeSeries, lookback, lookback));
  const atr = A(ta.atr(bars, 200));
  const volHighest25 = callsite.highest();
  const volLowest25 = callsite.lowest();
  const brekoutResSite = callsite.crossover();
  const resHoldsSite = callsite.crossunder();
  const supHoldsSite = callsite.crossover();
  const brekoutSupSite = callsite.crossunder();
  const boxObjs = [];
  const labelObjs = [];
  const markers = [];
  let supportLevel = NaN, supportLevel1 = NaN, resistanceLevel = NaN, resistanceLevel1 = NaN;
  let sup = null;
  let res = null;
  let supColor = "transparent";
  let resColor = "transparent";
  let resIsSup = false, supIsRes = false;
  const live = (b) => b !== null && !b.deleted;
  const volText = (v) => "Vol: " + str.tostring(math.round(v, 2));
  const supGreen30 = String(color.new(GREEN, 30));
  const resRed30 = String(color.new(RED, 30));
  const red80 = String(color.new(RED, 80));
  const green80 = String(color.new(GREEN, 80));
  for (let i = 0; i < n; i++) {
    const { high, low } = bars[i];
    const v = vol[i];
    const withd = atr[i] * cfg.boxWidth;
    const prevSupportLevel = supportLevel;
    const prevResistanceLevel = resistanceLevel;
    if (!isNaN(pivotLow[i]) && gt(v, volHi[i])) {
      supportLevel = pivotLow[i];
      supportLevel1 = supportLevel - withd;
      supColor = String(color.from_gradient(v, 0, volHighest25(v, 25), null, supGreen30));
      sup = {
        left: i - lookback,
        top: supportLevel,
        right: i,
        bottom: supportLevel1,
        bgColor: supColor,
        borderColor: GREEN,
        borderStyle: "solid",
        text: volText(v),
        deleted: false
      };
      register(boxObjs, sup, MAX_BOXES, (o) => {
        o.deleted = true;
      });
    }
    if (!isNaN(pivotHigh[i]) && lt(v, volLo[i])) {
      resistanceLevel = pivotHigh[i];
      resistanceLevel1 = resistanceLevel + withd;
      resColor = String(color.from_gradient(v, volLowest25(v, 25), 0, resRed30, null));
      res = {
        left: i - lookback,
        top: resistanceLevel,
        right: i,
        bottom: resistanceLevel1,
        bgColor: resColor,
        borderColor: RED,
        borderStyle: "solid",
        text: volText(v),
        deleted: false
      };
      register(boxObjs, res, MAX_BOXES, (o) => {
        o.deleted = true;
      });
    }
    if (live(sup))
      sup.right = i + 1;
    if (live(res))
      res.right = i + 1;
    const brekoutRes = brekoutResSite(low, resistanceLevel1);
    const resHolds = resHoldsSite(high, resistanceLevel);
    const supHolds = supHoldsSite(low, supportLevel);
    const brekoutSup = brekoutSupSite(high, supportLevel1);
    if (brekoutSup && live(sup)) {
      sup.bgColor = red80;
      sup.borderColor = RED;
      sup.borderStyle = "dashed";
    }
    if (supHolds && live(sup)) {
      sup.bgColor = supColor;
      sup.borderColor = GREEN;
      sup.borderStyle = "solid";
    }
    if (brekoutRes && live(res)) {
      res.bgColor = green80;
      res.borderColor = GREEN;
      res.borderStyle = "dashed";
    }
    if (resHolds && live(res)) {
      res.bgColor = resColor;
      res.borderColor = RED;
      res.borderStyle = "solid";
    }
    const prevResIsSup = resIsSup;
    const prevSupIsRes = supIsRes;
    if (brekoutRes)
      resIsSup = true;
    else if (resHolds)
      resIsSup = false;
    if (brekoutSup)
      supIsRes = true;
    else if (supHolds)
      supIsRes = false;
    if (i > 0) {
      const t1 = bars[i - 1].time;
      const diamond = (id, position, col) => markers.push({
        time: t1,
        position,
        shape: "circle",
        color: "transparent",
        text: "\u25C6",
        textColor: col,
        size: "tiny",
        id
      });
      if (resHolds)
        diamond("char0", "aboveBar", "#e92929");
      if (supHolds)
        diamond("char1", "belowBar", "#20ca26");
      if (brekoutRes && prevResIsSup)
        diamond("char2", "belowBar", "#20ca26");
      if (brekoutSup && prevSupIsRes)
        diamond("char3", "aboveBar", "#e92929");
    }
    if (brekoutSup && !prevSupIsRes) {
      register(labelObjs, {
        x: i > 0 ? i - 1 : NaN,
        y: prevSupportLevel,
        text: "Break Sup",
        style: "label_down",
        color: "#7e1e1e"
      }, MAX_LABELS);
    }
    if (brekoutRes && !prevResIsSup) {
      register(labelObjs, {
        x: i > 0 ? i - 1 : NaN,
        y: prevResistanceLevel,
        text: "Break Res",
        style: "label_up",
        color: "#2b6d2d"
      }, MAX_LABELS);
    }
  }
  const interval = barInterval(bars);
  const tm = (x) => barTime(bars, x, interval);
  const boxes = [];
  for (const b of boxObjs) {
    if (isNaN(b.top) || isNaN(b.bottom) || b.left < 0)
      continue;
    const out = {
      time1: tm(b.left),
      price1: b.top,
      time2: tm(b.right),
      price2: b.bottom,
      bgColor: b.bgColor,
      borderColor: b.borderColor,
      borderWidth: 1,
      text: b.text,
      textColor: chartFg,
      textSize: "small"
    };
    if (b.borderStyle !== "solid")
      out.borderStyle = b.borderStyle;
    boxes.push(out);
  }
  const labels = [];
  for (const l of labelObjs) {
    if (isNaN(l.x) || isNaN(l.y))
      continue;
    labels.push({
      time: tm(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      style: l.style,
      textColor: chartFg,
      size: "small"
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    boxes,
    labels
  };
}
var SupportResistanceHighVolumeBoxes = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SupportResistanceHighVolumeBoxes,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
