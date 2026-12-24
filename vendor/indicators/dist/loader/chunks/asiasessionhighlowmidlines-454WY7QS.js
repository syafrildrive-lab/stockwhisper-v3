import {
  timezoneOf
} from "./chunk-H55OUSQC.js";

// src/community/asiasessionhighlowmidlines.ts
import {
  line,
  box,
  time as pineTime,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs,
  barInterval
} from "oakscriptjs";
var defaultInputs = {
  tradeRange: "1800-0200",
  rColor: "#00BCD4",
  rStyle: "sol",
  rWidth: 1,
  mColor: "#FF9800",
  mStyle: "sol",
  mWidth: 1,
  bgColor: "rgba(0, 188, 212, 0.3)"
};
var STYLE_OPTIONS = ["sol", "dot", "dsh", "ab", "al", "ar"];
var inputConfig = [
  { id: "tradeRange", type: "session", title: "Session", defval: "1800-0200" },
  { id: "rColor", type: "color", title: "Level Color", defval: "#00BCD4" },
  { id: "rStyle", type: "string", title: "Level Style", defval: "sol", options: STYLE_OPTIONS },
  { id: "rWidth", type: "int", title: "Level Width", defval: 1 },
  { id: "mColor", type: "color", title: "MA Level Color", defval: "#FF9800" },
  { id: "mStyle", type: "string", title: "MA Level Style", defval: "sol", options: STYLE_OPTIONS },
  { id: "mWidth", type: "int", title: "MA Level Width", defval: 1 },
  { id: "bgColor", type: "color", title: "Background Color", defval: "rgba(0, 188, 212, 0.3)" }
];
var plotConfig = [];
var drawingKinds = ["line", "box"];
var metadata = {
  title: "AsiaSessionHighLowMidLines",
  shortTitle: "AsiaSessionHighLowMidLines",
  overlay: true
};
var LINE_STYLE = {
  sol: "solid",
  dot: "dotted",
  dsh: "dashed",
  ab: "arrow_both",
  al: "arrow_left",
  ar: "arrow_right"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var EIGHT_HOURS = 8 * 60 * 60 * 1e3;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tz = timezoneOf(chart);
  const rStyle = LINE_STYLE[cfg.rStyle] ?? "solid";
  const mStyle = LINE_STYLE[cfg.mStyle] ?? "solid";
  const session = cfg.tradeRange.includes(":") ? cfg.tradeRange : `${cfg.tradeRange}:23456`;
  const ms = n > 0 && bars[0].time < 1e12 ? 1e3 : 1;
  const barMs = barInterval(bars) * ms;
  resetDrawings({ line: 50, box: 50, label: 50 });
  const l01 = varDrawing();
  const l02 = varDrawing();
  const l01s1 = varDrawing();
  const l02s1 = varDrawing();
  const maLine = varDrawing();
  const box1 = varDrawing();
  const boxCur = varDrawing();
  let refHigh = NaN;
  let refLow = NaN;
  let x = NaN;
  let prevAllowed = false;
  let l01x1 = NaN, l01x2 = NaN, l01y1 = NaN, l01y2 = NaN;
  let l02x1 = NaN, l02x2 = NaN, l02y1 = NaN, l02y2 = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1, n - 1);
    const b = bars[i];
    const t = b.time * ms;
    const allowed = pineTime.inSession(t, session, tz, barMs);
    const newSession = allowed && !prevAllowed;
    refHigh = newSession ? b.high : allowed && prevAllowed ? gt(b.high, refHigh) ? b.high : refHigh : refHigh;
    refLow = newSession ? b.low : allowed && prevAllowed ? lt(b.low, refLow) ? b.low : refLow : refLow;
    if (newSession)
      x = t;
    if (newSession) {
      l01s1.value = line.new(l01x1, l01y1, l01x2, l01y2, "bar_time", "none", cfg.rColor, rStyle, cfg.rWidth);
      l02s1.value = line.new(l02x1, l02y1, l02x2, l02y2, "bar_time", "none", cfg.rColor, rStyle, cfg.rWidth);
      boxCur.value = box.new(l01x1, l01y1, l01x2 - EIGHT_HOURS, l02y2, "#FFFFFF", 0, "solid", "none", "bar_time", cfg.bgColor);
      maLine.value = line.new(
        Math.floor((l01x1 + l02x1) / 2),
        (l01y1 + l02y1) / 2,
        Math.floor((l01x2 + l02x2) / 2),
        (l01y2 + l02y2) / 2,
        "bar_time",
        "none",
        cfg.rColor,
        rStyle,
        cfg.rWidth
      );
    }
    if (allowed && !newSession) {
      if (l01.value)
        line.delete(l01.value);
      if (l02.value)
        line.delete(l02.value);
      if (maLine.value)
        line.delete(maLine.value);
      if (box1.value)
        box.delete(box1.value);
      l01.value = line.new(x, refHigh, t + EIGHT_HOURS, refHigh, "bar_time", "none", cfg.rColor, rStyle, cfg.rWidth);
      l02.value = line.new(x, refLow, t + EIGHT_HOURS, refLow, "bar_time", "none", cfg.rColor, rStyle, cfg.rWidth);
      maLine.value = line.new(
        x,
        (refHigh + refLow) / 2,
        t + EIGHT_HOURS,
        (refHigh + refLow) / 2,
        "bar_time",
        "none",
        cfg.mColor,
        mStyle,
        cfg.mWidth
      );
      box1.value = box.new(x, refHigh, t, refLow, "#FFFFFF", 0, "solid", "none", "bar_time", cfg.bgColor);
    }
    if (!allowed && prevAllowed && !newSession) {
      const a = l01.value;
      const c = l02.value;
      l01x1 = a ? line.get_x1(a) : NaN;
      l01x2 = a ? line.get_x2(a) : NaN;
      l01y1 = a ? line.get_y1(a) : NaN;
      l01y2 = a ? line.get_y2(a) : NaN;
      l02x1 = c ? line.get_x1(c) : NaN;
      l02x2 = c ? line.get_x2(c) : NaN;
      l02y1 = c ? line.get_y1(c) : NaN;
      l02y2 = c ? line.get_y2(c) : NaN;
    }
    prevAllowed = allowed;
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: out.lines ?? [],
    boxes: out.boxes ?? []
  };
}
var AsiaSessionHighLowMidLines = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  AsiaSessionHighLowMidLines,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
