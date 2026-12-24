import {
  chartTimeframe,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/volume-profile-auto.ts
import {
  ta,
  color,
  line,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  getSourceSeries,
  timeframe
} from "oakscriptjs";
var defaultInputs = {
  i_size: 25,
  i_width: 15,
  aMax: 500,
  c_volH: "rgba(255, 152, 0, 0.6)",
  c_vol: "rgba(41, 98, 255, 0.35)",
  c_POC: "rgba(255, 0, 0, 0.6)",
  i_auto: true,
  periodL1: "60",
  periodH1: "D",
  visibleBarcolor: false
};
var AUTO_TOOLTIP = "Lower Timeframe = Monthly -> Higher Timeframe = 1 Year \nLower Timeframe = Weekly -> Higher Timeframe = 1 Month \nLower Timeframe = Daily -> Higher Timeframe = 1 Week \nLower Timeframe = Hourly -> Higher Timeframe = 1 Day \nLower Timeframe = Minutes -> Higher Timeframe = 1 Hour \nLower Timeframe = Seconds -> Higher Timeframe = 1 Minute";
var inputConfig = [
  { id: "i_size", type: "int", title: "parts", defval: 25, min: 5, max: 50 },
  { id: "i_width", type: "int", title: "max width", defval: 15 },
  { id: "aMax", type: "int", title: "max lines", defval: 500, max: 500 },
  { id: "c_volH", type: "color", title: "color vol max", defval: "rgba(255, 152, 0, 0.6)" },
  { id: "c_vol", type: "color", title: "color vol", defval: "rgba(41, 98, 255, 0.35)" },
  { id: "c_POC", type: "color", title: "color POC", defval: "rgba(255, 0, 0, 0.6)" },
  { id: "i_auto", type: "bool", title: "Automatic Settings", defval: true, tooltip: AUTO_TOOLTIP },
  { id: "periodL1", type: "timeframe", title: "Lower Timeframe", defval: "60", active: { not: "i_auto" } },
  { id: "periodH1", type: "timeframe", title: "Higher Timeframe", defval: "D", active: { not: "i_auto" } },
  { id: "visibleBarcolor", type: "bool", title: "Visible Barcolor", defval: false }
];
var plotConfig = [];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var drawingKinds = ["line", "box"];
var metadata = {
  title: "Volume Profile Auto [line] v2",
  shortTitle: "VPa [line] v2",
  overlay: true
};
var HIDDEN_BAR = String(color.new("#363A45", 100));
var BOX_TEXT = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b > -EPS;
var le = (a, b) => b - a > -EPS;
function autoPeriod(chartTf) {
  if (chartTf === "")
    return "1";
  const info = timeframe.info(chartTf);
  if (info.ismonthly)
    return "12M";
  if (info.isweekly)
    return "1M";
  if (info.isdaily)
    return "1W";
  if (["60", "120", "180", "240", "360", "480", "720"].includes(info.period))
    return "1D";
  if (info.isminutes)
    return "60";
  return "1";
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const size = cfg.i_size;
  const aMax = cfg.aMax;
  const maxVol = ta.highest(getSourceSeries(bars, "volume"), aMax).toArray().map((v) => v ?? NaN);
  const periodH = cfg.i_auto ? autoPeriod(chartTimeframe(bars, chart)) : cfg.periodH1;
  const chT_H = periodChanges(bars, periodH, chart);
  const x1 = (l) => l ? line.get_x1(l) : NaN;
  const x2 = (l) => l ? line.get_x2(l) : NaN;
  const y1 = (l) => l ? line.get_y1(l) : NaN;
  const y2 = (l) => l ? line.get_y2(l) : NaN;
  const avg = (a, b) => (a + b) / 2;
  const at = (arr, k) => {
    if (k < 0 || k >= arr.length)
      throw new Error(`Index ${k} is out of bounds, array size is ${arr.length}`);
    return arr[k];
  };
  resetDrawings({ line: 500, box: 500 });
  const aLines = Array(size).fill(null);
  const aVol = Array(size).fill(0);
  const aBox = Array(size).fill(null);
  const tempArray = Array(size).fill(0);
  let index = 0;
  let lPOC = null;
  const barColors = [];
  const pocLine = (k) => {
    const y = avg(y1(at(aLines, k)), y1(at(aLines, k + 1)));
    return line.new(x1(at(aLines, k)), y, x2(at(aLines, k)) + 100, y, "bar_index", "none", cfg.c_POC);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const { high, low } = bars[i];
    const volume = bars[i].volume ?? NaN;
    if (lPOC)
      line.delete(lPOC);
    if (chT_H[i]) {
      lPOC = pocLine(index);
      if (aBox.length > 0 && aBox[0])
        box.set_right(aBox[0], i);
      aBox.unshift(box.new(
        i,
        high,
        i,
        low,
        "transparent",
        1,
        "solid",
        "none",
        "bar_index",
        String(color.new(cfg.c_vol, 95)),
        "",
        "auto",
        BOX_TEXT
      ));
      if (aBox.length > Math.ceil(aMax / size)) {
        const last = aBox[aBox.length - 1];
        if (last)
          box.delete(last);
        aBox.pop();
      }
      for (let k = 0; k < size; k++) {
        aLines.unshift(line.new(
          i,
          high - (high - low) / size * k,
          i,
          high - (high - low) / size * (k + 1),
          "bar_index",
          "none",
          cfg.c_vol,
          "solid",
          1
        ));
        aVol.unshift(0);
        if (aLines.length > aMax) {
          const last = aLines[aLines.length - 1];
          if (last)
            line.delete(last);
          aLines.pop();
          aVol.pop();
        }
      }
    }
    if (aLines.length > 0) {
      const box0 = at(aBox, 0);
      if (box0)
        box.set_right(box0, i);
      if (lPOC)
        line.set_x2(lPOC, i);
      let hi = y1(at(aLines, 0));
      let lo = y2(at(aLines, size - 1));
      if (gt(high, hi)) {
        for (let k = 0; k < size; k++) {
          const top = at(aLines, 0);
          if (top)
            line.set_y1(top, high);
          hi = y1(top);
          const l = at(aLines, k);
          if (l) {
            line.set_y1(l, hi - (hi - lo) / size * k);
            line.set_y2(l, hi - (hi - lo) / size * (k + 1));
          }
          if (aBox[0])
            box.set_top(aBox[0], hi);
        }
      }
      if (lt(low, lo)) {
        for (let k = 0; k < size; k++) {
          const bottom = at(aLines, size - 1);
          if (bottom)
            line.set_y2(bottom, low);
          lo = y2(bottom);
          const l = at(aLines, k);
          if (l) {
            line.set_y1(l, hi - (hi - lo) / size * k);
            line.set_y2(l, hi - (hi - lo) / size * (k + 1));
          }
          if (aBox[0])
            box.set_bottom(aBox[0], lo);
        }
      }
      for (let k = 0; k < size; k++) {
        const l = at(aLines, k);
        if (ge(high, y1(l)) && le(low, y2(l))) {
          aVol[k] = at(aVol, k) + volume;
          if (l)
            line.set_width(l, Math.round(aVol[k]));
        }
      }
    }
    if (aVol.length > 0) {
      for (let k = 0; k < tempArray.length; k++) {
        const l = at(aLines, k);
        if (l)
          line.set_color(l, cfg.c_vol);
        tempArray[k] = at(aVol, k);
      }
      let mx = NaN;
      for (const v of tempArray)
        if (!Number.isNaN(v) && (Number.isNaN(mx) || v > mx))
          mx = v;
      index = tempArray.findIndex((v) => Math.abs(v - mx) <= 1e-10);
      const hl = at(aLines, index);
      if (hl)
        line.set_color(hl, cfg.c_volH);
      lPOC = pocLine(index);
    }
    if (i === n - 1) {
      for (let k = 0; k < aLines.length; k++) {
        const l = aLines[k];
        if (l)
          line.set_width(l, Math.round(cfg.i_width / maxVol[i] * aVol[k]));
        if (lPOC)
          line.set_x2(lPOC, i + 200);
      }
    }
    if (!cfg.visibleBarcolor)
      barColors.push({ id: "barcolor0", time: bars[i].time, color: HIDDEN_BAR });
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors,
    ...drawingOutputs(bars)
  };
}
var VolumeProfileAuto = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig,
  drawingKinds
};
export {
  VolumeProfileAuto,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
