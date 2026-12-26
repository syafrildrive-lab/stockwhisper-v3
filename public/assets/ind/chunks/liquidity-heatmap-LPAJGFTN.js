import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/liquidity-heatmap.ts
import { ta, Series, color, timeframe } from "oakscriptjs";
var defaultInputs = {
  ltimeframe1Show: true,
  ltimeframe1: "15",
  lleftBars1: 7,
  lrightBars1: 7,
  ltimeframe2Show: true,
  ltimeframe2: "30",
  lleftBars2: 7,
  lrightBars2: 7,
  ltimeframe3Show: true,
  ltimeframe3: "60",
  lleftBars3: 7,
  lrightBars3: 6,
  ltimeframe4Show: true,
  ltimeframe4: "120",
  lleftBars4: 7,
  lrightBars4: 6,
  ltimeframe5Show: true,
  ltimeframe5: "240",
  lleftBars5: 6,
  lrightBars5: 6,
  ltimeframe6Show: true,
  ltimeframe6: "D",
  lleftBars6: 5,
  lrightBars6: 5,
  htimeframe1Show: true,
  htimeframe1: "480",
  hleftBars1: 7,
  hrightBars1: 7,
  htimeframe2Show: true,
  htimeframe2: "D",
  hleftBars2: 7,
  hrightBars2: 7,
  htimeframe3Show: true,
  htimeframe3: "3D",
  hleftBars3: 7,
  hrightBars3: 6,
  htimeframe4Show: true,
  htimeframe4: "W",
  hleftBars4: 7,
  hrightBars4: 6,
  htimeframe5Show: true,
  htimeframe5: "M",
  hleftBars5: 6,
  hrightBars5: 6,
  htimeframe6Show: false,
  htimeframe6: "2M",
  hleftBars6: 5,
  hrightBars6: 5,
  hideLTF: true
};
var GRP1 = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 INTRADAY TIMEFRAMES \u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
var GRP2 = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 HIGHER TIMEFRAMES (> 4HR) \u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
var GRP3 = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 Other Settings \u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
var PIVOT_TOOLTIP = "Highest/lowest point in x right and left bars.";
function timeframeInputs(prefix, group) {
  const out = [];
  for (let k = 1; k <= 6; k++) {
    const inline = String(k);
    const d = defaultInputs;
    out.push(
      { id: `${prefix}timeframe${k}Show`, type: "bool", title: "", defval: d[`${prefix}timeframe${k}Show`], inline, group },
      { id: `${prefix}timeframe${k}`, type: "timeframe", title: "", defval: d[`${prefix}timeframe${k}`], inline, group },
      { id: `${prefix}leftBars${k}`, type: "int", title: "Left", defval: d[`${prefix}leftBars${k}`], min: 2, max: 20, inline, group },
      {
        id: `${prefix}rightBars${k}`,
        type: "int",
        title: "Right",
        defval: d[`${prefix}rightBars${k}`],
        min: 2,
        max: 20,
        inline,
        group,
        tooltip: PIVOT_TOOLTIP
      }
    );
  }
  return out;
}
var inputConfig = [
  ...timeframeInputs("l", GRP1),
  ...timeframeInputs("h", GRP2),
  { id: "hideLTF", type: "bool", title: "Hide lines lower than enabled timeframes?", defval: true, group: GRP3 }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Heatmap (Nephew_Sam_)",
  shortTitle: "Liquidity Heatmap (Nephew_Sam_)",
  overlay: true
};
var MAX_LABELS = 500;
var RED = "#FF5252";
var GREEN = "#4CAF50";
var GRAY = "#787B86";
var TRANSPARENCY = [70, 60, 50, 40, 30, 20];
var LINE_LENGTH = [6, 10, 10, 10, 15, 15];
function generateText(n, large = false) {
  const row = " ".repeat(n + 1) + "\u2591".repeat(n + 1);
  return large ? `${row}
${row}` : row;
}
function resolutionInMinutes(tf) {
  if (tf === "")
    return NaN;
  const info = timeframe.info(tf);
  const unit = info.isseconds ? 1 / 60 : info.isminutes ? 1 : info.isdaily ? 60 * 24 : info.isweekly ? 60 * 24 * 7 : info.ismonthly ? 60 * 24 * 30.4375 : NaN;
  return info.multiplier * unit;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const values = cfg;
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  const chartMinutes = resolutionInMinutes(chartTf);
  const pivotsOf = (tf, lb, rb) => {
    const minutes = resolutionInMinutes(tf);
    let htf = bars;
    let first = bars.map((_b, i) => i);
    if (minutes < chartMinutes) {
      throw new Error(`Liquidity Heatmap: the timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
    }
    if (minutes > chartMinutes) {
      const calendar = securityBars(bars, tf, chart);
      if (calendar) {
        htf = calendar.htf;
        first = calendar.first;
      } else {
        const starts = periodStarts(bars, tf, chart);
        htf = [];
        first = [];
        bars.forEach((b, i) => {
          if (i === 0 || starts[i] !== starts[i - 1]) {
            htf.push({ time: starts[i], open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume ?? NaN });
            first.push(i);
          } else {
            const last = htf[htf.length - 1];
            last.high = Math.max(last.high, b.high);
            last.low = Math.min(last.low, b.low);
            last.close = b.close;
          }
        });
      }
    }
    const out = [];
    const ph = ta.pivothigh(new Series(htf, (b) => b.high), lb, rb).toArray().map((v) => v ?? NaN);
    const pl = ta.pivotlow(new Series(htf, (b) => b.low), lb, rb).toArray().map((v) => v ?? NaN);
    for (let j = 0; j < htf.length; j++) {
      for (const [p, high] of [[ph, true], [pl, false]]) {
        const found = !isNaN(p[j]) && p[j] !== 0 && (j === 0 || isNaN(p[j - 1]));
        if (found && j - rb + 1 >= 0)
          out.push({ bar: first[j], time: htf[j - rb + 1].time, price: p[j], high });
      }
    }
    return out;
  };
  const isLtf = chartMinutes < 240;
  const prefix = isLtf ? "l" : "h";
  const created = [];
  const add = (slot, pivots, text, transparency) => {
    for (const p of pivots) {
      created.push({
        bar: p.bar,
        slot: slot * 2 + (p.high ? 0 : 1),
        label: {
          time: p.time,
          price: p.price,
          text,
          style: "none",
          textColor: String(color.new(p.high ? RED : GREEN, transparency))
        }
      });
    }
  };
  if (values[`${prefix}timeframe1Show`] && chartMinutes <= 3) {
    add(0, pivotsOf("5", 6, 6), generateText(12), TRANSPARENCY[0]);
  }
  for (let k = 1; k <= 6; k++) {
    const tf = values[`${prefix}timeframe${k}`];
    const valid = cfg.hideLTF ? chartMinutes < resolutionInMinutes(tf) : true;
    if (!values[`${prefix}timeframe${k}Show`] || !valid || isNaN(chartMinutes))
      continue;
    const lb = Math.trunc(values[`${prefix}leftBars${k}`]);
    const rb = Math.trunc(values[`${prefix}rightBars${k}`]);
    add(k, pivotsOf(tf, lb, rb), generateText(LINE_LENGTH[k - 1], k >= 5), TRANSPARENCY[k - 1]);
  }
  created.sort((a, b) => a.bar - b.bar || a.slot - b.slot);
  const labels = [];
  for (const c of created) {
    labels.push(c.label);
    if (labels.length > MAX_LABELS + 5)
      labels.splice(0, labels.length - MAX_LABELS);
  }
  const tables = n === 0 ? [] : [{
    position: "bottom_left",
    columns: 1,
    rows: 1,
    cells: [{ column: 0, row: 0, text: "@Nephew_Sam_", textSize: "small", textColor: String(color.new(GRAY, 50)) }]
  }];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    labels,
    tables
  };
}
var LiquidityHeatmap = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LiquidityHeatmap,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
