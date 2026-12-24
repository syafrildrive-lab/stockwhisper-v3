import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/htf-liquidity-levels.ts
import {
  timeframe,
  line,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  isEnabled1: true,
  timeframe1: "M",
  upperColor1: "rgba(135, 254, 7, 0.1)",
  lowerColor1: "rgba(255, 152, 0, 0.1)",
  width1: 10,
  isEnabled2: true,
  timeframe2: "W",
  upperColor2: "rgba(0, 230, 118, 0.3)",
  lowerColor2: "rgba(255, 82, 82, 0.3)",
  width2: 5,
  isEnabled3: true,
  timeframe3: "D",
  upperColor3: "rgba(76, 175, 80, 0.3)",
  lowerColor3: "rgba(242, 54, 69, 0.3)",
  width3: 2,
  isEnabled4: false,
  timeframe4: "240",
  upperColor4: "rgba(0, 151, 167, 0.3)",
  lowerColor4: "rgba(123, 31, 162, 0.3)",
  width4: 1,
  isEnabled5: false,
  timeframe5: "60",
  upperColor5: "rgba(0, 96, 100, 0.3)",
  lowerColor5: "rgba(74, 20, 140, 0.3)",
  width5: 1,
  purgedColor: "rgba(120, 123, 134, 0.3)",
  purgedStyle: "Dashed",
  purgeTimeframe: "D"
};
var G1 = "Liquidity Levels";
var G2 = "Purged Levels";
var levelInputs = (k) => {
  const d = defaultInputs;
  const inline = `Level${k}`;
  return [
    { id: `isEnabled${k}`, type: "bool", title: "", defval: d[`isEnabled${k}`], inline, group: G1 },
    { id: `timeframe${k}`, type: "timeframe", title: "", defval: d[`timeframe${k}`], inline, group: G1 },
    { id: `upperColor${k}`, type: "color", title: "", defval: d[`upperColor${k}`], inline, group: G1 },
    { id: `lowerColor${k}`, type: "color", title: "", defval: d[`lowerColor${k}`], inline, group: G1 },
    { id: `width${k}`, type: "int", title: "Width", defval: d[`width${k}`], inline, group: G1, display: "none" }
  ];
};
var inputConfig = [
  ...levelInputs(1),
  ...levelInputs(2),
  ...levelInputs(3),
  ...levelInputs(4),
  ...levelInputs(5),
  { id: "purgedColor", type: "color", title: "Color", defval: defaultInputs.purgedColor, group: G2 },
  { id: "purgedStyle", type: "string", title: "Style", defval: "Dashed", options: ["Solid", "Dashed", "Dotted"], group: G2, display: "none" },
  {
    id: "purgeTimeframe",
    type: "timeframe",
    title: "Removal",
    defval: "D",
    group: G2,
    display: "none",
    tooltip: "Clear all the purged levels on a new timeframe rotation."
  }
];
var plotConfig = [];
var alertConditions = [
  { id: "alert0", title: "Purging Up", message: "{{ticker}} Purging Up Liquidity" },
  { id: "alert1", title: "Purging Down", message: "{{ticker}} Purging Down Liquidity" },
  { id: "alert2", title: "Purging", message: "{{ticker}} Purging Liquidity" }
];
var drawingKinds = ["line"];
var metadata = {
  title: "HTF Liquidity Levels",
  shortTitle: "HTF Liquidity",
  overlay: true
};
var LINE_OFFSET_START = 0;
var LINE_OFFSET_END = 25;
var MAX_LINES = 500;
var EPS = 1e-10;
function previousHighLow(bars, tf, chart) {
  const chartTf = chartTimeframe(bars, chart);
  if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
    return {
      high: bars.map((_b, i) => i > 0 ? bars[i - 1].high : NaN),
      low: bars.map((_b, i) => i > 0 ? bars[i - 1].low : NaN)
    };
  }
  const { htf, group } = higherTimeframeBars(bars, tf, chart);
  return {
    high: group.map((g) => g > 0 ? htf[g - 1].high : NaN),
    low: group.map((g) => g > 0 ? htf[g - 1].low : NaN)
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const d = cfg;
  const chartSeconds = n > 0 ? timeframe.in_seconds(chartTimeframe(bars, chart) || "D") : 0;
  const levels = [5, 4, 3, 2, 1].map((k) => {
    const tf = String(d[`timeframe${k}`]);
    const used = Boolean(d[`isEnabled${k}`]) && n > 0 && timeframe.in_seconds(tf) >= chartSeconds;
    return {
      used,
      changes: used ? periodChanges(bars, tf, chart) : [],
      prev: used ? previousHighLow(bars, tf, chart) : { high: [], low: [] },
      upper: String(d[`upperColor${k}`]),
      lower: String(d[`lowerColor${k}`]),
      width: Number(d[`width${k}`])
    };
  });
  const purgeChanges = n > 0 ? periodChanges(bars, cfg.purgeTimeframe, chart) : [];
  const purgedStyle = cfg.purgedStyle === "Solid" ? "solid" : cfg.purgedStyle === "Dotted" ? "dotted" : "dashed";
  resetDrawings({ line: MAX_LINES });
  const highsArray = [];
  const lowsArray = [];
  const purgedArray = [];
  const upFlags = [];
  const downFlags = [];
  const anyFlags = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1, n - 1);
    const b = bars[i];
    for (const lv of levels) {
      if (!lv.used || !lv.changes[i])
        continue;
      const h = lv.prev.high[i];
      const l = lv.prev.low[i];
      highsArray.push({ price: h, line: line.new(i, h, i, h, "bar_index", "none", lv.upper, "solid", lv.width) });
      lowsArray.push({ price: l, line: line.new(i, l, i, l, "bar_index", "none", lv.lower, "solid", lv.width) });
    }
    if (i === n - 1) {
      for (const arr of [highsArray, lowsArray, purgedArray]) {
        for (const level of arr) {
          line.set_x1(level.line, i + LINE_OFFSET_START);
          line.set_x2(level.line, i + LINE_OFFSET_END);
        }
      }
    }
    const update = (arr, isUpper) => {
      let purged = false;
      for (let k = arr.length - 1; k >= 0; k--) {
        const level = arr[k];
        if (isUpper ? b.high - level.price > EPS : level.price - b.low > EPS) {
          line.set_color(level.line, cfg.purgedColor);
          line.set_style(level.line, purgedStyle);
          purgedArray.push(arr.splice(k, 1)[0]);
          purged = true;
        }
      }
      return purged;
    };
    const up = update(highsArray, true);
    const down = update(lowsArray, false);
    upFlags.push(up);
    downFlags.push(down);
    anyFlags.push(up || down);
    if (purgeChanges[i]) {
      for (let k = purgedArray.length - 1; k >= 0; k--)
        line.delete(purgedArray.splice(k, 1)[0].line);
    }
  }
  setDrawingBar(null);
  const ms = n > 0 && bars[0].time >= 1e12;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars, ms ? "ms" : "s"),
    alerts: alertStates(alertConditions, bars, [upFlags, downFlags, anyFlags])
  };
}
var HtfLiquidityLevels = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions, drawingKinds };
export {
  HtfLiquidityLevels,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
