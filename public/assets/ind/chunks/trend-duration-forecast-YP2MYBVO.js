import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/trend-duration-forecast.ts
import { ta, str, array, color, Series } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  trendLength: 3,
  samples: 10,
  coloUP: "rgb(18, 228, 158)",
  coloDN: "rgb(236, 86, 16)"
};
var inputConfig = [
  {
    id: "length",
    type: "int",
    title: "Smoothing Length",
    defval: 50,
    tooltip: "Defines how many bars are used for the Hull Moving Average (HMA). A longer length smooths out short-term noise but increases lag."
  },
  {
    id: "trendLength",
    type: "int",
    title: "Trend Detection Sensitivity",
    defval: 3,
    tooltip: "Controls how many consecutive bars are checked for rising/falling HMA slope. Lower values make trends switch faster, higher values make them more stable."
  },
  {
    id: "samples",
    type: "int",
    title: "Trend Sample Size",
    defval: 10,
    min: 2,
    tooltip: "Defines how many past trend durations are stored to calculate the average probable trend length. Larger samples produce smoother probability estimates."
  },
  { id: "coloUP", type: "color", title: "\u2191 Trend", defval: "rgb(18, 228, 158)", inline: "col" },
  { id: "coloDN", type: "color", title: "\u2193 Trend", defval: "rgb(236, 86, 16)", inline: "col" }
];
var plotConfig = [
  { id: "plot0", title: "HMA", color: "rgb(18, 228, 158)", lineWidth: 3 }
];
var metadata = {
  title: "Trend Duration Forecast [ChartPrime]",
  shortTitle: "Trend Duration Forecast [ChartPrime]",
  overlay: true
};
var MAX_LABELS = 50;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { coloUP, coloDN } = cfg;
  const samples = Math.trunc(cfg.samples);
  const fg = foregroundColorOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const hmaSeries = ta.hma(new Series(bars, (b) => b.close), Math.trunc(cfg.length));
  const hma = hmaSeries.toArray().map((v) => v ?? NaN);
  const rising = ta.rising(hmaSeries, Math.trunc(cfg.trendLength)).toArray();
  const falling = ta.falling(hmaSeries, Math.trunc(cfg.trendLength)).toArray();
  const labels = [];
  const held = /* @__PURE__ */ new Set();
  const newLabel = (l) => {
    const o = { ...l, deleted: false };
    labels.push(o);
    if (labels.length > MAX_LABELS + 5) {
      for (let k = 0; k < labels.length && labels.length > MAX_LABELS; ) {
        if (held.has(labels[k]))
          k++;
        else
          labels.splice(k, 1)[0].deleted = true;
      }
    }
    return o;
  };
  const hold = (before, now) => {
    if (before)
      held.delete(before);
    held.add(now);
    return now;
  };
  const remove = (l) => {
    if (l && !l.deleted) {
      l.deleted = true;
      labels.splice(labels.indexOf(l), 1);
    }
  };
  const setText = (l, text) => {
    if (l && !l.deleted)
      l.text = text;
  };
  let trend = false;
  let trendCount = 0;
  const bullishCount = [];
  const bearishCount = [];
  let trendUp = null;
  let trendDn = null;
  let lengthLine = null;
  let labelProbLen = null;
  const trendColor = new Array(n);
  const avgText = (a) => str.tostring(array.avg(a), "##");
  for (let i = 0; i < n; i++) {
    const before = trend;
    if (i < n - 1 || lastConfirmed) {
      if (rising[i])
        trend = true;
      if (falling[i])
        trend = false;
    }
    trendCount += 1;
    if (trend !== before) {
      lengthLine = null;
      remove(labelProbLen);
      if (trendUp && !trendUp.deleted)
        trendUp.tooltip = "";
      if (trendDn && !trendDn.deleted)
        trendDn.tooltip = "";
      const prev = i > 0 ? hma[i - 1] : NaN;
      if (trend) {
        bearishCount.push(trendCount);
        trendUp = hold(trendUp, newLabel({
          x: i,
          y: hma[i],
          text: "Trend \u2191\nProbable Length: " + avgText(bullishCount),
          color: String(color.new(coloUP, 100)),
          textColor: coloUP,
          style: "label_up",
          tooltip: "New bullish trend detected.\nShows Real length of the current bullish trend."
        }));
        setText(trendDn, "Trend \u2193\n" + str.tostring(trendCount) + "\n");
        lengthLine = { x1: i - 1, x2: i, y: prev };
        labelProbLen = hold(labelProbLen, newLabel({
          x: i,
          y: prev,
          text: "",
          color: String(color.new(color.white, 100)),
          textColor: fg,
          style: "label_up",
          tooltip: "Estimated extension of the current bullish trend based on average past durations."
        }));
      } else {
        bullishCount.push(trendCount);
        trendDn = hold(trendDn, newLabel({
          x: i,
          y: hma[i],
          text: "Trend \u2193\nProbable Length: " + avgText(bearishCount),
          color: String(color.new(coloDN, 100)),
          textColor: coloDN,
          style: "label_down",
          tooltip: "New bearish trend detected.\nShows Real length of the current bearish trend."
        }));
        setText(trendUp, "\n" + str.tostring(trendCount) + "\nTrend \u2191");
        lengthLine = { x1: i - 1, x2: i, y: prev };
        labelProbLen = hold(labelProbLen, newLabel({
          x: i,
          y: prev,
          text: "",
          color: String(color.new(color.white, 100)),
          textColor: fg,
          style: "label_down",
          tooltip: "Estimated extension of the current bearish trend based on average past durations."
        }));
      }
      trendCount = 0;
    }
    const counts = trend ? bullishCount : bearishCount;
    if (trend)
      setText(trendUp, "Trend \u2191\nReal Length: " + str.tostring(trendCount));
    else
      setText(trendDn, "Trend \u2193\nReal Length: " + str.tostring(trendCount) + "\n");
    if (lengthLine) {
      const avg = array.avg(counts) ?? NaN;
      lengthLine.x2 = Math.trunc(lengthLine.x1 + avg + 1);
    }
    if (labelProbLen && !labelProbLen.deleted) {
      labelProbLen.x = lengthLine ? Math.trunc((lengthLine.x1 + lengthLine.x2) / 2) : NaN;
      labelProbLen.text = "Probable Length\n" + avgText(counts);
    }
    if (bullishCount.length > samples)
      bullishCount.shift();
    if (bearishCount.length > samples)
      bearishCount.shift();
    trendColor[i] = trend ? coloUP : coloDN;
  }
  const cells = [];
  if (n > 0) {
    const cell = (column, row, text, textColor, tooltip) => {
      const at = cells.findIndex((c) => c.column === column && c.row === row);
      if (at >= 0)
        cells.splice(at, 1);
      cells.push({ column, row, text, textColor, textSize: "auto", tooltip });
    };
    const get = (a, i) => {
      if (i < 0 || i >= a.length)
        throw new Error(`Index ${i} is out of bounds, array size is ${a.length}`);
      return a[i];
    };
    const last = bullishCount.length - 1;
    const step = last >= 0 ? 1 : -1;
    for (let i = 0; step > 0 ? i <= last : i >= last; i += step) {
      cell(0, i + 1, str.tostring(i + 1), String(color.gray), "Sample index (1 = most recent trend)");
      const lenBull = get(bullishCount, i);
      if (i === 0) {
        cell(1, i, "Trend \u2191", coloUP, "Bullish trend length samples \u2014 based on detected rising HMA periods");
      }
      cell(
        1,
        i + 1,
        str.tostring(lenBull),
        fg,
        "Duration of bullish trend #" + str.tostring(i + 1) + " (" + str.tostring(lenBull) + " bars)"
      );
      const lenBear = get(bearishCount, i);
      if (i === 0) {
        cell(2, i, "Trend \u2193", coloDN, "Bearish trend length samples \u2014 based on detected falling HMA periods");
      }
      cell(
        2,
        i + 1,
        str.tostring(lenBear),
        fg,
        "Duration of bearish trend #" + str.tostring(i + 1) + " (" + str.tostring(lenBear) + " bars)"
      );
    }
    cell(
      1,
      bullishCount.length + 1,
      avgText(bullishCount),
      coloUP,
      "Average duration of recent bullish trends (" + avgText(bullishCount) + " bars)"
    );
    cell(
      2,
      bearishCount.length + 1,
      avgText(bearishCount),
      coloDN,
      "Average duration of recent bearish trends (" + avgText(bearishCount) + " bars)"
    );
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lines = [];
  if (lengthLine && !isNaN(lengthLine.x2) && !isNaN(lengthLine.y)) {
    lines.push({
      time1: T(lengthLine.x1),
      price1: lengthLine.y,
      time2: T(lengthLine.x2),
      price2: lengthLine.y,
      color: fg,
      style: "arrow_right"
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: hma[i], color: trendColor[i] }))
    },
    lines,
    // a label with an na coordinate is not drawn
    labels: labels.filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: l.textColor,
      style: l.style,
      ...l.tooltip ? { tooltip: l.tooltip } : {}
    })),
    tables: n > 0 ? [{ position: "bottom_right", columns: 100, rows: 100, cells }] : []
  };
}
var TrendDurationForecast = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendDurationForecast,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
