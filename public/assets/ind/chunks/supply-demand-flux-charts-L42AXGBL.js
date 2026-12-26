import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/supply-demand-flux-charts.ts
import { ta, color, timeframe, Series } from "oakscriptjs";
var defaultInputs = {
  maxDistanceString: "Normal",
  sdEndMethod: "Close",
  retestsEnabled: true,
  breaksEnabled: false,
  showInvalidated: true,
  bullSDZoneColor: "rgba(8, 153, 129, 0.5)",
  bearSDZoneColor: "rgba(242, 54, 70, 0.5)",
  timeframe1Enabled: true,
  timeframe1: "",
  timeframe2Enabled: false,
  timeframe2: "15",
  timeframe3Enabled: false,
  timeframe3: "30",
  textColor: "rgba(255, 255, 255, 0.8)"
};
var inputConfig = [
  { id: "maxDistanceString", type: "string", title: "Max Distance To Last Bar", defval: "Normal", options: ["High", "Normal", "Low"], group: "General Configuration" },
  { id: "sdEndMethod", type: "string", title: "Zone Invalidation", defval: "Close", options: ["Wick", "Close"], group: "General Configuration" },
  { id: "retestsEnabled", type: "bool", title: "Retests", defval: true, inline: "rb", group: "General Configuration" },
  { id: "breaksEnabled", type: "bool", title: "Breaks", defval: false, inline: "rb", group: "General Configuration" },
  { id: "showInvalidated", type: "bool", title: "Show Historic Zones", defval: true, group: "General Configuration" },
  { id: "bullSDZoneColor", type: "color", title: "Demand", defval: "rgba(8, 153, 129, 0.5)", inline: "sdColor", group: "General Configuration" },
  { id: "bearSDZoneColor", type: "color", title: "Supply", defval: "rgba(242, 54, 70, 0.5)", inline: "sdColor", group: "General Configuration" },
  { id: "timeframe1Enabled", type: "bool", title: "", defval: true, group: "Timeframes", inline: "timeframe1" },
  { id: "timeframe1", type: "timeframe", title: "", defval: "", group: "Timeframes", inline: "timeframe1" },
  { id: "timeframe2Enabled", type: "bool", title: "", defval: false, group: "Timeframes", inline: "timeframe2" },
  { id: "timeframe2", type: "timeframe", title: "", defval: "15", group: "Timeframes", inline: "timeframe2" },
  { id: "timeframe3Enabled", type: "bool", title: "", defval: false, group: "Timeframes", inline: "timeframe3" },
  { id: "timeframe3", type: "timeframe", title: "", defval: "30", group: "Timeframes", inline: "timeframe3" },
  { id: "textColor", type: "color", title: "Text Color", defval: "rgba(255, 255, 255, 0.8)", group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "Supply & Demand (MTF) | Flux Charts",
  shortTitle: "Supply and Demand (MTF) | Flux Charts",
  overlay: true
};
var MAX_LABELS = 500;
var OVERLAP_THRESHOLD_PERCENTAGE = 0;
var MAX_SD_ZONES = 30;
var MIN_ZONE_SIZE = 10;
var RETEST_COOLDOWN = 5;
var MIN_DISTANCE_BETWEEN_ZONES = 5;
var MAX_ZONE_SIZE_ATR = 1.5;
var MOMENTUM_BODY_MULT = 0.5;
var MOMENTUM_COUNT = 4;
var MOMENTUM_SPAN = 4;
var ZONES_PER_SIDE = 30;
var BLUE = "#2962FF";
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var nz = (v) => isNaN(v) ? 0 : v;
var timeMsOf = (bars) => {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return (i) => ms ? bars[i].time : bars[i].time * 1e3;
};
function findZones(bars, maxDistance, wick, each) {
  const n = bars.length;
  const last = n - 1;
  const timeMs = timeMsOf(bars);
  const arr = (s) => s.toArray().map((v) => v ?? NaN);
  const atr = arr(ta.atr(bars, 20));
  const bodySize = bars.map((b) => Math.abs(b.close - b.open));
  const averageBodySize = arr(ta.sma(Series.fromArray(bars, bodySize), 20));
  const lists = { demand: [], supply: [] };
  let lastDemandZone = 0;
  let lastSupplyZone = 0;
  const clamp = (z, i) => {
    const size = z.top - z.bottom;
    if (gt(size, atr[i] * MAX_ZONE_SIZE_ATR)) {
      const diff = size - atr[i] * MAX_ZONE_SIZE_ATR;
      z.top -= diff / 2;
      z.bottom += diff / 2;
    }
  };
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (i > last - maxDistance) {
      let bullish = 0;
      let bearish = 0;
      for (let k = 0; k < MOMENTUM_SPAN; k++) {
        if (i - k < 0)
          continue;
        if (ge(bodySize[i - k], averageBodySize[i] * MOMENTUM_BODY_MULT)) {
          if (gt(bars[i - k].close, bars[i - k].open))
            bullish += 1;
          else
            bearish += 1;
        }
      }
      const back = i - (MOMENTUM_SPAN + 1);
      const newZone = (sdType) => {
        const z = {
          top: back >= 0 ? bars[back].high : NaN,
          bottom: back >= 0 ? bars[back].low : NaN,
          sdType,
          startTime: back >= 0 ? timeMs(back) : NaN,
          breakTime: NaN,
          guid: back >= 0 ? timeMs(back) : NaN,
          timeframeStr: "",
          disabled: false,
          combinedTimeframesStr: null,
          combined: false
        };
        clamp(z, i);
        return z;
      };
      if (bullish >= MOMENTUM_COUNT && i - lastDemandZone > MIN_DISTANCE_BETWEEN_ZONES) {
        lastDemandZone = i;
        lists.demand.unshift(newZone("Demand"));
        if (lists.demand.length > MAX_SD_ZONES)
          lists.demand.pop();
      }
      if (bearish >= MOMENTUM_COUNT && i - lastSupplyZone > MIN_DISTANCE_BETWEEN_ZONES) {
        lastSupplyZone = i;
        lists.supply.unshift(newZone("Supply"));
        if (lists.supply.length > MAX_SD_ZONES)
          lists.supply.pop();
      }
      for (const z of lists.demand) {
        if (isNaN(z.breakTime) && lt(wick ? b.low : Math.min(b.open, b.close), z.bottom))
          z.breakTime = timeMs(i);
      }
      for (const z of lists.supply) {
        if (isNaN(z.breakTime) && gt(wick ? b.high : Math.max(b.open, b.close), z.top))
          z.breakTime = timeMs(i);
      }
    }
    each(i, lists, atr[i]);
  }
}
function nextBarTime(bars) {
  const n = bars.length;
  const ms = bars[0].time >= 1e12;
  const unit = ms ? 1 : 1e3;
  const DAY = 864e5;
  const t = (i) => bars[i].time * unit;
  const dayOf = (x) => Math.floor(x / DAY) * DAY;
  const weekend = (x) => [0, 6].includes(new Date(x).getUTCDay());
  const plain = barTime(bars, n) * unit;
  if (bars.some((b) => weekend(b.time * unit)))
    return plain / unit;
  const nextWeekday = (day) => {
    let d = day + DAY;
    while (weekend(d))
      d += DAY;
    return d;
  };
  const tLast = t(n - 1);
  if (barInterval(bars) * unit >= DAY)
    return nextWeekday(dayOf(tLast)) / unit;
  let d0 = n - 1;
  while (d0 > 0 && dayOf(t(d0 - 1)) === dayOf(tLast))
    d0--;
  if (d0 === 0)
    return plain / unit;
  let p0 = d0 - 1;
  while (p0 > 0 && dayOf(t(p0 - 1)) === dayOf(t(d0 - 1)))
    p0--;
  if (tLast - dayOf(tLast) < t(d0 - 1) - dayOf(t(d0 - 1)))
    return plain / unit;
  return (nextWeekday(dayOf(tLast)) + (t(p0) - dayOf(t(p0)))) / unit;
}
function higherTimeframeLists(bars, tf, maxDistance, wick, context) {
  const n = bars.length;
  const exchange = securityBars(bars, tf, context);
  const starts = exchange ? exchange.starts : periodStarts(bars, tf);
  const htf = exchange ? exchange.htf : [];
  const group = exchange ? exchange.group : [];
  if (!exchange)
    bars.forEach((b, i) => {
      if (i === 0 || starts[i] !== starts[i - 1]) {
        htf.push({ time: starts[i], open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume ?? NaN });
      } else {
        const cur = htf[htf.length - 1];
        cur.high = Math.max(cur.high, b.high);
        cur.low = Math.min(cur.low, b.low);
        cur.close = b.close;
        cur.volume = (cur.volume ?? NaN) + (b.volume ?? NaN);
      }
      group.push(htf.length - 1);
    });
  const snapshots = [];
  const copy = (z) => ({ ...z });
  findZones(htf, maxDistance, wick, (_, lists) => snapshots.push({ demand: lists.demand.map(copy), supply: lists.supply.map(copy) }));
  if (exchange)
    return exchange.latest.map((k) => k >= 0 ? snapshots[k] : null);
  const lastCompletes = n > 0 && periodStarts([...bars.slice(Math.max(0, n - 3e3)), { time: nextBarTime(bars) }], tf).pop() !== starts[n - 1];
  return group.map((g, i) => {
    const complete = i < n - 1 ? group[i + 1] !== g : lastCompletes;
    const k = complete ? g : g - 1;
    return k >= 0 ? snapshots[k] : null;
  });
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const boxes = [];
  const lines = [];
  const flags = [0, 1, 2, 3].map(() => new Array(n).fill(false));
  const result = (labels) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    lines,
    labels,
    alerts: alertStates(alertConditions, bars, flags)
  });
  if (n === 0)
    return result([]);
  const timeMs = timeMsOf(bars);
  const maxDistance = cfg.maxDistanceString === "Low" ? 150 : cfg.maxDistanceString === "Normal" ? 500 : 1250;
  const wick = cfg.sdEndMethod === "Wick";
  const chartTf = chartTimeframe(bars, chart);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const secondsOf = (tf) => tf.trim() === "" ? chartSeconds : timeframe.in_seconds(tf);
  const chartPeriod = chartTf.replace(/^1([DWM])$/, "$1");
  const formatTimeframe = (tf) => {
    const t = tf === "" ? chartPeriod : tf;
    if (/[DWSM]/.test(t))
      return t;
    const seconds = timeframe.in_seconds(t);
    if (seconds >= 3600) {
      const hourCount = Math.trunc(seconds / 3600);
      return `${hourCount} Hour${hourCount > 1 ? "s" : ""}`;
    }
    return `${t} Min`;
  };
  const tfs = [
    { tf: cfg.timeframe1, enabled: cfg.timeframe1Enabled },
    { tf: cfg.timeframe2, enabled: cfg.timeframe2Enabled },
    { tf: cfg.timeframe3, enabled: cfg.timeframe3Enabled }
  ];
  for (let a = 0; a < tfs.length; a++) {
    for (let c = 0; c < tfs.length; c++) {
      if (a !== c && tfs[a].enabled && tfs[c].enabled && secondsOf(tfs[a].tf) === secondsOf(tfs[c].tf))
        tfs[a].enabled = false;
    }
  }
  const higher = tfs.map(({ tf, enabled }) => {
    if (!enabled || secondsOf(tf) === chartSeconds)
      return null;
    if (secondsOf(tf) < chartSeconds) {
      throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
    }
    return higherTimeframeLists(bars, tf, maxDistance, wick, chart);
  });
  const scriptLabels = [];
  const newLabel = (i, price, style, col, text) => {
    const l = { data: { time: bars[i].time, price, text, style, color: col, textColor: WHITE, size: "small" }, alive: true };
    scriptLabels.push(l);
    const alive = scriptLabels.filter((x) => x.alive);
    if (alive.length > MAX_LABELS + 5)
      alive.slice(0, alive.length - MAX_LABELS).forEach((x) => {
        x.alive = false;
      });
    return l;
  };
  const retestLabels = /* @__PURE__ */ new Map();
  const breakLabels = /* @__PURE__ */ new Map();
  const interval = barInterval(bars);
  const intervalMs = bars[0].time >= 1e12 ? interval : interval * 1e3;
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
  const oldestBarTime = last - maxDistance >= 0 ? timeMs(last - maxDistance) : NaN;
  let lastRetestIndexSupply = 0;
  let lastRetestIndexDemand = 0;
  let allZones = [];
  const lastClosed = lastBarConfirmedOf(chart) ? last : last - 1;
  findZones(bars, maxDistance, wick, (i, own, atr) => {
    if (!(i > last - maxDistance) || i > lastClosed)
      return;
    const time = timeMs(i);
    const endOf = (z) => isNaN(z.breakTime) ? time + 1 : z.breakTime;
    const oldest = isNaN(oldestBarTime) ? time : oldestBarTime;
    allZones = [];
    tfs.forEach(({ tf, enabled }, k) => {
      if (!enabled)
        return;
      const htfLists = higher[k];
      const lists = htfLists === null ? own : htfLists[i];
      if (lists === null)
        return;
      for (const list of [lists.demand, lists.supply]) {
        for (let j = 0; j <= Math.min(list.length - 1, ZONES_PER_SIDE - 1); j++)
          allZones.unshift({ ...list[j], timeframeStr: tf });
      }
    });
    const areaOf = (z) => Math.sqrt((endOf(z) - z.startTime) * (endOf(z) - z.startTime)) * Math.sqrt((z.bottom - z.top) * (z.bottom - z.top));
    const touch = (a, b) => {
      const margin = atr / 100;
      const intersection = Math.max(0, Math.min(endOf(a), endOf(b)) - Math.max(a.startTime, b.startTime)) * Math.max(0, Math.min(a.top + margin, b.top + margin) - Math.max(a.bottom - margin, b.bottom - margin));
      const union = areaOf(a) + areaOf(b) - intersection;
      return gt(intersection / union * 100, OVERLAP_THRESHOLD_PERCENTAGE);
    };
    if (allZones.length > 0) {
      let lastCombinations = 999;
      while (lastCombinations > 0) {
        lastCombinations = 0;
        const endA = allZones.length - 1;
        for (let a = 0; a <= endA; a++) {
          const z1 = allZones[a];
          const endB = allZones.length - 1;
          for (let c = 0; c <= endB; c++) {
            const z2 = allZones[c];
            if (a === c)
              continue;
            if (z1.disabled || z2.disabled)
              continue;
            if (z1.sdType !== z2.sdType)
              continue;
            if (!touch(z1, z2))
              continue;
            z1.disabled = true;
            z2.disabled = true;
            const breakTime = Math.max(nz(z1.breakTime), nz(z2.breakTime));
            const startTime = Math.min(z1.startTime, z2.startTime);
            const merged = {
              top: Math.max(z1.top, z2.top),
              bottom: Math.min(z1.bottom, z2.bottom),
              sdType: z1.sdType,
              startTime,
              breakTime: breakTime === 0 ? NaN : breakTime,
              guid: startTime,
              timeframeStr: z1.timeframeStr,
              disabled: false,
              combinedTimeframesStr: null,
              combined: true
            };
            const size = merged.top - merged.bottom;
            if (gt(size, atr * MAX_ZONE_SIZE_ATR)) {
              const diff = size - atr * MAX_ZONE_SIZE_ATR;
              merged.top -= diff / 2;
              merged.bottom += diff / 2;
            }
            if (secondsOf(z1.timeframeStr) !== secondsOf(z2.timeframeStr)) {
              merged.combinedTimeframesStr = `${z1.combinedTimeframesStr ?? formatTimeframe(z1.timeframeStr)} & ${z2.combinedTimeframesStr ?? formatTimeframe(z2.timeframeStr)}`;
            }
            allZones.unshift(merged);
            lastCombinations += 1;
          }
        }
      }
    }
    if (i === lastClosed) {
      for (const z of allZones) {
        if (z.disabled)
          continue;
        const zoneSize = endOf(z) - z.startTime;
        if (zoneSize < secondsOf(z.timeframeStr) * MIN_ZONE_SIZE * 1e3 || z.startTime < oldest)
          continue;
        if (!(cfg.showInvalidated || isNaN(z.breakTime)))
          continue;
        const sdColor = z.sdType === "Demand" ? cfg.bullSDZoneColor : cfg.bearSDZoneColor;
        const x1 = barOf(z.startTime);
        const x2 = barOf(z.startTime + zoneSize);
        const mid = (z.top + z.bottom) / 2;
        const sdBox = (left, top, bg, border, text) => ({
          time1: left,
          price1: top,
          time2: x2,
          price2: z.bottom,
          bgColor: bg,
          borderColor: border,
          text,
          textColor: cfg.textColor,
          textSize: "small",
          textHAlign: "right",
          textVAlign: "bottom"
        });
        boxes.push(sdBox(x1, z.top, withTransparency(sdColor, z.combined ? 1.1 : 1.5), sdColor, ""));
        lines.push({ time1: x1, price1: mid, time2: x2, price2: mid, color: cfg.textColor, style: "dashed" });
        boxes.push(sdBox(barOf(z.startTime + zoneSize / 2), mid, "#FFFFFF00", "#FFFFFF00", z.combinedTimeframesStr ?? formatTimeframe(z.timeframeStr)));
      }
    }
    let breakBuyside = NaN;
    let breakBuysideGuid = NaN;
    let breakSellside = NaN;
    let breakSellsideGuid = NaN;
    let retestBuyside = NaN;
    let retestBuysideGuid = NaN;
    let retestSellside = NaN;
    let retestSellsideGuid = NaN;
    const shown = (z) => !z.disabled && !(time - z.startTime < MIN_ZONE_SIZE * secondsOf(z.timeframeStr) * 1e3) && !(z.startTime < oldest);
    for (const z of allZones) {
      if (!shown(z) || isNaN(z.breakTime) || !cfg.showInvalidated || time !== z.breakTime)
        continue;
      if (!(z.breakTime - z.startTime > MIN_ZONE_SIZE * chartSeconds * 1e3))
        continue;
      if (z.sdType === "Supply") {
        breakBuyside = z.bottom;
        breakBuysideGuid = z.guid;
      } else {
        breakSellside = z.top;
        breakSellsideGuid = z.guid;
      }
    }
    for (const z of allZones) {
      if (!shown(z) || !isNaN(z.breakTime))
        continue;
      if (z.sdType === "Supply" && i - lastRetestIndexSupply > RETEST_COOLDOWN) {
        if (gt(bars[i].high, z.bottom)) {
          retestBuyside = z.top;
          retestBuysideGuid = z.guid;
          lastRetestIndexSupply = i;
        }
      } else if (z.sdType === "Demand" && i - lastRetestIndexDemand > RETEST_COOLDOWN) {
        if (lt(bars[i].low, z.top)) {
          retestSellside = z.bottom;
          retestSellsideGuid = z.guid;
          lastRetestIndexDemand = i;
        }
      }
    }
    flags[0][i] = !isNaN(retestBuyside);
    flags[1][i] = !isNaN(retestSellside);
    flags[2][i] = !isNaN(breakBuyside);
    flags[3][i] = !isNaN(breakSellside);
    const addRetest = (guid, l) => {
      const list = retestLabels.get(guid);
      if (list === void 0)
        retestLabels.set(guid, [l]);
      else
        list.push(l);
    };
    if (!isNaN(retestBuyside) && cfg.retestsEnabled)
      addRetest(retestBuysideGuid, newLabel(i, retestBuyside, "label_down", cfg.bearSDZoneColor, "R"));
    if (!isNaN(retestSellside) && cfg.retestsEnabled)
      addRetest(retestSellsideGuid, newLabel(i, retestSellside, "label_up", cfg.bullSDZoneColor, "R"));
    for (const [key, list] of retestLabels) {
      const found = allZones.some((z) => z.guid === key && shown(z) && (cfg.showInvalidated || isNaN(z.breakTime)));
      if (!found)
        list.forEach((l) => {
          l.alive = false;
        });
    }
    if (!isNaN(breakBuyside) && cfg.breaksEnabled)
      breakLabels.set(breakBuysideGuid, newLabel(i, breakBuyside, "label_up", BLUE, "B"));
    if (!isNaN(breakSellside) && cfg.breaksEnabled)
      breakLabels.set(breakSellsideGuid, newLabel(i, breakSellside, "label_down", BLUE, "B"));
    for (const [key, l] of breakLabels) {
      if (!allZones.some((z) => z.guid === key && !z.disabled))
        l.alive = false;
    }
  });
  return result(scriptLabels.filter((l) => l.alive).map((l) => l.data));
}
var alertConditions = [
  { id: "alert0", title: "Supply Zone Retest @ {{ticker}}", message: "Supply Zone Retest @ {{ticker}}" },
  { id: "alert1", title: "Demand Zone Retest @ {{ticker}}", message: "Demand Zone Retest @ {{ticker}}" },
  { id: "alert2", title: "Supply Zone Break @ {{ticker}}", message: "Supply Zone Break @ {{ticker}}" },
  { id: "alert3", title: "Demand Zone Break @ {{ticker}}", message: "Demand Zone Break @ {{ticker}}" }
];
var SupplyDemandFluxCharts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SupplyDemandFluxCharts,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
