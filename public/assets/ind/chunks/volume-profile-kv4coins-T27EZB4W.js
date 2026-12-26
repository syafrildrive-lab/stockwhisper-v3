import {
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/volume-profile-kv4coins.ts
import {
  ta,
  array,
  math,
  timeframe,
  line,
  Series,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  useVisibleRange: false,
  lookbackDepth: 200,
  numBars: 200,
  barThickness: 1,
  barLengthMult: 20,
  rightOffset: 70,
  volumeType: "Both",
  barColor: "rgba(120, 123, 134, 0.5)",
  displayPoc: true,
  pocLineThickness: 1,
  pocLineColor: "#F23645",
  displayVa: true,
  vaPercent: 68,
  vaBarColor: "#2962FF",
  displayVaLines: true,
  vaLinesThickness: 1
};
var G_LOOKBACK = "Lookback Period";
var G_BARS = "Volume Bars";
var G_POC = "Point of Control";
var G_VA = "Value Area";
var inputConfig = [
  {
    id: "useVisibleRange",
    type: "bool",
    title: "Use Visible Range",
    defval: false,
    group: G_LOOKBACK,
    tooltip: "Calculate Volume Profile using all visible bars in the current chart"
  },
  {
    id: "lookbackDepth",
    type: "int",
    title: "Fixed Range Lookback Depth [10-3000]",
    defval: 200,
    min: 10,
    max: 3e3,
    group: G_LOOKBACK,
    tooltip: 'Number of historical bars to include in the calculation. Ignored if "Use Visible Range" is enabled'
  },
  {
    id: "numBars",
    type: "int",
    title: "Number of Volume Bars [10-490]",
    defval: 200,
    min: 10,
    max: 490,
    group: G_BARS,
    tooltip: "Number of Volume Profile bars"
  },
  {
    id: "barThickness",
    type: "int",
    title: "Volume Bar Thickness [1-30]",
    defval: 1,
    min: 1,
    max: 30,
    group: G_BARS,
    tooltip: "Width of each volume bar in the Volume Profile"
  },
  {
    id: "barLengthMult",
    type: "int",
    title: "Bar Length Multiplier [1-50]",
    defval: 20,
    min: 1,
    max: 50,
    group: G_BARS,
    tooltip: "Volume Profile Bar length multiplier"
  },
  {
    id: "rightOffset",
    type: "int",
    title: "Right Offset [0-400]",
    defval: 70,
    min: 0,
    max: 400,
    group: G_BARS,
    tooltip: "Space between the right bar of the chart and the Volume Profile"
  },
  {
    id: "volumeType",
    type: "string",
    title: "Volume Type",
    defval: "Both",
    options: ["Both", "Bullish", "Bearish"],
    group: G_BARS,
    tooltip: "Select the type of Volume to include"
  },
  {
    id: "barColor",
    type: "color",
    title: "Volume Bar Color",
    defval: "rgba(120, 123, 134, 0.5)",
    group: G_BARS,
    tooltip: "Color of the volume bars in the Volume Profile"
  },
  {
    id: "displayPoc",
    type: "bool",
    title: "Display Point of Control (PoC)",
    defval: true,
    group: G_POC,
    tooltip: "Enable or disable the display of the Point of Control (PoC)"
  },
  {
    id: "pocLineThickness",
    type: "int",
    title: "PoC Line Thickness [1-30]",
    defval: 1,
    min: 1,
    max: 30,
    group: G_POC,
    tooltip: "Width of the PoC line"
  },
  {
    id: "pocLineColor",
    type: "color",
    title: "PoC Line Color",
    defval: "#F23645",
    group: G_POC,
    tooltip: "Color of the Point of Control (PoC) line"
  },
  {
    id: "displayVa",
    type: "bool",
    title: "Display Value Area",
    defval: true,
    group: G_VA,
    tooltip: "Enable or disable the display of the Value Area"
  },
  {
    id: "vaPercent",
    type: "int",
    title: "Value Area Percentage(%) [5-95]",
    defval: 68,
    min: 5,
    max: 95,
    group: G_VA,
    tooltip: "Percentage of the Value Area"
  },
  {
    id: "vaBarColor",
    type: "color",
    title: "Value Area Bar Color",
    defval: "#2962FF",
    group: G_VA,
    tooltip: "Color of the volume bars in the Value Area"
  },
  {
    id: "displayVaLines",
    type: "bool",
    title: "Display Value Area Lines",
    defval: true,
    group: G_VA,
    tooltip: 'Enable or disable the display of the Value Area lines. Ignored if "Display Value Area" is disabled'
  },
  {
    id: "vaLinesThickness",
    type: "int",
    title: "Value Area Lines Thickness [1-20]",
    defval: 1,
    min: 1,
    max: 20,
    group: G_VA,
    tooltip: "Width of the Value Area lines"
  }
];
var plotConfig = [];
var metadata = { title: "Volume Profile", shortTitle: "VP", overlay: true };
var usesVisibleRange = true;
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = (lines2) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: lines2
  });
  if (n === 0)
    return result([]);
  const numBars = cfg.numBars;
  let lookback = cfg.lookbackDepth;
  if (cfg.useVisibleRange) {
    const tf = chartTimeframe(bars, chart);
    const barMs = tf === "" ? NaN : 1e3 * timeframe.in_seconds(tf);
    const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
    lookback = math.round((bars[n - 1].time * toMs - visibleRangeOf(bars, chart).leftTime) / barMs);
  }
  if (isNaN(lookback))
    return result([]);
  const last = n - 1;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highestPrice = A(ta.highest(Series.fromArray(bars, bars.map((b) => b.high)), lookback))[last];
  const lowestPrice = A(ta.lowest(Series.fromArray(bars, bars.map((b) => b.low)), lookback))[last];
  const priceInterval = (highestPrice - lowestPrice) / (numBars - 1);
  const volumes = new Array(numBars).fill(0);
  for (let i = 0; i < lookback && i <= last; i++) {
    const bar = bars[last - i];
    const isBullish = ge(bar.close, bar.open);
    const includeVol = cfg.volumeType === "Both" ? true : cfg.volumeType === "Bullish" ? isBullish : !isBullish;
    if (!includeVol)
      continue;
    for (let j = 0; j < numBars; j++) {
      const priceLevel = lowestPrice + priceInterval * j;
      if (ge(priceLevel, bar.low) && lt(priceLevel, bar.high))
        volumes[j] += bar.volume ?? NaN;
    }
  }
  const maxVol = array.max(volumes);
  const maxIdx = array.indexof(volumes, maxVol);
  const scaleVolume = (vol) => math.round(vol / (maxVol / lookback / (cfg.barLengthMult / 100)));
  const interval = barInterval(bars);
  const timeAt = (index) => index < 0 ? bars[0].time + index * interval : barTime(bars, index, interval);
  const lines = [];
  resetDrawings({ line: 500 });
  const libLine = () => line.new(0, bars[0].close, 0, bars[0].close);
  setDrawingBar(0);
  const levelLines = Array.from({ length: numBars }, libLine);
  const pocLine = cfg.displayPoc ? libLine() : null;
  const vahLine = cfg.displayVa && cfg.displayVaLines ? libLine() : null;
  const valLine = cfg.displayVa && cfg.displayVaLines ? libLine() : null;
  setDrawingBar(last, true);
  const add = (target, x1, x22, y, color, width) => {
    if (target) {
      line.set_xy1(target, x1, y);
      line.set_xy2(target, x22, y);
    }
    if (isNaN(x1) || isNaN(x22) || isNaN(y))
      return;
    lines.push({ time1: timeAt(x1), price1: y, time2: timeAt(x22), price2: y, color, width });
  };
  const x2 = last + cfg.rightOffset;
  let vaDn = maxIdx;
  let vaUp = maxIdx;
  if (cfg.displayVa && maxIdx >= 0) {
    const vaVol = array.sum(volumes) * cfg.vaPercent / 100;
    let vaSum = maxVol;
    while (lt(vaSum, vaVol)) {
      const vUp = vaUp < numBars - 1 ? volumes[vaUp + 1] : 0;
      const vDn = vaDn > 0 ? volumes[vaDn - 1] : 0;
      if (eq(vUp, 0) && eq(vDn, 0))
        break;
      if (ge(vUp, vDn)) {
        vaSum += vUp;
        vaUp += 1;
      } else {
        vaSum += vDn;
        vaDn -= 1;
      }
    }
  }
  try {
    for (let i = 0; i < numBars; i++) {
      const lineColor = maxIdx === i ? cfg.pocLineColor : cfg.displayVa && i >= vaDn && i <= vaUp ? cfg.vaBarColor : cfg.barColor;
      add(levelLines[i], x2 - scaleVolume(volumes[i]), x2, lowestPrice + priceInterval * i, lineColor, cfg.barThickness);
    }
    if (cfg.displayPoc) {
      add(pocLine, last - lookback, x2 - scaleVolume(maxVol) - 10, lowestPrice + priceInterval * maxIdx, cfg.pocLineColor, cfg.pocLineThickness);
    }
    if (cfg.displayVa && cfg.displayVaLines) {
      const vaX1 = last - lookback;
      const vahY = lowestPrice + priceInterval * vaUp;
      const valY = lowestPrice + priceInterval * vaDn;
      if (vahLine && valLine) {
        line.set_xy1(vahLine, vaX1, vahY);
        line.set_xy1(valLine, vaX1, valY);
      }
      add(null, vaX1, x2 - scaleVolume(volumes[vaUp]) - 10, vahY, cfg.vaBarColor, cfg.vaLinesThickness);
      add(null, vaX1, x2 - scaleVolume(volumes[vaDn]) - 10, valY, cfg.vaBarColor, cfg.vaLinesThickness);
    }
  } finally {
    setDrawingBar(null);
    resetDrawings();
  }
  return result(lines);
}
var VolumeProfileKv4coins = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeProfileKv4coins,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
