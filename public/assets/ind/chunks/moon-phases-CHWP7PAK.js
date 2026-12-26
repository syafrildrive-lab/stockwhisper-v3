import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/moon-phases.ts
import { array, time as scriptTime, periodClose } from "oakscriptjs";
var defaultInputs = {
  waxingMoonColor: "#2962FF",
  waningMoonColor: "#FFFFFF"
};
var inputConfig = [
  { id: "waxingMoonColor", type: "color", title: "Waxing Moon", defval: "#2962FF" },
  { id: "waningMoonColor", type: "color", title: "Waning Moon", defval: "#FFFFFF" }
];
var plotConfig = [];
var outputs = [
  { kind: "shape", id: "newMoon", title: "New Moon" },
  { kind: "shape", id: "fullMoon", title: "Full Moon" }
];
var metadata = {
  title: "Moon Phases",
  shortTitle: "Moon",
  overlay: true
};
function toRadians(degrees) {
  return degrees * Math.PI / 180;
}
function barTimeToMs(time) {
  if (typeof time === "string")
    return (/* @__PURE__ */ new Date(time + "T00:00:00Z")).getTime();
  return time < 1e12 ? time * 1e3 : time;
}
var isUtc = (timezone) => timezone === "Etc/UTC" || timezone === "UTC";
function getYearMonthDay(timeMs, timezone) {
  if (!isUtc(timezone)) {
    return { year: scriptTime.year(timeMs, timezone), month: scriptTime.month(timeMs, timezone), day: scriptTime.dayofmonth(timeMs, timezone) };
  }
  const d = new Date(timeMs);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
function dayofyear(timeMs, timezone) {
  const { year, month, day } = getYearMonthDay(timeMs, timezone);
  const leapYear = year % 400 === 0 || year % 4 === 0 && year % 100 !== 0;
  const dayCount = array.new_float();
  array.push(dayCount, 31);
  array.push(dayCount, leapYear ? 29 : 28);
  array.push(dayCount, 31);
  array.push(dayCount, 30);
  array.push(dayCount, 31);
  array.push(dayCount, 30);
  array.push(dayCount, 31);
  array.push(dayCount, 31);
  array.push(dayCount, 30);
  array.push(dayCount, 31);
  array.push(dayCount, 30);
  array.push(dayCount, 31);
  let doy = 0;
  if (month > 1) {
    for (let i = 0; i <= month - 2; i++) {
      doy += array.get(dayCount, i);
    }
  }
  return doy + day;
}
function getUNIXTimeFromJD(julianDay, timezone) {
  const z = Math.floor(julianDay + 0.5);
  const f = (julianDay + 0.5) % 1;
  const alpha = Math.floor((z - 186721625e-2) / 36524.25);
  const a = z < 2299161 ? z : z + 1 + alpha - Math.floor(alpha / 4);
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const dayFloat = b - d - Math.floor(30.6001 * e) + f;
  const _day = Math.trunc(dayFloat);
  const _month = e < 13.5 ? Math.trunc(e - 1) : Math.trunc(e - 13);
  const _year = _month > 2.5 ? Math.trunc(c - 4716) : Math.trunc(c - 4715);
  const secondTotal = Math.trunc(dayFloat % 1 * 86400);
  const _hour = Math.trunc(secondTotal / 3600);
  const _minute = Math.trunc((secondTotal - _hour * 3600) / 60);
  const _second = secondTotal % 60;
  if (!isUtc(timezone))
    return scriptTime.timestamp(timezone, _year, _month, _day, _hour, _minute, _second);
  return Date.UTC(_year, _month - 1, _day, _hour, _minute, _second);
}
function closeContext(bars, chart) {
  if (!chart || !hasCalendar(chart))
    return null;
  if (bars.length === 0 || typeof bars[0].time !== "number")
    return null;
  const tf = chartTimeframe(bars, chart);
  if (tf === "")
    return null;
  const context = {
    timeframe: tf,
    timezone: chart.timezone,
    session: chart.session,
    regularSession: chart.regularSession,
    timeUnit: bars[0].time >= 1e12 ? "ms" : "s"
  };
  return { tf, context };
}
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function study(inputs) {
  const { waxingMoonColor, waningMoonColor } = { ...defaultInputs, ...inputs };
  return {
    // with the exchange calendar the close times follow the chart timeframe (from the bar gaps) and the time unit
    key: (bars, chart) => hasCalendar(chart) ? `${chartTimeframe(bars, chart)}|${bars.length > 0 && typeof bars[0].time}|${bars.length > 0 && bars[0].time >= 1e12}` : "",
    init(bars, chart) {
      const calendar = closeContext(bars, chart);
      const s = {
        calendar,
        timezone: calendar && chart?.timezone !== void 0 ? chart.timezone : "Etc/UTC",
        markers: [],
        newMoon: [],
        fullMoon: [],
        bgColors: [],
        steps: [],
        vars: { prevTimeLastMoonPhase: NaN, prevMoonPhaseAdjusted: NaN, moonPhaseAdjusted: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.newMoon, s.fullMoon, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const timezone = s.timezone;
      const bar = bars[i];
      const barTimeMs = s.calendar ? periodClose(bar.time, s.calendar.tf, s.calendar.context) : barTimeToMs(bar.time);
      const { year: _year } = getYearMonthDay(barTimeMs, timezone);
      const doy = dayofyear(barTimeMs, timezone);
      let k = (doy / 364.25 + _year - 1900) * 12.3685;
      let moonPhase;
      if (k % 1 < 0.5) {
        k = Math.floor(k);
        moonPhase = 1;
      } else {
        k = Math.floor(k) + 0.5;
        moonPhase = -1;
      }
      const t = k / 1236.85;
      const anomalySun = toRadians(359.2242 + 29.10535608 * k - 333e-7 * t * t - 347e-8 * t * t * t);
      const anomalyMoon = toRadians(306.0253 + 385.81691806 * k + 0.0107306 * t * t + 1236e-8 * t * t * t);
      const fArg = toRadians(21.2964 + 390.67050646 * k - 16528e-7 * t * t - 239e-8 * t * t * t);
      const dev = (0.1734 - 393e-6 * t) * Math.sin(anomalySun) + 21e-4 * Math.sin(2 * anomalySun) - 0.4068 * Math.sin(anomalyMoon) + 0.0161 * Math.sin(2 * anomalyMoon) - 4e-4 * Math.sin(3 * anomalyMoon) + 0.0104 * Math.sin(2 * fArg) - 51e-4 * Math.sin(anomalySun + anomalyMoon) - 74e-4 * Math.sin(anomalySun - anomalyMoon) + 4e-4 * Math.sin(2 * fArg + anomalySun) - 4e-4 * Math.sin(2 * fArg - anomalySun) - 6e-4 * Math.sin(2 * fArg + anomalyMoon) + 1e-3 * Math.sin(2 * fArg - anomalyMoon) + 5e-4 * Math.sin(anomalySun + 2 * anomalyMoon);
      const julianDate = 241502075933e-5 + 29.53058868 * k + 1178e-7 * t * t - 155e-9 * t * t * t + 33e-5 * Math.sin(toRadians(166.56) + toRadians(132.87) * t - toRadians(9173e-6) * t * t) + dev;
      let timeLastMoonPhase = getUNIXTimeFromJD(julianDate, timezone);
      if (timeLastMoonPhase >= barTimeMs) {
        timeLastMoonPhase = isNaN(v.prevTimeLastMoonPhase) ? timeLastMoonPhase : v.prevTimeLastMoonPhase;
      }
      const isChangeTime = !isNaN(v.prevTimeLastMoonPhase) && timeLastMoonPhase !== v.prevTimeLastMoonPhase;
      if (i === 0 || isChangeTime) {
        v.moonPhaseAdjusted = moonPhase;
      }
      let moonType;
      if (i === 0 || isNaN(v.prevMoonPhaseAdjusted)) {
        moonType = NaN;
      } else if (v.moonPhaseAdjusted !== v.prevMoonPhaseAdjusted) {
        moonType = moonPhase;
      } else {
        moonType = NaN;
      }
      s.newMoon[i] = { time: bar.time, value: moonType === 1 ? 1 : 0 };
      s.fullMoon[i] = { time: bar.time, value: moonType === -1 ? 1 : 0 };
      if (moonType === 1) {
        s.markers.push({
          time: bar.time,
          position: "aboveBar",
          shape: "circle",
          color: hexToRgba(waxingMoonColor, 0.5),
          id: "newMoon"
        });
      } else if (moonType === -1) {
        s.markers.push({
          time: bar.time,
          position: "belowBar",
          shape: "circle",
          color: hexToRgba(waningMoonColor, 0.5),
          id: "fullMoon"
        });
      }
      const bgColor = v.moonPhaseAdjusted === 1 ? hexToRgba(waxingMoonColor, 0.05) : hexToRgba(waningMoonColor, 0.05);
      s.bgColors[i] = { time: bar.time, color: bgColor };
      v.prevTimeLastMoonPhase = timeLastMoonPhase;
      v.prevMoonPhaseAdjusted = v.moonPhaseAdjusted;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        outputValues: { newMoon: s.newMoon.slice(), fullMoon: s.fullMoon.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var MoonPhases = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, outputs };
export {
  MoonPhases,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  outputs,
  plotConfig
};
