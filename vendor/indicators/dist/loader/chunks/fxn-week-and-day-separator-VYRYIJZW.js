import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fxn-week-and-day-separator.ts
import { color, timeframe, time as pineTime } from "oakscriptjs";
var defaultInputs = {
  weekStart: "Sunday",
  weekToggle: true,
  weekLineColour: "default",
  weekLineWidth: 4,
  weekLineStyle: "dashed",
  dayToggle: false,
  dayLineColour: "default",
  dayLineWidth: 1,
  dayLineStyle: "dashed",
  showOn1Hour: false,
  showAsBackground: false,
  showDow: true,
  shortDayLabel: false,
  mondayColor: "silver",
  tuesdayColor: "silver",
  wednesdayColor: "silver",
  thursdayColor: "silver",
  fridayColor: "silver"
};
var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var COLOUR_NAMES = [
  "aqua",
  "black",
  "blue",
  "fuchsia",
  "gray",
  "green",
  "lime",
  "maroon",
  "navy",
  "olive",
  "orange",
  "purple",
  "red",
  "silver",
  "teal",
  "white",
  "yellow"
];
var LINE_COLOUR_NAMES = [...COLOUR_NAMES, "default"];
var STYLES = ["solid", "dashed", "dotted"];
var inputConfig = [
  { id: "weekStart", type: "string", title: "Week Separator on Day", defval: "Sunday", options: DAYS },
  { id: "weekToggle", type: "bool", title: "Show Week Separator Line", defval: true },
  { id: "weekLineColour", type: "string", title: "Week Line Colour", defval: "default", options: LINE_COLOUR_NAMES },
  { id: "weekLineWidth", type: "int", title: "Week Line Width", defval: 4, min: 0, max: 20, step: 1 },
  { id: "weekLineStyle", type: "string", title: "Week Line Style", defval: "dashed", options: STYLES },
  { id: "dayToggle", type: "bool", title: "Show Day Separator Line", defval: false },
  { id: "dayLineColour", type: "string", title: "Day Colour", defval: "default", options: LINE_COLOUR_NAMES },
  { id: "dayLineWidth", type: "int", title: "Day Line Width", defval: 1, min: 0, max: 20, step: 1 },
  { id: "dayLineStyle", type: "string", title: "Day Line Style", defval: "dashed", options: STYLES },
  { id: "showOn1Hour", type: "bool", title: "Show Day Separator and Days of Week on 1 hour Chart", defval: false },
  {
    id: "showAsBackground",
    type: "bool",
    title: "Use Background Separator, rather than Lines (Please Note: The show day separator line option above, still needs to be checked to show either type of day separator)  - Using the background separator option may be preferred if you would prefer to see unlimited separators. This is especially useful when working with zoomed out charts. To change the color, transparency please use options that can be found on the style tab. The options above will have no impact on background separators.",
    defval: false
  },
  { id: "showDow", type: "bool", title: "Show days of week", defval: true },
  { id: "shortDayLabel", type: "bool", title: "Use short names for days of week (Mon, Tue...)", defval: false },
  { id: "mondayColor", type: "string", title: "Monday Text Color", defval: "silver", options: COLOUR_NAMES },
  { id: "tuesdayColor", type: "string", title: "Tuesday Text Color", defval: "silver", options: COLOUR_NAMES },
  { id: "wednesdayColor", type: "string", title: "Wednesday Text Color", defval: "silver", options: COLOUR_NAMES },
  { id: "thursdayColor", type: "string", title: "Thursday Text Color", defval: "silver", options: COLOUR_NAMES },
  { id: "fridayColor", type: "string", title: "Friday Text Color", defval: "silver", options: COLOUR_NAMES }
];
var plotConfig = [];
var metadata = {
  title: "FXN - Week and Day Separator",
  shortTitle: "FXN - Week and Day Separator",
  overlay: true
};
var COLOURS = {
  aqua: "#00BCD4",
  black: "#363A45",
  blue: "#2196F3",
  fuchsia: "#E040FB",
  gray: "#787B86",
  green: "#4CAF50",
  lime: "#00E676",
  maroon: "#880E4F",
  navy: "#311B92",
  olive: "#808000",
  orange: "#FF9800",
  purple: "#9C27B0",
  red: "#FF5252",
  silver: "#B2B5BE",
  teal: "#00897B",
  white: "#FFFFFF",
  yellow: "#FFEB3B"
};
var WEEK_DEFAULT = "#F4D415";
var DAY_DEFAULT = "#7497DF";
var WEEK_TRANSPARENCY = 50;
var DAY_TRANSPARENCY = 20;
var MAX_LINES = 50;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const weekColour = String(color.new(COLOURS[cfg.weekLineColour] ?? WEEK_DEFAULT, WEEK_TRANSPARENCY));
  const dayColour = String(color.new(COLOURS[cfg.dayLineColour] ?? DAY_DEFAULT, DAY_TRANSPARENCY));
  const lineStyle = (s) => s === "dashed" ? "dashed" : s === "dotted" ? "dotted" : "solid";
  const weekStartDay = Math.max(0, DAYS.indexOf(cfg.weekStart)) + 1;
  const dot = String(color.new(COLOURS.silver, 100));
  const longNames = !cfg.shortDayLabel && cfg.showDow && !cfg.showOn1Hour;
  const names = [
    ["Mon", "Monday", COLOURS[cfg.mondayColor]],
    ["Tues", "Tuesday", COLOURS[cfg.tuesdayColor]],
    ["Wed", "Wednesday", COLOURS[cfg.wednesdayColor]],
    ["Thu", "Thursday", COLOURS[cfg.thursdayColor]],
    ["Fri", "Friday", COLOURS[cfg.fridayColor]]
  ];
  const weekBg = "rgba(244, 212, 21, 0.4)";
  const dayBg = "rgba(116, 151, 223, 0.1)";
  let TZ = "Etc/UTC";
  let newDayStartTime = 17;
  let dayLabelStartTime = 1;
  return {
    // the chart timeframe from the bar spacing and the time unit of the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      TZ = timezoneOf(chart);
      newDayStartTime = 17;
      dayLabelStartTime = 1;
      if (TZ === "Etc/UTC") {
        newDayStartTime += 5;
        dayLabelStartTime += 5;
      }
      const period = chartTimeframe(bars, chart);
      const isdwm = period !== "" && timeframe.info(period).isdwm;
      const longHours = period === "120" || period === "240" || period === "180" || period === "360";
      const s = {
        created: [],
        markers: [],
        bgColors: [],
        ms: bars.length > 0 && bars[0].time >= 1e12,
        validDay: !(isdwm || period === "60" && !cfg.showOn1Hour || longHours),
        validWeek: !(isdwm || longHours),
        shortNames: cfg.shortDayLabel && cfg.showDow || cfg.showDow && period === "60" && cfg.showOn1Hour,
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.created, s.markers, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const tMs = s.ms ? t : t * 1e3;
      const hour = pineTime.hour(tMs, TZ);
      const minute = pineTime.minute(tMs, TZ);
      const dow = pineTime.dayofweek(tMs, TZ);
      const isNewWeek = dow === weekStartDay;
      const isStartTime = hour === newDayStartTime && minute === 0;
      const week = s.validWeek && cfg.weekToggle && isNewWeek && isStartTime;
      const day = s.validDay && cfg.dayToggle && !isNewWeek && isStartTime;
      const vline = (time, css, style, width) => {
        s.created.push({ time1: time, price1: 0, time2: time, price2: 1, extend: "both", color: css, style, width });
      };
      if (!cfg.showAsBackground) {
        if (week)
          vline(t, weekColour, lineStyle(cfg.weekLineStyle), cfg.weekLineWidth);
        if (day)
          vline(t, dayColour, lineStyle(cfg.dayLineStyle), cfg.dayLineWidth);
      } else {
        if (week)
          s.bgColors.push({ id: "bgcolor0", time: t, color: weekBg });
        if (day)
          for (let k = 0; k < 4; k++)
            s.bgColors.push({ id: `bgcolor${k + 1}`, time: t, color: dayBg });
      }
      if (s.validDay && hour === dayLabelStartTime && minute === 0 && dow >= 2 && dow <= 6) {
        const [shortText, longText, textColor] = names[dow - 2];
        const marker = (text, id) => ({
          id,
          time: t,
          position: "bottom",
          shape: "circle",
          color: dot,
          text,
          textColor,
          size: "tiny"
        });
        if (s.shortNames)
          s.markers.push(marker(shortText, `shape${dow - 2}`));
        if (longNames)
          s.markers.push(marker(longText, `shape${dow + 3}`));
      }
    },
    result(s) {
      const k = s.created.length;
      const kept = k <= MAX_LINES + 5 ? k : MAX_LINES + (k - MAX_LINES - 6) % 6;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        lines: s.created.slice(k - kept)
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
var FxnWeekAndDaySeparator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FxnWeekAndDaySeparator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
