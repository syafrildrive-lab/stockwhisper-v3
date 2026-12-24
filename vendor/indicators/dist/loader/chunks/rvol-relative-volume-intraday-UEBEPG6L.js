import {
  chartTimeframe,
  periodChanges,
  periodStarts
} from "./chunk-CWB3MYXU.js";

// src/community/rvol-relative-volume-intraday.ts
import {
  color,
  timeframe,
  line,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  period: 5,
  dls: 0
};
var inputConfig = [
  {
    id: "period",
    type: "int",
    title: "Number of Days",
    defval: 5,
    min: 1,
    max: 55,
    tooltip: "The more recent the data is, the more relevant it is.  Longer period baselines have lower volumes. This creates too much noise when we generate our results."
  },
  {
    id: "dls",
    type: "int",
    title: "Daylight saving on last weekend",
    defval: 0,
    tooltip: "Please enter \xB11 if Daylight saving last weekend, Otherwise please keep it 0"
  }
];
var plotConfig = [
  { id: "plot0", title: "RVOL", color: "#2962FF", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Zero", color: "#FF5252", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_0", price: 0, title: "Level", color: "#787B86", linestyle: "solid" },
  { id: "hline_1", price: 0.5, title: "Level", color: "#787B86", linestyle: "dotted" },
  { id: "hline_2", price: 1, title: "Level", color: "#787B86", linestyle: "dashed" },
  { id: "hline_3", price: 1.5, title: "Level", color: "#787B86", linestyle: "dotted" },
  { id: "hline_4", price: 2, title: "Level", color: "#787B86", linestyle: "dashed" }
];
var drawingKinds = ["line"];
var metadata = {
  title: "RVOL Relative Volume - Intraday",
  shortTitle: "RVOL",
  overlay: false
};
var DAY_SLOTS = 2880;
var isZero = (x) => !Number.isNaN(x) && Math.abs(x) <= 1e-10;
var notZero = (x) => !Number.isNaN(x) && Math.abs(x) > 1e-10;
function calculate(bars, inputs = {}, chart) {
  const { period, dls } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = (plot02, plot12, lines) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
    plots: { plot0: plot02, plot1: plot12 },
    hlines: hlineConfig.map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
    lines
  });
  const tf = chartTimeframe(bars, chart);
  if (n === 0 || tf === "")
    return result([], [], []);
  const info = timeframe.info(tf);
  if (!info.isintraday || info.isseconds) {
    throw new Error("Chart time frame must be less than 1 Day and greater/equal 1 minute");
  }
  const toMs = bars[0].time >= 1e12 ? 1 : 1e3;
  const newdays = periodChanges(bars, "D", chart);
  const weeks = periodStarts(bars, "W", chart);
  const lastWeek = weeks[n - 1];
  const size = DAY_SLOTS * (period + 1);
  const rvols = new Float64Array(size);
  const outOfBounds = (idx) => new Error(`Index ${idx} is out of bounds, array size is ${size}`);
  const get = (idx) => {
    if (Number.isNaN(idx))
      return NaN;
    if (idx < 0 || idx >= size)
      throw outOfBounds(idx);
    return rvols[idx];
  };
  resetDrawings({ line: 500 });
  let plus24 = 0;
  let ctimeRawPrev = NaN;
  let ctimePrev = NaN;
  const plot0 = [];
  const plot1 = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const tMs = b.time * toMs;
    const hour = Math.floor(tMs / 36e5) % 24 + (weeks[i] === lastWeek ? dls : 0);
    const minute = Math.floor(tMs / 6e4) % 60;
    const newday = newdays[i];
    if (newday) {
      plus24 = 0;
      rvols.copyWithin(0, DAY_SLOTS);
      rvols.fill(0, size - DAY_SLOTS);
    }
    const ctimeRaw = hour * 60 + minute;
    if (ctimeRaw < ctimeRawPrev && !newday)
      plus24 = 1440;
    const ctime = ctimeRaw + plus24;
    if (newday)
      line.new(i, 0, i, 1, "bar_index", "right", "#787B86", "dashed");
    const volume = b.volume ?? NaN;
    const setIdx = period * DAY_SLOTS + ctime;
    if (setIdx < 0 || setIdx >= size)
      throw outOfBounds(setIdx);
    rvols[setIdx] = newday ? volume : get(period * DAY_SLOTS + ctimePrev) + volume;
    let hvol = 0;
    for (let x = 0; x <= period - 1; x++) {
      let svol = get(x * DAY_SLOTS + ctime);
      if (isZero(svol)) {
        const from = x * DAY_SLOTS + ctime;
        const to = x * DAY_SLOTS;
        const step = from >= to ? -1 : 1;
        for (let y = from; step < 0 ? y >= to : y <= to; y += step) {
          svol = get(y);
          if (notZero(svol))
            break;
        }
      }
      hvol += svol / period;
    }
    const cvol = get(period * DAY_SLOTS + ctime);
    const rvol = isZero(hvol) ? 0 : cvol / hvol;
    const ch = Math.max(Math.min(rvol * 130, 255), 130);
    const up = b.close - b.open >= -1e-10;
    plot0.push({
      time: b.time,
      value: Number.isFinite(rvol) ? rvol : NaN,
      color: String(up ? color.rgb(0, ch, 0, 0) : color.rgb(ch, 0, 0, 0))
    });
    plot1.push({ time: b.time, value: 0, color: Number.isNaN(volume) ? "#2962FF" : "#FF5252" });
    ctimeRawPrev = ctimeRaw;
    ctimePrev = ctime;
  }
  setDrawingBar(null);
  return result(plot0, plot1, drawingOutputs(bars).lines ?? []);
}
var RvolRelativeVolumeIntraday = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  drawingKinds
};
export {
  RvolRelativeVolumeIntraday,
  calculate,
  defaultInputs,
  drawingKinds,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
