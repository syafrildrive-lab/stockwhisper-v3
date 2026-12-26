import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf,
  mintickOf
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

// src/community/support-and-resistance-flux-charts.ts
import { ta, str, color, timeframe, Series } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  srPivotLength: 15,
  srStrength: 1,
  srInvalidation: "Close",
  expandZones: "Only Valid",
  showInvalidated: true,
  timeframe1Enabled: true,
  timeframe1: "",
  timeframe2Enabled: false,
  timeframe2: "D",
  timeframe3Enabled: false,
  timeframe3: "W",
  showBreaks: true,
  showRetests: true,
  avoidFalseBreaks: false,
  breakVolumeThreshold: 0.3,
  inverseBrokenLineColor: false,
  styleMode: "Lines",
  lineStyle: "____",
  lineWidth: 2,
  zoneSize: 1,
  supportColor: "rgba(8, 153, 129, 0.5)",
  resistanceColor: "rgba(242, 54, 69, 0.5)",
  breakColor: "#2962FF",
  textColor: "rgba(255, 255, 255, 0.5)",
  enableRetestAlerts: true,
  enableBreakAlerts: true
};
var inputConfig = [
  { id: "srPivotLength", type: "int", title: "Pivot Length", defval: 15, min: 3, max: 50, group: "General Configuration" },
  { id: "srStrength", type: "int", title: "Strength", defval: 1, min: 1, max: 3, group: "General Configuration" },
  // Pine options = [1, 2, 3]
  { id: "srInvalidation", type: "string", title: "Invalidation", defval: "Close", options: ["Wick", "Close"], group: "General Configuration" },
  { id: "expandZones", type: "string", title: "Expand Lines & Zones", defval: "Only Valid", options: ["All", "Only Valid", "None"], group: "General Configuration" },
  { id: "showInvalidated", type: "bool", title: "Show Invalidated", defval: true, group: "General Configuration" },
  { id: "timeframe1Enabled", type: "bool", title: "", defval: true, group: "Timeframes", inline: "timeframe1" },
  { id: "timeframe1", type: "timeframe", title: "", defval: "", group: "Timeframes", inline: "timeframe1" },
  { id: "timeframe2Enabled", type: "bool", title: "", defval: false, group: "Timeframes", inline: "timeframe2" },
  { id: "timeframe2", type: "timeframe", title: "", defval: "D", group: "Timeframes", inline: "timeframe2" },
  { id: "timeframe3Enabled", type: "bool", title: "", defval: false, group: "Timeframes", inline: "timeframe3" },
  { id: "timeframe3", type: "timeframe", title: "", defval: "W", group: "Timeframes", inline: "timeframe3" },
  { id: "showBreaks", type: "bool", title: "Show Breaks", defval: true, group: "Breaks & Retests", inline: "ShowBR" },
  { id: "showRetests", type: "bool", title: "Show Retests", defval: true, group: "Breaks & Retests", inline: "ShowBR" },
  { id: "avoidFalseBreaks", type: "bool", title: "Avoid False Breaks", defval: false, group: "Breaks & Retests" },
  {
    id: "breakVolumeThreshold",
    type: "float",
    title: "Break Volume Threshold",
    defval: 0.3,
    min: 0.1,
    max: 2,
    step: 0.1,
    group: "Breaks & Retests",
    tooltip: "Only taken into account if Avoid False Breakouts is enabled.\nHigher values mean it's less likely to be a break."
  },
  { id: "inverseBrokenLineColor", type: "bool", title: "Inverse Color After Broken", defval: false, group: "Breaks & Retests" },
  { id: "styleMode", type: "string", title: "Style", defval: "Lines", options: ["Lines", "Zones"], group: "Style" },
  { id: "lineStyle", type: "string", title: "Line Style", defval: "____", options: ["____", "----", "...."], group: "Style" },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, group: "Style" },
  { id: "zoneSize", type: "float", title: "Zone Width", defval: 1, min: 0.1, max: 10, step: 0.1, group: "Style" },
  { id: "supportColor", type: "color", title: "Support Color", defval: "rgba(8, 153, 129, 0.5)", group: "Style", inline: "RScolors" },
  { id: "resistanceColor", type: "color", title: "Resistance Color", defval: "rgba(242, 54, 69, 0.5)", group: "Style", inline: "RScolors" },
  { id: "breakColor", type: "color", title: "Break Color", defval: "#2962FF", group: "Style", inline: "RScolors2" },
  { id: "textColor", type: "color", title: "Text Color", defval: "rgba(255, 255, 255, 0.5)", group: "Style", inline: "RScolors2" },
  { id: "enableRetestAlerts", type: "bool", title: "Enable Retest Alerts", defval: true, tooltip: "Needs Show Retests option enabled.", group: "Alerts" },
  { id: "enableBreakAlerts", type: "bool", title: "Enable Break Alerts", defval: true, tooltip: "Needs Show Breaks option enabled.", group: "Alerts" }
];
var plotConfig = [];
var metadata = {
  title: "Support & Resistance (MTF) | Flux Charts",
  shortTitle: "Support & Resistance (MTF) | Flux Charts",
  overlay: true
};
var MAX_SR_INFO_LIST_SIZE = 10;
var MAX_BAR_INFO_LIST_SIZE = 3e3;
var MAX_DISTANCE_TO_LAST_BAR = 500;
var MIN_SR_SIZE = 5;
var RETEST_LABEL_COOLDOWN = 3;
var TOO_CLOSE_ATR = 1 / 8;
var LABEL_OFFSET_BARS = 20;
var ATR_LEN = 20;
var MAX_DRAWINGS = 500;
var DAY = 864e5;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function drawingList(max) {
  let items = [];
  let head = 0;
  let count = 0;
  return {
    create(x, data) {
      const d = { alive: true, x, data };
      items.push(d);
      count += 1;
      if (count > max + 5) {
        while (count > max) {
          if (items[head].alive) {
            items[head].alive = false;
            count -= 1;
          }
          head += 1;
        }
      }
      if (head > 4096) {
        items = items.slice(head);
        head = 0;
      }
      return d;
    },
    remove(d) {
      if (d.alive) {
        d.alive = false;
        count -= 1;
      }
    },
    alive: () => items.filter((d) => d.alive && d.data !== null).map((d) => d.data)
  };
}
var timeMsOf = (bars) => {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return (i) => ms ? bars[i].time : bars[i].time * 1e3;
};
function levelLists(bars, period, cfg, each) {
  const n = bars.length;
  const last = n - 1;
  const timeMs = timeMsOf(bars);
  const len = Math.trunc(cfg.srPivotLength);
  const arr = (s) => s.toArray().map((v) => v ?? NaN);
  const atr = arr(ta.atr(bars, ATR_LEN));
  const avgVolume = arr(ta.sma(new Series(bars, (b) => b.volume ?? NaN), ATR_LEN));
  const pivotHighs = arr(ta.pivothigh(new Series(bars, (b) => b.high), len, len));
  const pivotLows = arr(ta.pivotlow(new Series(bars, (b) => b.low), len, len));
  const closeInvalidation = cfg.srInvalidation === "Close";
  const list = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const time = timeMs(i);
    if (i > last - MAX_DISTANCE_TO_LAST_BAR) {
      const pivotLow = pivotLows[i];
      const pivotHigh = pivotHighs[i];
      const tooClose = () => list.some((s) => lt(Math.abs(s.price - pivotLow), atr[i] * TOO_CLOSE_ATR) && isNaN(s.breakTime));
      const newLevel = (price, srType) => ({
        startTime: timeMs(i - len),
        price,
        srType,
        strength: 1,
        timeframeStr: period,
        ephemeral: false,
        breakTime: NaN,
        retestTimes: []
      });
      if (!isNaN(pivotLow) && !tooClose()) {
        list.unshift(newLevel(pivotLow, "Support"));
        while (list.length > MAX_SR_INFO_LIST_SIZE)
          list.pop();
      }
      if (!isNaN(pivotHigh) && !tooClose()) {
        list.unshift(newLevel(pivotHigh, "Resistance"));
        if (list.length > MAX_SR_INFO_LIST_SIZE)
          list.pop();
      }
      const volumeOk = !cfg.avoidFalseBreaks || gt(b.volume ?? NaN, avgVolume[i] * cfg.breakVolumeThreshold);
      for (let k = 0; k <= list.length - 1; k++) {
        const s = list[k];
        if (isNaN(s.breakTime)) {
          const resistance = s.srType === "Resistance";
          const broken = resistance ? gt(closeInvalidation ? b.close : b.high, s.price) : lt(closeInvalidation ? b.close : b.low, s.price);
          if (broken && volumeOk) {
            s.breakTime = time;
            if (cfg.inverseBrokenLineColor && !s.ephemeral && s.strength >= cfg.srStrength) {
              list.unshift({
                startTime: time,
                price: s.price,
                srType: resistance ? "Support" : "Resistance",
                strength: s.strength,
                timeframeStr: s.timeframeStr,
                ephemeral: true,
                breakTime: NaN,
                retestTimes: []
              });
            }
          }
        }
        if (isNaN(s.breakTime) && time > s.startTime) {
          const retest = s.srType === "Resistance" ? ge(b.high, s.price) && le(b.close, s.price) : le(b.low, s.price) && ge(b.close, s.price);
          if (retest && (s.retestTimes.length > 0 ? s.retestTimes[0] : 0) !== time) {
            if (!s.ephemeral)
              s.strength += 1;
            s.retestTimes.unshift(time);
          }
        }
      }
    }
    each(i, list);
  }
}
function nextBarTime(bars) {
  return futureBarTimes(bars)(1);
}
function futureBarTimes(bars) {
  const n = bars.length;
  const unit = bars[0].time >= 1e12 ? 1 : 1e3;
  const t = (i) => bars[i].time * unit;
  const interval = barInterval(bars) * unit;
  const tLast = t(n - 1);
  const uniform = (slot) => tLast + slot * interval;
  const dayOf = (x) => Math.floor(x / DAY) * DAY;
  const weekend = (x) => [0, 6].includes(new Date(x).getUTCDay());
  if (interval >= 7 * DAY || bars.some((b) => weekend(b.time * unit)))
    return uniform;
  const nextWeekday = (day) => {
    let d = day + DAY;
    while (weekend(d))
      d += DAY;
    return d;
  };
  let offsets = [tLast - dayOf(tLast)];
  let rest = [];
  if (interval < DAY) {
    let d0 = n - 1;
    while (d0 > 0 && dayOf(t(d0 - 1)) === dayOf(tLast))
      d0--;
    if (d0 === 0)
      return uniform;
    let p0 = d0 - 1;
    while (p0 > 0 && dayOf(t(p0 - 1)) === dayOf(t(d0 - 1)))
      p0--;
    offsets = [];
    for (let i = p0; i < d0; i++)
      offsets.push(t(i) - dayOf(t(i)));
    rest = offsets.filter((o) => o > tLast - dayOf(tLast));
  }
  return (slot) => {
    if (slot <= rest.length)
      return slot <= 0 ? tLast + slot * interval : dayOf(tLast) + rest[slot - 1];
    let k = slot - rest.length - 1;
    let day = nextWeekday(dayOf(tLast));
    for (; k >= offsets.length; k -= offsets.length)
      day = nextWeekday(day);
    return day + offsets[k];
  };
}
function higherTimeframeLevels(bars, tf, cfg, context) {
  const n = bars.length;
  const unit = bars[0].time >= 1e12 ? 1 : 1e3;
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
  const period = tf.replace(/^1([DWM])$/, "$1");
  const snapshots = [];
  levelLists(htf, period, cfg, (_, list) => snapshots.push(list.map((s) => ({ ...s, retestTimes: [] }))));
  if (exchange)
    return exchange.latest.map((k) => k >= 0 ? snapshots[k] : null);
  const lastCompletes = periodStarts([...bars.slice(Math.max(0, n - 3e3)), { time: nextBarTime(bars) / unit }], tf).pop() !== starts[n - 1];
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
  const retestFlags = new Array(n).fill(false);
  const breakFlags = new Array(n).fill(false);
  const lineList = drawingList(MAX_DRAWINGS);
  const boxList = drawingList(MAX_DRAWINGS);
  const labelList = drawingList(MAX_DRAWINGS);
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: boxList.alive(),
    lines: lineList.alive(),
    labels: labelList.alive(),
    // alertcondition(alerts.get("Retest"), "New Retest", "") / alertcondition(alerts.get("Break"), "New Break", "")
    alerts: alertStates(alertConditions, bars, [retestFlags, breakFlags]),
    alertCalls: alertCallsOf()
  });
  const alertCallsOf = () => {
    const calls = [];
    bars.forEach((b, i) => {
      if (cfg.enableRetestAlerts && retestFlags[i])
        calls.push({ time: b.time, message: "New Retests Occured.", freq: "once_per_bar" });
      if (cfg.enableBreakAlerts && breakFlags[i])
        calls.push({ time: b.time, message: "New Breaks Occured.", freq: "once_per_bar" });
    });
    return calls;
  };
  if (n === 0)
    return result();
  const timeMs = timeMsOf(bars);
  const chartTf = chartTimeframe(bars, chart);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const curTFMS = chartSeconds * 1e3;
  const chartPeriod = chartTf.replace(/^1([DWM])$/, "$1");
  const zoneSizeATR = cfg.zoneSize * 0.075;
  const atr = ta.atr(bars, ATR_LEN).toArray().map((v) => v ?? NaN);
  const formatTimeframe = (tf) => {
    if (/[DWSM]/.test(tf))
      return timeframe.from_seconds(timeframe.in_seconds(tf));
    const seconds = timeframe.in_seconds(tf);
    if (seconds >= 3600) {
      const hourCount = Math.trunc(seconds / 3600);
      return `${hourCount} Hour${hourCount > 1 ? "s" : ""}`;
    }
    return `${tf} Min`;
  };
  const tfs = [
    { tf: cfg.timeframe1, enabled: cfg.timeframe1Enabled },
    { tf: cfg.timeframe2, enabled: cfg.timeframe2Enabled },
    { tf: cfg.timeframe3, enabled: cfg.timeframe3Enabled }
  ];
  const higher = tfs.map(({ tf, enabled }) => {
    if (!enabled || tf.trim() === "" || timeframe.in_seconds(tf) === chartSeconds)
      return null;
    if (timeframe.in_seconds(tf) < chartSeconds) {
      throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
    }
    return higherTimeframeLevels(bars, tf, cfg, chart);
  });
  const slotTime = futureBarTimes(bars);
  const interval = barInterval(bars);
  const place = (t) => {
    if (isNaN(t))
      return NaN;
    if (t > timeMs(last)) {
      let slot = 0;
      while (slotTime(slot + 1) <= t)
        slot++;
      return barTime(bars, last + slot, interval);
    }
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
  const findValRtnTime = (i, value, toSearch, mode, minTime, maxTime, defVal) => {
    let lo = Math.max(0, i - MAX_BAR_INFO_LIST_SIZE + 1);
    let hi = i + 1;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (timeMs(mid) >= minTime)
        hi = mid;
      else
        lo = mid + 1;
    }
    let rtnTime = defVal;
    let minDiff = NaN;
    for (let k = lo; k <= i && timeMs(k) < maxTime; k++) {
      const toLook = toSearch === "Low" ? bars[k].low : toSearch === "High" ? bars[k].high : bars[k].close;
      if (mode === "Nearest") {
        const curDiff = Math.abs(value - toLook);
        if (isNaN(minDiff) || le(curDiff, minDiff)) {
          minDiff = curDiff;
          rtnTime = timeMs(k);
        }
      } else if (mode === "Higher" ? ge(toLook, value) : le(toLook, value)) {
        return timeMs(k);
      }
    }
    return rtnTime;
  };
  const allSRList = [];
  const addLine = (sr, data) => {
    const d = lineList.create(NaN, data);
    sr.drawings.push(() => lineList.remove(d));
  };
  const addBox = (sr, data) => {
    const d = boxList.create(NaN, data);
    sr.drawings.push(() => boxList.remove(d));
  };
  const addLabel = (sr, x, data) => {
    const d = labelList.create(x, data);
    sr.drawings.push(() => labelList.remove(d));
    return d;
  };
  const wickInvalidation = cfg.srInvalidation === "Wick";
  const fixSRToTimeframe = (sr, i) => {
    const info = sr.info;
    const srMS = Math.max(timeframe.in_seconds(info.timeframeStr), chartSeconds) * 1e3;
    const resistance = info.srType === "Resistance";
    if (!sr.startFixed) {
      if (!info.ephemeral) {
        info.startTime = findValRtnTime(i, info.price, resistance ? "High" : "Low", "Nearest", info.startTime - srMS, info.startTime + srMS, info.startTime);
        sr.startFixed = true;
      } else {
        const parent = allSRList.find((o) => !o.info.ephemeral && !isNaN(o.info.breakTime) && eq(o.info.price, info.price) && o.info.srType !== info.srType);
        if (parent !== void 0 && parent.breakFixed) {
          info.startTime = parent.info.breakTime;
          sr.startFixed = true;
        }
      }
    }
    if (!isNaN(info.breakTime) && !sr.breakFixed) {
      const toSearch = wickInvalidation ? resistance ? "High" : "Low" : "Close";
      info.breakTime = findValRtnTime(i, info.price, toSearch, resistance ? "Higher" : "Lower", info.breakTime - srMS, info.breakTime + srMS, info.breakTime);
      sr.breakFixed = true;
    }
  };
  const lineStyle = cfg.lineStyle === "----" ? "dashed" : cfg.lineStyle === "...." ? "dotted" : "solid";
  const opaqueText = String(color.new(cfg.textColor, 0));
  const lastClosed = lastBarConfirmedOf(chart) ? last : last - 1;
  const mintick = mintickOf(chart);
  levelLists(bars, chartPeriod, cfg, (i, own) => {
    if (i > lastClosed)
      return;
    const b = bars[i];
    const time = timeMs(i);
    if (i > last - MAX_DISTANCE_TO_LAST_BAR * 8) {
      tfs.forEach(({ enabled }, k) => {
        if (!enabled)
          return;
        const htfLevels = higher[k];
        const source = htfLevels === null ? own : htfLevels[i];
        if (source === null)
          return;
        for (const s of source) {
          const cur = { ...s, retestTimes: [...s.retestTimes] };
          const same = allSRList.find((o) => eq(o.info.price, cur.price) && o.info.ephemeral === cur.ephemeral && o.info.srType === cur.srType && o.info.timeframeStr === cur.timeframeStr);
          if (same !== void 0) {
            if (same.startFixed)
              cur.startTime = same.info.startTime;
            if (same.breakFixed)
              cur.breakTime = same.info.breakTime;
            cur.retestTimes = same.info.retestTimes;
            same.info = cur;
            if (!same.breakFixed)
              fixSRToTimeframe(same, i);
          } else {
            cur.retestTimes = [];
            const obj = { info: cur, startFixed: false, breakFixed: false, rendered: false, combinedTimeframeStr: null, drawings: [], retestLabels: [] };
            fixSRToTimeframe(obj, i);
            allSRList.unshift(obj);
          }
        }
      });
      const final = i === lastClosed;
      const tooCloseDistance = TOO_CLOSE_ATR * atr[i];
      for (const sr of allSRList) {
        const info = sr.info;
        if (sr.rendered) {
          sr.drawings.forEach((remove) => remove());
          sr.drawings = [];
          sr.rendered = false;
        }
        let tooClose = false;
        for (const other of allSRList) {
          if (other.rendered && le(Math.abs(other.info.price - info.price), tooCloseDistance) && other.info.srType === info.srType && other.info.ephemeral === info.ephemeral) {
            tooClose = true;
            const name = formatTimeframe(info.timeframeStr);
            if (!(other.combinedTimeframeStr ?? formatTimeframe(other.info.timeframeStr)).includes(name)) {
              other.combinedTimeframeStr = `${other.combinedTimeframeStr ?? formatTimeframe(other.info.timeframeStr)} & ${name}`;
            }
            break;
          }
        }
        const broken = !isNaN(info.breakTime);
        if (!(info.strength >= cfg.srStrength && (!broken || info.breakTime - info.startTime >= MIN_SR_SIZE * curTFMS) && !tooClose))
          continue;
        if (broken && !cfg.showInvalidated)
          continue;
        sr.rendered = true;
        let endTime = broken ? info.breakTime : time + curTFMS * LABEL_OFFSET_BARS;
        let extend = broken ? "none" : "right";
        if (cfg.expandZones === "Only Valid" && !broken) {
          extend = "both";
        } else if (cfg.expandZones === "All") {
          extend = "both";
          endTime = time + curTFMS * LABEL_OFFSET_BARS;
        }
        const resistance = info.srType === "Resistance";
        const levelColor = resistance ? cfg.resistanceColor : cfg.supportColor;
        const title = () => `${sr.combinedTimeframeStr ?? formatTimeframe(info.timeframeStr)} | ${str.tostring(info.price, "mintick", mintick)}`;
        if (cfg.styleMode === "Lines") {
          addLine(sr, final ? {
            time1: place(info.startTime),
            price1: info.price,
            time2: place(endTime),
            price2: info.price,
            color: levelColor,
            width: cfg.lineWidth,
            style: lineStyle,
            extend
          } : null);
          addLabel(sr, NaN, final ? {
            time: place(extend === "none" ? (info.startTime + endTime) / 2 : endTime),
            price: info.price,
            text: title(),
            textColor: cfg.textColor,
            style: "none"
          } : null);
        } else {
          addBox(sr, final ? {
            time1: place(info.startTime),
            price1: info.price + atr[i] * zoneSizeATR,
            time2: place(endTime),
            price2: info.price - atr[i] * zoneSizeATR,
            bgColor: levelColor,
            borderColor: "transparent",
            text: title(),
            textColor: cfg.textColor,
            extend,
            textSize: "normal",
            textHAlign: extend !== "none" ? "right" : "center"
          } : null);
        }
        if (cfg.showBreaks && broken) {
          if (time - curTFMS <= info.breakTime && time + curTFMS >= info.breakTime)
            breakFlags[i] = true;
          addLabel(sr, NaN, final ? {
            time: place(info.breakTime),
            price: info.price,
            text: "B",
            yloc: resistance ? "belowbar" : "abovebar",
            style: resistance ? "label_up" : "label_down",
            color: cfg.breakColor,
            textColor: opaqueText,
            size: "small"
          } : null);
        }
        if (cfg.showRetests) {
          for (let r = info.retestTimes.length - 1; r >= 0; r--) {
            const retestTime = info.retestTimes[r];
            const lastLabel = sr.retestLabels.length > 0 ? sr.retestLabels[0] : null;
            const cooldownOK = !(lastLabel !== null && lastLabel.alive && Math.abs(lastLabel.x - retestTime) < curTFMS * RETEST_LABEL_COOLDOWN);
            if (cooldownOK && retestTime >= info.startTime && (!broken || retestTime < info.breakTime)) {
              if (time - curTFMS <= retestTime && time >= retestTime)
                retestFlags[i] = true;
              sr.retestLabels = [addLabel(sr, retestTime, final ? {
                time: place(retestTime),
                price: info.price,
                text: "R",
                yloc: resistance ? "abovebar" : "belowbar",
                style: resistance ? "label_down" : "label_up",
                color: levelColor,
                textColor: opaqueText,
                size: "small"
              } : null)];
            }
          }
        }
      }
    }
    for (const sr of allSRList) {
      const info = sr.info;
      if (!isNaN(info.breakTime) || !(time > info.startTime))
        continue;
      const retest = info.srType === "Resistance" ? ge(b.high, info.price) && le(b.close, info.price) : le(b.low, info.price) && ge(b.close, info.price);
      if (retest && (info.retestTimes.length > 0 ? info.retestTimes[0] : 0) !== time)
        info.retestTimes.unshift(time);
    }
  });
  return result();
}
var alertConditions = [
  { id: "alert0", title: "New Retest", message: "" },
  { id: "alert1", title: "New Break", message: "" }
];
var SupportAndResistanceFluxCharts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  SupportAndResistanceFluxCharts,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
