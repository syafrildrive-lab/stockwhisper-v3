import {
  mintickOf,
  symbolTypeOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";
import {
  barInterval
} from "./chunk-KSXRRFTI.js";

// src/community/ict-algorithmic-macro-tracker-by-toodegrees.ts
import {
  ta,
  Series,
  line,
  label,
  box,
  time as ptime,
  timeframe,
  periodClose,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  macroColor: "#000000",
  mode: "On Chart",
  showLabel: true,
  showTime: false,
  projections: false,
  paneColor: "#4CAF504D",
  show1: false,
  show2: false,
  show3: true,
  show4: true,
  show5: true,
  show6: false,
  show7: false,
  show8: false,
  show9: false,
  show10: true,
  show11: true,
  show12: true,
  show13: true,
  show14: true,
  show17: false,
  show18: false,
  show19: false,
  show20: false,
  show21: false,
  show22: false,
  show23: false,
  show24: false,
  show15: true,
  showPM1: true,
  show16: true
};
var MACROS = [
  ["show1", 0, 50, 1, 10, "00:50 - 1:10"],
  ["show2", 1, 50, 2, 10, "1:50 - 2:10"],
  ["show3", 2, 50, 3, 10, "2:50 - 3:10"],
  ["show4", 3, 50, 4, 10, "3:50 - 4:10"],
  ["show5", 4, 50, 5, 10, "4:50 - 5:10"],
  ["show6", 5, 50, 6, 10, "5:50 - 6:10"],
  ["show7", 6, 50, 7, 10, "6:50 - 7:10"],
  ["show8", 7, 50, 8, 10, "7:50 - 8:10"],
  ["show9", 8, 50, 9, 10, "8:50 - 9:10"],
  ["show10", 9, 50, 10, 10, "9:50 - 10:10"],
  ["show11", 10, 50, 11, 10, "10:50 - 11:10"],
  ["show12", 11, 50, 12, 10, "11:50 - 12:10"],
  ["show13", 12, 50, 13, 10, "12:50 - 13:10"],
  ["show14", 13, 50, 14, 10, "13:50 - 14:10"],
  ["show15", 14, 50, 15, 10, "14:50 - 15:10"],
  ["show16", 15, 50, 16, 10, "15:50 - 16:10"],
  ["show17", 16, 50, 17, 10, "16:50 - 17:10"],
  ["show18", 17, 50, 18, 10, "17:50 - 18:10"],
  ["show19", 18, 50, 19, 10, "18:50 - 19:10"],
  ["show20", 19, 50, 20, 10, "19:50 - 20:10"],
  ["show21", 20, 50, 21, 10, "20:50 - 21:10"],
  ["show22", 21, 50, 22, 10, "21:50 - 22:10"],
  ["show23", 22, 50, 23, 10, "22:50 - 23:10"],
  ["show24", 23, 50, 0, 10, "23:50 - 00:10"],
  ["showPM1", 15, 15, 15, 45, "15:15 - 15:45"]
];
var hourly = (key, title, defval) => ({ id: key, type: "bool", title, defval, group: "Hourly Macros" });
var pm = (key, title, defval) => ({ id: key, type: "bool", title, defval, group: "Last Hour NY PM Macros" });
var inputConfig = [
  { id: "macroColor", type: "color", title: "Macro Color", defval: "#000000", inline: "main" },
  {
    id: "mode",
    type: "string",
    title: "",
    defval: "On Chart",
    options: ["On Chart", "New Pane"],
    inline: "main",
    tooltip: 'When "New Pane" is selected, make sure you move the indicator to a New Pane as well, it is not automatic.'
  },
  { id: "showLabel", type: "bool", title: "Macro Label?", defval: true, inline: "sh" },
  { id: "showTime", type: "bool", title: "Show Time?", defval: false, inline: "sh" },
  { id: "projections", type: "bool", title: "Macro Projections?", defval: false, inline: "sh", tooltip: "Extends On Chart Macro lines towards price." },
  { id: "paneColor", type: "color", title: "Macro Color", defval: "#4CAF504D", inline: "bc", tooltip: 'Visible only in "New Pane" mode' },
  hourly("show1", "00:50 - 01:10", false),
  hourly("show2", "01:50 - 02:10", false),
  hourly("show3", "02:50 - 03:10", true),
  hourly("show4", "03:50 - 04:10", true),
  hourly("show5", "04:50 - 05:10", true),
  hourly("show6", "05:50 - 06:10", false),
  hourly("show7", "06:50 - 07:10", false),
  hourly("show8", "07:50 - 08:10", false),
  hourly("show9", "08:50 - 09:10", false),
  hourly("show10", "09:50 - 10:10", true),
  hourly("show11", "10:50 - 11:10", true),
  hourly("show12", "11:50 - 12:10", true),
  hourly("show13", "12:50 - 13:10", true),
  hourly("show14", "13:50 - 14:10", true),
  hourly("show17", "16:50 - 17:10", false),
  hourly("show18", "17:50 - 18:10", false),
  hourly("show19", "18:50 - 19:10", false),
  hourly("show20", "19:50 - 20:10", false),
  hourly("show21", "20:50 - 21:10", false),
  hourly("show22", "21:50 - 22:10", false),
  hourly("show23", "22:50 - 23:10", false),
  hourly("show24", "23:50 - 00:10", false),
  pm("show15", "14:50 - 15:10", true),
  pm("showPM1", "15:15 - 15:45", true),
  pm("show16", "15:50 - 16:10", true)
];
var plotConfig = [];
var metadata = {
  title: "ICT Algorithmic Macro Tracker\xB0 (Open-Source) by toodegrees",
  shortTitle: "Macro Tracker\xB0",
  overlay: true
};
var MAX_OBJECTS = 500;
var ONE_DAY_MS = 864e5;
var NO_COLOR = "#FFFFFF00";
var BOX_TEXT = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function isMacro(h, m, hs, ms, he, me) {
  if (h === hs)
    return hs !== he ? m >= ms : m >= ms && m < me;
  return h > hs ? h === he ? m < me : h < he : false;
}
function closeTimes(bars, tf, unit, chart) {
  const fallback = bars.map((b) => b.time * unit + barInterval(bars) * unit);
  if (!chart || !hasCalendar(chart) || tf === "")
    return fallback;
  try {
    const context = {
      timeframe: tf,
      timezone: chart.timezone,
      session: chart.session,
      regularSession: chart.regularSession,
      timeUnit: unit === 1 ? "ms" : "s"
    };
    return bars.map((b, i) => {
      const v = periodClose(b.time, tf, context);
      return Number.isNaN(v) ? fallback[i] : v;
    });
  } catch {
    return fallback;
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const unit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const tick = mintickOf(chart);
  const tz = timezoneOf(chart);
  const crypto = symbolTypeOf(chart) === "crypto";
  const tf = chartTimeframe(bars, chart);
  const length = tf === "" ? 0 : Math.trunc(timeframe.in_seconds("15") / timeframe.in_seconds(tf));
  if (n > 0 && !(length > 0)) {
    throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'highest' function. It must be > 0.");
  }
  const highest = n > 0 ? ta.highest(new Series(bars, (b) => b.high), length).toArray().map((v) => v ?? NaN) : [];
  const closeMs = closeTimes(bars, tf, unit, chart);
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  const EXT = [];
  const LBL = [];
  const onChart = cfg.mode === "On Chart";
  const active = MACROS.filter(([key]) => cfg[key]).map(([key, hs, ms, he, me, text]) => ({
    key,
    hs,
    ms,
    he,
    me,
    text,
    lines: [],
    boxes: [],
    prev: false,
    plotNP: false
  }));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = b.time * unit;
    const oneBarMS = closeMs[i] - t;
    const one = highest[i] + tick * 10;
    const yBtm = one;
    const yTop = one + tick * 5;
    const h = ptime.hour(t, "America/New_York");
    const m = ptime.minute(t, "America/New_York");
    const friday = ptime.dayofweek(t, tz) === 6 && !crypto;
    for (const mac of active) {
      const inMacro = isMacro(h, m, mac.hs, mac.ms, mac.he, mac.me);
      const prev = mac.prev;
      const tt = `MACRO
${mac.text}`;
      if (onChart) {
        const LINES = mac.lines;
        const txt = cfg.showTime ? `MACRO
${mac.text}` : "MACRO";
        if (!prev && inMacro) {
          const vline1 = line.new(t, yBtm, t, yTop, "bar_time", void 0, cfg.macroColor);
          LINES.push(vline1);
          LINES.push(line.new(t, yTop, t + oneBarMS, yTop, "bar_time", void 0, cfg.macroColor));
          if (cfg.projections) {
            EXT.push(line.new(t, b.high, t, line.get_y2(vline1), "bar_time", void 0, cfg.macroColor, "dotted"));
          }
          LBL.push(label.new(
            t,
            line.get_y2(LINES[LINES.length - 2]),
            cfg.showLabel ? txt : "",
            "bar_time",
            "price",
            NO_COLOR,
            "label_down",
            cfg.macroColor,
            "small",
            void 0,
            tt
          ));
        }
        if (prev && !inMacro && LINES.length > 0 && LBL.length > 0) {
          const vline2 = line.new(t, yBtm, t, yTop, "bar_time", void 0, cfg.macroColor);
          const first = LINES[LINES.length - 2];
          label.set_x(LBL[LBL.length - 1], Math.round((line.get_x1(first) + t) / 2));
          if (gt(yTop, line.get_y2(first))) {
            line.set_y2(first, yTop);
            line.set_y1(LINES[LINES.length - 1], yTop);
            line.set_y2(LINES[LINES.length - 1], yTop);
            label.set_y(LBL[LBL.length - 1], yTop);
          } else if (lt(yTop, line.get_y2(first))) {
            line.set_y2(vline2, line.get_y2(first));
          }
          if (cfg.projections) {
            EXT.push(line.new(t, b.high, t, line.get_y2(vline2), "bar_time", void 0, cfg.macroColor, "dotted"));
          }
          LINES.push(vline2);
        }
        if (LINES.length > 0 && LBL.length > 0 && inMacro) {
          const first = LINES[LINES.length - 2];
          const last = LINES[LINES.length - 1];
          label.set_x(LBL[LBL.length - 1], Math.round((line.get_x1(first) + t) / 2));
          if (gt(b.high, line.get_y2(last) - tick * 10)) {
            line.set_y2(first, b.high + tick * 10);
            line.set_y1(last, b.high + tick * 10);
            line.set_y2(last, b.high + tick * 10);
            label.set_y(LBL[LBL.length - 1], b.high + tick * 10);
          }
          if (line.get_x2(last) === t)
            line.set_x2(last, t + oneBarMS);
        }
      } else {
        const BOXES = mac.boxes;
        const dly = friday ? ONE_DAY_MS * 3 : ONE_DAY_MS;
        if (!prev && inMacro) {
          BOXES.push(box.new(
            t + dly,
            2,
            t + dly,
            0,
            cfg.macroColor,
            void 0,
            void 0,
            void 0,
            "bar_time",
            cfg.paneColor,
            void 0,
            void 0,
            BOX_TEXT
          ));
          mac.plotNP = true;
        }
        if (prev && !inMacro && BOXES.length > 0) {
          const last = BOXES[BOXES.length - 1];
          box.set_right(last, t + dly);
          mac.plotNP = false;
          label.new(
            Math.round((box.get_left(last) + box.get_right(last)) / 2),
            1,
            "\u24D8\n\n\n\n\n\n",
            "bar_time",
            "price",
            NO_COLOR,
            "label_center",
            cfg.macroColor,
            "small",
            void 0,
            tt
          );
        }
        if (inMacro && mac.plotNP)
          box.set_right(BOXES[BOXES.length - 1], t + dly);
      }
      mac.prev = inMacro;
    }
    const cleanLines = (A) => {
      if (A.length > 300) {
        for (let k = 0; k <= 3; k++)
          line.delete(A.shift());
      }
    };
    for (const mac of active)
      cleanLines(mac.lines);
    cleanLines(EXT);
    if (LBL.length > 100)
      label.delete(LBL.shift());
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars, unit === 1 ? "ms" : "s")
  };
}
var IctAlgorithmicMacroTracker = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IctAlgorithmicMacroTracker,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
