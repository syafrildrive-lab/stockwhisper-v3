import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/multi-time-frame-candles-with-volume-info-3d.ts
import {
  str,
  timeframe,
  line,
  label,
  periodClose,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  timeframe: "D",
  numofcandles: 8,
  colorup: "#00E676",
  colordown: "#FF5252",
  colorwick: "#787B86",
  colorvolup: "#b2b5be",
  colorvoldown: "#787b86",
  colortimeclose: "#2196F3",
  colorshadow: "#363A45",
  backcolor: "#5d606b",
  candlewidth: 30,
  startbar: 15,
  effect3d: true
};
var inputConfig = [
  { id: "timeframe", type: "timeframe", title: "Time Frame", defval: "D" },
  { id: "numofcandles", type: "int", title: "Number of Candles", defval: 8, min: 1, max: 10 },
  { id: "colorup", type: "color", title: "Color Up", defval: "#00E676" },
  { id: "colordown", type: "color", title: "Color Down", defval: "#FF5252" },
  { id: "colorwick", type: "color", title: "Wick Color", defval: "#787B86" },
  { id: "colorvolup", type: "color", title: "Volume Color Up", defval: "#b2b5be" },
  { id: "colorvoldown", type: "color", title: "Volume Color Down", defval: "#787b86" },
  { id: "colortimeclose", type: "color", title: "Time Text Color", defval: "#2196F3" },
  { id: "colorshadow", type: "color", title: "Shadow Color", defval: "#363A45" },
  { id: "backcolor", type: "color", title: "Background Color", defval: "#5d606b" },
  { id: "candlewidth", type: "int", title: "Candle Width", defval: 30, min: 1, max: 40 },
  { id: "startbar", type: "int", title: "Start Bar", defval: 15, min: 15 },
  { id: "effect3d", type: "bool", title: "3D Effect", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Multi Time Frame Candles with Volume",
  shortTitle: "Multi Time Frame Candles with Volume",
  overlay: false
};
var MAX_LINES = 100;
var BLUE = "#2196F3";
var WHITE = "#FFFFFF";
var GRAY = "#787B86";
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function timetostring(t) {
  const d = Math.floor(t / 86400);
  const h = Math.floor((t - d * 86400) / 3600);
  const m = Math.floor((t - d * 86400 - h * 3600) / 60);
  const s = Math.floor(t - d * 86400 - h * 3600 - m * 60);
  let ret = d > 0 ? `${str.tostring(d)}D ` : "";
  ret += h > 0 ? `${str.tostring(h)}H ` : "";
  ret += m > 0 ? `${str.tostring(m)}m ` : "";
  if (d === 0)
    ret += s > 0 ? `${str.tostring(s)}s ` : "";
  return ret;
}
function getVol(vol) {
  if (vol >= 1e9)
    return [vol / 1e9, "B"];
  if (vol >= 1e6)
    return [vol / 1e6, "M"];
  if (vol >= 1e3)
    return [vol / 1e3, "K"];
  return [vol, ""];
}
function lastTimeClose(bars, tf, chart) {
  const n = bars.length;
  const unit = bars[0].time >= 1e12 ? 1 : 1e3;
  const chartTf = chartTimeframe(bars, chart);
  if (chartTf === "")
    return NaN;
  const context = hasCalendar(chart) ? { timeframe: chartTf, timezone: chart.timezone, session: chart.session, regularSession: chart.regularSession } : { timeframe: chartTf, timezone: "Etc/UTC", session: "24x7" };
  const ctx = { ...context, timeUnit: unit === 1 ? "ms" : "s" };
  const higher = tf.trim() !== "" && timeframe.in_seconds(tf) > timeframe.in_seconds(chartTf);
  if (!higher)
    return periodClose(bars[n - 1].time, chartTf, ctx);
  const periods = higherTimeframeBars(bars, tf, chart);
  const latest = periods.latest[n - 1];
  if (latest < 0)
    return NaN;
  return periodClose(bars[periods.first[latest]].time, tf, ctx);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const num = Math.trunc(cfg.numofcandles);
  const width = Math.trunc(cfg.candlewidth);
  const startbar = Math.trunc(cfg.startbar);
  const effect3d = cfg.effect3d;
  const mintick = mintickOf(chart);
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  if (n === 0)
    return { ...result, bgColors: [], alerts: alertStates(alertConditions, bars, []) };
  const newHighFlags = new Array(n).fill(false);
  const newLowFlags = new Array(n).fill(false);
  const newbar = periodChanges(bars, cfg.timeframe, chart);
  resetDrawings({ line: MAX_LINES });
  const candles = new Array(num * 5).fill(NaN);
  const candlelines = [];
  const volumelines = [];
  const volumelabels = [];
  const shadows = [];
  const volzeroline = varDrawing();
  const highline = varDrawing();
  const lowline = varDrawing();
  let clock;
  const distance = 8;
  const sdistanceX = 1;
  const bgColors = [];
  const nowMs = nowOf(chart);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const volume = b.volume ?? NaN;
    if (newbar[i]) {
      for (let x = num * 5 - 1; x >= 5; x--)
        candles[x] = candles[x - 5];
      candles[0] = b.open;
      candles[1] = b.high;
      candles[2] = b.low;
      candles[3] = b.close;
      candles[4] = volume;
    } else {
      candles[1] = Math.max(candles[1], b.high);
      candles[2] = Math.min(candles[2], b.low);
      candles[3] = b.close;
      candles[4] = candles[4] + volume;
    }
    if (i === 0) {
      for (let x = 0; x < num; x++) {
        if (effect3d) {
          shadows[x * 4] = line.new(i, b.close, i, b.close, "bar_index", "none", cfg.colorshadow, "solid", width);
          shadows[x * 4 + 1] = line.new(i, b.close, i, b.close, "bar_index", "none", cfg.colorshadow, "solid", 3);
          shadows[x * 4 + 2] = line.new(i, b.close, i, b.close, "bar_index", "none", cfg.colorshadow, "solid", 3);
          shadows[x * 4 + 3] = line.new(i, b.close, i, b.close, "bar_index", "none", cfg.colorshadow, "solid", width);
        }
        candlelines[x * 3] = line.new(i, b.close, i, b.close, "bar_index", "none", BLUE, "solid", width);
        candlelines[x * 3 + 1] = line.new(i, b.close, i, b.close, "bar_index", "none", effect3d ? WHITE : cfg.colorwick, "solid", 3);
        candlelines[x * 3 + 2] = line.new(i, b.close, i, b.close, "bar_index", "none", effect3d ? WHITE : cfg.colorwick, "solid", 3);
        volumelines[x] = line.new(i, b.close, i, b.close, "bar_index", "none", BLUE, "solid", width);
        volumelabels[x] = label.new(i, b.close, "", "bar_index", "price", BLUE, "none", BLUE);
      }
    }
    let maxlevel = arrayMin(candles);
    let minlevel = arrayMax(candles);
    const volarray = [];
    for (let x = 0; x < num; x++) {
      maxlevel = Math.max(maxlevel, candles[x * 5 + 1]);
      minlevel = Math.min(minlevel, candles[x * 5 + 2]);
      volarray.push(candles[x * 5 + 4]);
    }
    if (effect3d)
      bgColors.push({ time: b.time, color: cfg.backcolor });
    const cw = (maxlevel - minlevel) / 20;
    const volzerolevel = minlevel - 0.5 * (maxlevel - minlevel);
    const norm = 0.45 * (maxlevel - minlevel);
    const maxvol = arrayMax(volarray);
    for (let x = 0; x < num; x++)
      volarray[x] = norm * volarray[x] / maxvol;
    if (!effect3d) {
      if (!volzeroline.value) {
        volzeroline.value = line.new(i, volzerolevel, i - 1, volzerolevel, "bar_index", "both", GRAY, "dotted");
      }
      line.set_xy1(volzeroline.value, i, volzerolevel);
      line.set_xy2(volzeroline.value, i - 1, volzerolevel);
    }
    const sdistanceY = -cw;
    const startloc = i - startbar;
    if (i === 0) {
      clock = label.new(startloc, b.close, "", "bar_index", "price", BLUE, "none", cfg.colortimeclose);
    }
    label.set_xy(clock, startloc + 9, candles[0]);
    if (i === n - 1) {
      const timeclose = (lastTimeClose(bars, cfg.timeframe, chart) - nowMs) / 1e3;
      label.set_text(clock, timetostring(timeclose));
    }
    const newhigh = eq(b.high, maxlevel);
    const newlow = eq(b.low, minlevel);
    newHighFlags[i] = newhigh;
    newLowFlags[i] = newlow;
    if (highline.value)
      line.delete(highline.value);
    if (lowline.value)
      line.delete(lowline.value);
    if (newhigh && num > 1) {
      let h = candles[7];
      for (let x = 1; x < num; x++)
        h = Math.max(h, candles[x * 5 + 1]);
      highline.value = line.new(startloc - 8 * (num - 1) - 2, h, startloc - 3, h, "bar_index", "none", BLUE, "solid", 3);
    }
    if (newlow && num > 1) {
      let l = candles[6];
      for (let x = 1; x < num; x++)
        l = Math.min(l, candles[x * 5 + 2]);
      lowline.value = line.new(startloc - 8 * (num - 1) - 2, l, startloc - 3, l, "bar_index", "none", BLUE, "solid", 3);
    }
    if (effect3d) {
      const fade = newhigh || newlow;
      for (let x = 0; x < num; x++) {
        const sx = startloc - x * distance + sdistanceX;
        const o = candles[x * 5];
        const c = candles[x * 5 + 3];
        line.set_xy1(shadows[x * 4], sx, o + sdistanceY);
        line.set_xy2(shadows[x * 4], sx, c + sdistanceY);
        line.set_color(shadows[x * 4], fade ? "rgba(255, 255, 255, 0.05)" : cfg.colorshadow);
        line.set_xy1(shadows[x * 4 + 1], sx, Math.max(o, c) + sdistanceY);
        line.set_xy2(shadows[x * 4 + 1], sx, candles[x * 5 + 1] + sdistanceY);
        line.set_color(shadows[x * 4 + 1], fade ? "rgba(255, 255, 255, 0)" : cfg.colorshadow);
        line.set_xy1(shadows[x * 4 + 2], sx, Math.min(o, c) + sdistanceY);
        line.set_xy2(shadows[x * 4 + 2], sx, candles[x * 5 + 2] + sdistanceY);
        line.set_color(shadows[x * 4 + 2], fade ? "rgba(255, 255, 255, 0)" : cfg.colorshadow);
        line.set_xy1(shadows[x * 4 + 3], sx, volzerolevel + sdistanceY);
        line.set_xy2(shadows[x * 4 + 3], sx, volarray[x] + volzerolevel + sdistanceY);
      }
    }
    for (let x = 0; x < num; x++) {
      const cx = startloc - x * distance;
      const o = candles[x * 5];
      const c = candles[x * 5 + 3];
      const up = c >= o || eq(c, o);
      line.set_xy1(volumelines[x], cx, volzerolevel);
      line.set_xy2(volumelines[x], cx, volarray[x] + volzerolevel);
      line.set_color(volumelines[x], up ? cfg.colorvolup : cfg.colorvoldown);
      const [rvol, rmul] = getVol(candles[x * 5 + 4]);
      label.set_xy(volumelabels[x], cx, volzerolevel - 0.2 * (maxlevel - minlevel));
      label.set_text(volumelabels[x], str.tostring(rvol, "#.##") + rmul);
      label.set_textcolor(volumelabels[x], up ? cfg.colorup : cfg.colordown);
      const candleh = eq(c, o) ? mintick : 0;
      line.set_xy1(candlelines[x * 3], cx, o);
      line.set_xy2(candlelines[x * 3], cx, c + candleh);
      line.set_color(candlelines[x * 3], up ? cfg.colorup : cfg.colordown);
      line.set_xy1(candlelines[x * 3 + 1], cx, Math.max(o, c));
      line.set_xy2(candlelines[x * 3 + 1], cx, candles[x * 5 + 1]);
      line.set_xy1(candlelines[x * 3 + 2], cx, Math.min(o, c));
      line.set_xy2(candlelines[x * 3 + 2], cx, candles[x * 5 + 2]);
    }
  }
  setDrawingBar(null);
  return { ...result, bgColors, ...drawingOutputs(bars), alerts: alertStates(alertConditions, bars, [newHighFlags, newLowFlags]) };
}
var alertConditions = [
  { id: "alert0", title: "New High", message: "New High" },
  { id: "alert1", title: "New Low", message: "New Low" }
];
function arrayMin(a) {
  let m = NaN;
  for (const v of a)
    if (!Number.isNaN(v) && (Number.isNaN(m) || v < m))
      m = v;
  return m;
}
function arrayMax(a) {
  let m = NaN;
  for (const v of a)
    if (!Number.isNaN(v) && (Number.isNaN(m) || v > m))
      m = v;
  return m;
}
var MultiTimeFrameCandlesWithVolumeInfo3d = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MultiTimeFrameCandlesWithVolumeInfo3d,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
