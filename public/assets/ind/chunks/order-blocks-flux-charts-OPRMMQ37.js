import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/order-blocks-flux-charts.ts
import { ta, str, color, callsite, timeframe } from "oakscriptjs";
var defaultInputs = {
  showInvalidated: true,
  orderBlockVolumetricInfo: true,
  obEndMethod: "Wick",
  swingLength: 10,
  zoneCount: "Low",
  bullOrderBlockColor: "rgba(8, 153, 129, 0.5)",
  bearOrderBlockColor: "rgba(242, 54, 70, 0.5)",
  textColor: "rgba(255, 255, 255, 0.5)"
};
var inputConfig = [
  { id: "showInvalidated", type: "bool", title: "Show Historic Zones", defval: true, group: "General Configuration" },
  { id: "orderBlockVolumetricInfo", type: "bool", title: "Volumetric Info", defval: true, group: "General Configuration", inline: "EV" },
  { id: "obEndMethod", type: "string", title: "Zone Invalidation", defval: "Wick", options: ["Wick", "Close"], group: "General Configuration" },
  {
    id: "swingLength",
    type: "int",
    title: "Swing Length",
    defval: 10,
    min: 3,
    group: "General Configuration",
    tooltip: "Swing length is used when finding order block formations. Smaller values will result in finding smaller order blocks."
  },
  {
    id: "zoneCount",
    type: "string",
    title: "Zone Count",
    defval: "Low",
    options: ["High", "Medium", "Low", "One"],
    group: "General Configuration",
    tooltip: "Number of Order Block Zones to be rendered. Higher options will result in older Order Blocks shown."
  },
  { id: "bullOrderBlockColor", type: "color", title: "Bullish", defval: "rgba(8, 153, 129, 0.5)", inline: "obColor", group: "General Configuration" },
  { id: "bearOrderBlockColor", type: "color", title: "Bearish", defval: "rgba(242, 54, 70, 0.5)", inline: "obColor", group: "General Configuration" },
  { id: "textColor", type: "color", title: "Text Color", defval: "rgba(255, 255, 255, 0.5)", group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "Volumized Order Blocks | Flux Charts",
  shortTitle: "Volumized Order Blocks | Flux Charts",
  overlay: true
};
var MAX_DISTANCE_TO_LAST_BAR = 1750;
var MAX_ORDER_BLOCKS = 30;
var MAX_ATR_MULT = 3.5;
var OVERLAP_THRESHOLD_PERCENTAGE = 0;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (v) => isNaN(v) ? 0 : v;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const drawn = lastBarConfirmedOf(chart) ? last : last - 1;
  const len = Math.trunc(cfg.swingLength);
  const shown = cfg.zoneCount === "One" ? 1 : cfg.zoneCount === "Low" ? 3 : cfg.zoneCount === "Medium" ? 5 : 10;
  const wick = cfg.obEndMethod === "Wick";
  const ms = n > 0 && bars[0].time >= 1e12;
  const timeMs = (i) => ms ? bars[i].time : bars[i].time * 1e3;
  const vol = (i) => i >= 0 ? bars[i].volume ?? NaN : NaN;
  const atr = ta.atr(bars, 10).toArray().map((v) => v ?? NaN);
  const bullList = [];
  const bearList = [];
  const highestSite = callsite.highestByBar();
  const lowestSite = callsite.lowestByBar();
  let swingType = 0;
  let prevSwingType = NaN;
  let top = { x: NaN, y: NaN, crossed: false };
  let btm = { x: NaN, y: NaN, crossed: false };
  for (let i = 0; i <= drawn; i++) {
    if (!(i > last - MAX_DISTANCE_TO_LAST_BAR))
      continue;
    const b = bars[i];
    const upper = highestSite(i, b.high, len);
    const lower = lowestSite(i, b.low, len);
    const highBack = i >= len ? bars[i - len].high : NaN;
    const lowBack = i >= len ? bars[i - len].low : NaN;
    swingType = gt(highBack, upper) ? 0 : lt(lowBack, lower) ? 1 : swingType;
    if (swingType === 0 && !isNaN(prevSwingType) && prevSwingType !== 0)
      top = { x: i - len, y: highBack, crossed: false };
    if (swingType === 1 && !isNaN(prevSwingType) && prevSwingType !== 1)
      btm = { x: i - len, y: lowBack, crossed: false };
    prevSwingType = swingType;
    for (let k = bullList.length - 1; k >= 0; k--) {
      const ob = bullList[k];
      if (!ob.breaker) {
        if (lt(wick ? b.low : Math.min(b.open, b.close), ob.bottom)) {
          ob.breaker = true;
          ob.breakTime = timeMs(i);
          ob.bbVolume = vol(i);
        }
      } else if (gt(b.high, ob.top)) {
        bullList.splice(k, 1);
      }
    }
    if (gt(b.close, top.y) && !top.crossed) {
      top.crossed = true;
      let boxBtm = bars[i - 1].high;
      let boxTop = bars[i - 1].low;
      let boxLoc = timeMs(i - 1);
      for (let j = 1; j <= i - top.x - 1; j++) {
        const p = bars[i - j];
        boxBtm = Math.min(p.low, boxBtm);
        if (eq(boxBtm, p.low)) {
          boxTop = p.high;
          boxLoc = timeMs(i - j);
        }
      }
      const info = {
        top: boxTop,
        bottom: boxBtm,
        obVolume: vol(i) + vol(i - 1) + vol(i - 2),
        obType: "Bull",
        startTime: boxLoc,
        bbVolume: NaN,
        obLowVolume: vol(i - 2),
        obHighVolume: vol(i) + vol(i - 1),
        breaker: false,
        breakTime: NaN,
        disabled: false,
        combined: false
      };
      if (le(Math.abs(info.top - info.bottom), atr[i] * MAX_ATR_MULT)) {
        bullList.unshift(info);
        if (bullList.length > MAX_ORDER_BLOCKS)
          bullList.pop();
      }
    }
    for (let k = bearList.length - 1; k >= 0; k--) {
      const ob = bearList[k];
      if (!ob.breaker) {
        if (gt(wick ? b.high : Math.max(b.open, b.close), ob.top)) {
          ob.breaker = true;
          ob.breakTime = timeMs(i);
          ob.bbVolume = vol(i);
        }
      } else if (lt(b.low, ob.bottom)) {
        bearList.splice(k, 1);
      }
    }
    if (lt(b.close, btm.y) && !btm.crossed) {
      btm.crossed = true;
      let boxBtm = bars[i - 1].low;
      let boxTop = bars[i - 1].high;
      let boxLoc = timeMs(i - 1);
      for (let j = 1; j <= i - btm.x - 1; j++) {
        const p = bars[i - j];
        boxTop = Math.max(p.high, boxTop);
        if (eq(boxTop, p.high)) {
          boxBtm = p.low;
          boxLoc = timeMs(i - j);
        }
      }
      const info = {
        top: boxTop,
        bottom: boxBtm,
        obVolume: vol(i) + vol(i - 1) + vol(i - 2),
        obType: "Bear",
        startTime: boxLoc,
        bbVolume: NaN,
        obLowVolume: vol(i) + vol(i - 1),
        obHighVolume: vol(i - 2),
        breaker: false,
        breakTime: NaN,
        disabled: false,
        combined: false
      };
      if (le(Math.abs(info.top - info.bottom), atr[i] * MAX_ATR_MULT)) {
        bearList.unshift(info);
        if (bearList.length > MAX_ORDER_BLOCKS)
          bearList.pop();
      }
    }
  }
  const boxes = [];
  const lines = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    lines
  });
  if (drawn < 0)
    return result();
  const time = timeMs(drawn);
  const all = [];
  for (let j = 0; j <= Math.min(bullList.length - 1, shown - 1); j++)
    all.unshift({ ...bullList[j] });
  for (let j = 0; j <= Math.min(bearList.length - 1, shown - 1); j++)
    all.unshift({ ...bearList[j] });
  const endOf = (o) => isNaN(o.breakTime) ? time + 1 : o.breakTime;
  const areaOf = (o) => {
    const xa1 = o.startTime;
    const xa2 = endOf(o);
    const edge1 = Math.sqrt((xa2 - xa1) * (xa2 - xa1));
    const edge2 = Math.sqrt((o.bottom - o.top) * (o.bottom - o.top));
    return edge1 * edge2;
  };
  const touch = (a, b) => {
    const intersection = Math.max(0, Math.min(endOf(a), endOf(b)) - Math.max(a.startTime, b.startTime)) * Math.max(0, Math.min(a.top, b.top) - Math.max(a.bottom, b.bottom));
    const union = areaOf(a) + areaOf(b) - intersection;
    return gt(intersection / union * 100, OVERLAP_THRESHOLD_PERCENTAGE);
  };
  if (all.length > 0) {
    let lastCombinations = 999;
    while (lastCombinations > 0) {
      lastCombinations = 0;
      const endI = all.length - 1;
      for (let i = 0; i <= endI; i++) {
        const ob1 = all[i];
        const endJ = all.length - 1;
        for (let j = 0; j <= endJ; j++) {
          const ob2 = all[j];
          if (i === j)
            continue;
          if (ob1.disabled || ob2.disabled)
            continue;
          if (ob1.obType !== ob2.obType)
            continue;
          if (touch(ob1, ob2)) {
            ob1.disabled = true;
            ob2.disabled = true;
            const breakTime = Math.max(nz(ob1.breakTime), nz(ob2.breakTime));
            all.unshift({
              top: Math.max(ob1.top, ob2.top),
              bottom: Math.min(ob1.bottom, ob2.bottom),
              obVolume: ob1.obVolume + ob2.obVolume,
              obType: ob1.obType,
              startTime: Math.min(ob1.startTime, ob2.startTime),
              breakTime: breakTime === 0 ? NaN : breakTime,
              obLowVolume: ob1.obLowVolume + ob2.obLowVolume,
              obHighVolume: ob1.obHighVolume + ob2.obHighVolume,
              bbVolume: nz(ob1.bbVolume) + nz(ob2.bbVolume),
              breaker: ob1.breaker || ob2.breaker,
              disabled: false,
              combined: true
            });
            lastCombinations += 1;
          }
        }
      }
    }
  }
  const chartTf = chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1");
  let tfText = chartTf;
  if (chartTf !== "" && !/[DWSM]/.test(chartTf)) {
    const seconds = timeframe.in_seconds(chartTf);
    if (seconds >= 3600) {
      const hourCount = Math.trunc(seconds / 3600);
      tfText = `${hourCount} Hour${hourCount > 1 ? "s" : ""}`;
    } else {
      tfText = `${chartTf} Min`;
    }
  }
  const interval = barInterval(bars);
  const intervalMs = ms ? interval : interval * 1e3;
  const barOf = (t) => {
    if (t > timeMs(last))
      return barTime(bars, last + Math.floor((t - timeMs(last)) / intervalMs), interval);
    let lo = 0;
    let hi = last;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (timeMs(mid) >= t)
        hi = mid;
      else
        lo = mid + 1;
    }
    return bars[lo].time;
  };
  const withTransparency = (c, x) => String(color.new(c, color.t(c) * x));
  const obBox = (bg, x1, y1, x2, y2, text) => ({
    time1: barOf(x1),
    price1: y1,
    time2: barOf(x2),
    price2: y2,
    bgColor: bg,
    borderColor: "#00000000",
    text,
    textColor: cfg.textColor,
    textSize: "normal",
    textHAlign: "center"
  });
  for (const info of all) {
    if (info.disabled)
      continue;
    if (!cfg.showInvalidated && info.breaker)
      continue;
    const orderColor = info.obType === "Bull" ? cfg.bullOrderBlockColor : cfg.bearOrderBlockColor;
    const zoneSize = isNaN(info.breakTime) ? time + 1 - info.startTime : info.breakTime - info.startTime;
    const startX = info.startTime;
    const maxEndX = info.startTime + zoneSize / 3;
    const endX = info.startTime + zoneSize;
    const mid = (info.bottom + info.top) / 2;
    const percentage = Math.trunc(Math.min(info.obHighVolume, info.obLowVolume) / Math.max(info.obHighVolume, info.obLowVolume) * 100);
    const text = (cfg.orderBlockVolumetricInfo ? `${str.tostring(info.obVolume, "volume")} (${str.tostring(percentage)}%)
` : "") + `${tfText} OB`;
    boxes.push(obBox(withTransparency(orderColor, info.combined ? 1.1 : 1.5), startX, info.top, endX, info.bottom, ""));
    boxes.push(obBox(withTransparency("#FFFFFF00", 1), maxEndX, info.top, endX, info.bottom, text));
    if (cfg.orderBlockVolumetricInfo) {
      const curEndXHigh = Math.ceil(info.obHighVolume / info.obVolume * (maxEndX - startX) + startX);
      const curEndXLow = Math.ceil(info.obLowVolume / info.obVolume * (maxEndX - startX) + startX);
      boxes.push(obBox(withTransparency(cfg.bullOrderBlockColor, 1), startX, info.top, curEndXHigh, mid, ""));
      boxes.push(obBox(withTransparency(cfg.bearOrderBlockColor, 1), startX, info.bottom, curEndXLow, mid, ""));
      lines.push({ time1: barOf(startX), price1: mid, time2: barOf(maxEndX), price2: mid, color: cfg.textColor, width: 1, style: "dashed" });
      lines.push({ time1: barOf(maxEndX), price1: info.top, time2: barOf(maxEndX), price2: info.bottom, color: cfg.textColor, width: 1 });
    }
  }
  return result();
}
var OrderBlocksFluxCharts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  OrderBlocksFluxCharts,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
