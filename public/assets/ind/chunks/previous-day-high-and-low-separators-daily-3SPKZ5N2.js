import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/previous-day-high-and-low-separators-daily.ts
import {
  color,
  str,
  time as ptime,
  timeframe,
  taCore,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  utcOffset: 0,
  dailySeparatorColor: "#FF9800",
  dailySeparatorStyleInput: "Solid",
  dailySeparatorWidthInput: 1,
  dailySeparatorLabelTextColor: "#FFFFFF",
  weeklySeparatorColorInput: "#787B86",
  weeklySeparatorStyleInput: "Solid",
  weeklySeparatorWidthInput: 3,
  prevDayHLColorInput: "#787B86",
  prevDayHLTextColorInput: "#FF9800",
  prevDayHLStyleInput: "Dotted",
  prevDayHLWidthInput: 3
};
var DAILY = "Daily Separator";
var WEEKLY = "Weekly Separator";
var PREV = "Previous Day H&L";
var inputConfig = [
  { id: "utcOffset", type: "int", title: "UTC Offset (in hours)", defval: 0, min: -12, max: 12 },
  { id: "dailySeparatorColor", type: "color", title: "Color", defval: "#FF9800", group: DAILY },
  { id: "dailySeparatorStyleInput", type: "string", title: "Style", defval: "Solid", options: ["Solid", "Dotted"], group: DAILY },
  { id: "dailySeparatorWidthInput", type: "int", title: "Width", defval: 1, min: 1, group: DAILY },
  { id: "dailySeparatorLabelTextColor", type: "color", title: "Label Text Color", defval: "#FFFFFF", group: DAILY },
  { id: "weeklySeparatorColorInput", type: "color", title: "Color", defval: "#787B86", group: WEEKLY },
  { id: "weeklySeparatorStyleInput", type: "string", title: "Style", defval: "Solid", options: ["Solid", "Dotted"], group: WEEKLY },
  { id: "weeklySeparatorWidthInput", type: "int", title: "Width", defval: 3, min: 1, group: WEEKLY },
  { id: "prevDayHLColorInput", type: "color", title: "Color", defval: "#787B86", group: PREV },
  { id: "prevDayHLTextColorInput", type: "color", title: "Text Color", defval: "#FF9800", group: PREV },
  { id: "prevDayHLStyleInput", type: "string", title: "Style", defval: "Dotted", options: ["Solid", "Dotted"], group: PREV },
  { id: "prevDayHLWidthInput", type: "int", title: "Width", defval: 3, min: 1, group: PREV }
];
var plotConfig = [];
var metadata = {
  title: "Previous Day High and Low + Separators Daily/Weekly",
  shortTitle: "Previous Day High and Low + Separators Daily/Weekly",
  overlay: true
};
var MAX_OBJECTS = 500;
var MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var WEEKDAYS_SHORT = ["", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var WEEKDAYS_FULL = ["", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tz = timezoneOf(chart);
  const msUnit = n > 0 && bars[0].time >= 1e12;
  const ms = (t) => msUnit ? t : t * 1e3;
  const offsetMs = Math.trunc(cfg.utcOffset) * 60 * 60 * 1e3;
  const dailyStyle = cfg.dailySeparatorStyleInput === "Solid" ? "solid" : "dotted";
  const weeklyStyle = cfg.weeklySeparatorStyleInput === "Solid" ? "solid" : "dotted";
  const transpColor = String(color.new("#FFFFFF", 100));
  const chartTf = chartTimeframe(bars, chart);
  let tfAuto = "W";
  if (chartTf !== "") {
    const info = timeframe.info(chartTf);
    const mult = info.multiplier;
    const isHourly = info.isminutes && mult % 60 === 0;
    const isMinuteLessThan30 = info.isminutes && mult < 30;
    tfAuto = info.isseconds || isMinuteLessThan30 ? "D" : isHourly ? "W" : info.isdaily ? "M" : info.isweekly || info.ismonthly ? "12M" : "W";
  }
  const levels = taCore.pivot_point_levels(
    "Traditional",
    periodChanges(bars, tfAuto, chart),
    false,
    bars.map((b) => b.high),
    bars.map((b) => b.low),
    bars.map((b) => b.close)
  );
  const pivot = levels[0];
  const boxTop = levels[5];
  const boxBottom = levels[4];
  const labelLevel = levels[6];
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  const topBox = varDrawing();
  const topBoxes = [];
  const bottomLabels = [];
  const highLine = varDrawing();
  const highLabel = varDrawing();
  const lowLine = varDrawing();
  const lowLabel = varDrawing();
  let prevDayHigh = NaN;
  let prevDayHighTime = NaN;
  let prevDayLow = NaN;
  let prevDayLowTime = NaN;
  let dayHigh = NaN;
  let dayHighTime = NaN;
  let dayLow = NaN;
  let dayLowTime = NaN;
  let prevDow = NaN;
  let prevWeek = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = ms(b.time);
    const dow = ptime.dayofweek(t + offsetMs, tz);
    const week = ptime.weekofyear(t + offsetMs, tz);
    const isNewDay = ne(dow, prevDow);
    const isNewWeek = ne(week, prevWeek);
    const isNewPivot = i > 0 && ne(pivot[i], pivot[i - 1]);
    if (isNewDay) {
      line.new(i, b.low, i, b.high, "bar_index", "both", cfg.dailySeparatorColor, dailyStyle, cfg.dailySeparatorWidthInput);
      topBox.value = box.new(
        i,
        boxTop[i],
        i,
        boxBottom[i],
        transpColor,
        1,
        "solid",
        "none",
        "bar_index",
        transpColor,
        WEEKDAYS_FULL[dow],
        "small",
        cfg.dailySeparatorColor,
        "center",
        "top"
      );
      topBoxes.push(topBox.value);
      const tl = t + offsetMs;
      const text = `${WEEKDAYS_SHORT[ptime.dayofweek(tl, tz)]} ${ptime.dayofmonth(tl, tz)} ${MONTHS[ptime.month(tl, tz)]} '${str.substring(String(ptime.year(tl, tz)), 2)} ${str.format_time(t, "HH:mm", tz)}`;
      bottomLabels.push(label.new(
        i,
        labelLevel[i],
        text,
        "bar_index",
        "price",
        cfg.dailySeparatorColor,
        "label_up",
        cfg.dailySeparatorLabelTextColor
      ));
    } else if (topBox.value) {
      box.set_right(topBox.value, i);
    }
    if (isNewPivot && topBoxes.length > 0) {
      let kept = 0;
      for (let k = 0; k < topBoxes.length; k++) {
        if (Number.isNaN(box.get_left(topBoxes[k])) && Number.isNaN(label.get_x(bottomLabels[k])))
          continue;
        box.set_top(topBoxes[k], boxTop[i]);
        box.set_bottom(topBoxes[k], boxBottom[i]);
        label.set_y(bottomLabels[k], labelLevel[i]);
        topBoxes[kept] = topBoxes[k];
        bottomLabels[kept] = bottomLabels[k];
        kept++;
      }
      topBoxes.length = kept;
      bottomLabels.length = kept;
    }
    if (isNewWeek) {
      line.new(i, b.low, i, b.high, "bar_index", "both", cfg.weeklySeparatorColorInput, weeklyStyle, cfg.weeklySeparatorWidthInput);
    }
    if (i === 0) {
      prevDayHigh = b.high;
      prevDayHighTime = t;
      prevDayLow = b.low;
      prevDayLowTime = t;
      dayHigh = b.high;
      dayHighTime = t;
      dayLow = b.low;
      dayLowTime = t;
    }
    if (isNewDay) {
      prevDayHigh = dayHigh;
      prevDayHighTime = dayHighTime;
      prevDayLow = dayLow;
      prevDayLowTime = dayLowTime;
      dayHigh = b.high;
      dayHighTime = t;
      dayLow = b.low;
      dayLowTime = t;
    } else if (i > 0) {
      if (lt(dayHigh, b.high)) {
        dayHigh = b.high;
        dayHighTime = t;
      }
      if (lt(b.low, dayLow)) {
        dayLow = b.low;
        dayLowTime = t;
      }
    }
    if (i === 0) {
      highLine.value = line.new(t, prevDayHigh, t, prevDayHigh, "bar_time", "none", cfg.prevDayHLColorInput, "solid", 1);
      highLabel.value = label.new(t, prevDayHigh, "HOD", "bar_time", "price", transpColor, "label_down", cfg.prevDayHLTextColorInput);
      lowLine.value = line.new(t, prevDayLow, t, prevDayLow, "bar_time", "none", cfg.prevDayHLColorInput, "solid", 1);
      lowLabel.value = label.new(t, prevDayLow, "LOD", "bar_time", "price", transpColor, "label_up", cfg.prevDayHLTextColorInput);
    }
    if (isNewDay) {
      line.set_xy1(highLine.value, prevDayHighTime, prevDayHigh);
      line.set_xy2(highLine.value, prevDayHighTime, prevDayHigh);
      label.set_xy(highLabel.value, prevDayHighTime, prevDayHigh);
      line.set_xy1(lowLine.value, prevDayLowTime, prevDayLow);
      line.set_xy2(lowLine.value, prevDayLowTime, prevDayLow);
      label.set_xy(lowLabel.value, prevDayLowTime, prevDayLow);
    } else {
      line.set_x2(highLine.value, t);
      label.set_x(highLabel.value, t);
      line.set_x2(lowLine.value, t);
      label.set_x(lowLabel.value, t);
    }
    prevDow = dow;
    prevWeek = week;
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, msUnit ? "ms" : "s");
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: out.lines ?? [],
    boxes: out.boxes ?? [],
    labels: out.labels ?? []
  };
}
var PreviousDayHighAndLowSeparatorsDaily = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PreviousDayHighAndLowSeparatorsDaily,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
