import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/fibonacci-levels-mtf.ts
import {
  math,
  str,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  timeframe: "D",
  currentlast: "Last",
  showfibolabels: true,
  showhtfcandle: false,
  upcol: "rgba(0, 255, 0, 0.25)",
  downcol: "rgba(255, 0, 0, 0.25)",
  wickcol: "rgba(120, 123, 134, 0.25)",
  enable0: true,
  level0: 0,
  color0: "#2962FF",
  enable1: true,
  level1: 0.236,
  color1: "#00E676",
  enable2: true,
  level2: 0.382,
  color2: "#FF5252",
  enable3: true,
  level3: 0.5,
  color3: "#FF9800",
  enable4: true,
  level4: 0.618,
  color4: "#00897B",
  enable5: true,
  level5: 0.786,
  color5: "#311B92",
  enable100: true,
  level100: 1,
  color100: "#2962FF",
  enable6: false,
  level6: -0.382,
  color6: "#787B86",
  enable7: false,
  level7: 1.236,
  color7: "#787B86"
};
var FIB = "Fibonacci Levels";
var levelInputs = (k, title) => {
  const d = defaultInputs;
  return [
    { id: `enable${k}`, type: "bool", title, defval: d[`enable${k}`], inline: k, group: FIB },
    { id: `level${k}`, type: "float", title: "", defval: d[`level${k}`], inline: k, group: FIB },
    { id: `color${k}`, type: "color", title: "", defval: d[`color${k}`], inline: k, group: FIB }
  ];
};
var inputConfig = [
  { id: "timeframe", type: "timeframe", title: "Higher Time Frame", defval: "D" },
  { id: "currentlast", type: "string", title: "Current or Last HTF Candle", defval: "Last", options: ["Current", "Last"] },
  { id: "showfibolabels", type: "bool", title: "Price Labels", defval: true },
  { id: "showhtfcandle", type: "bool", title: "Show HTF Candles", defval: false, inline: "candle" },
  { id: "upcol", type: "color", title: "", defval: defaultInputs.upcol, inline: "candle" },
  { id: "downcol", type: "color", title: "", defval: defaultInputs.downcol, inline: "candle" },
  { id: "wickcol", type: "color", title: "", defval: defaultInputs.wickcol, inline: "candle" },
  ...levelInputs("0", "Level 0"),
  ...levelInputs("1", "Level 1"),
  ...levelInputs("2", "Level 2"),
  ...levelInputs("3", "Level 3"),
  ...levelInputs("4", "Level 4"),
  ...levelInputs("5", "Level 5"),
  ...levelInputs("100", "Level 6"),
  ...levelInputs("6", "Level 7"),
  ...levelInputs("7", "Level 8")
];
var ORDER = ["100", "7", "6", "5", "4", "3", "2", "1", "0"];
var COLOR_OF = ["100", "7", "7", "5", "4", "3", "2", "1", "0"];
var TITLES = ["Level 6", "Level 8", "Level 7", "Level 5", "Level 4", "Level 3", "Level 2", "Level 1", "Level 0"];
var plotConfig = ORDER.map((_k, x) => ({
  id: `plot${x}`,
  title: TITLES[x],
  color: defaultInputs[`color${COLOR_OF[x]}`],
  lineWidth: 1,
  style: "linebr"
}));
var drawingKinds = ["label", "box"];
var metadata = {
  title: "Fibonacci levels MTF",
  shortTitle: "Fibonacci levels MTF",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const get = cfg;
  const enabled = ORDER.map((k) => Boolean(get[`enable${k}`]));
  const levels = ORDER.map((k) => Number(get[`level${k}`]));
  const colors = COLOR_OF.map((k) => String(get[`color${k}`]));
  const mintick = mintickOf(chart);
  const newbars = periodChanges(bars, cfg.timeframe, chart);
  resetDrawings({ box: 50, label: 50 });
  const plotValues = ORDER.map(() => new Array(n).fill(NaN));
  let htfhigh = n > 0 ? bars[0].high : NaN;
  let htflow = n > 0 ? bars[0].low : NaN;
  let htfopen = n > 0 ? bars[0].open : NaN;
  let counter = 0;
  let prevHigh = NaN;
  let prevLow = NaN;
  let prevOpen = NaN;
  let prevClose = NaN;
  const candle = [void 0, void 0, void 0];
  let open_ = NaN;
  let high_ = NaN;
  let low_ = NaN;
  let close_ = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const newbar = newbars[i];
    const htfclose = b.close;
    if (newbar) {
      htfhigh = b.high;
      htflow = b.low;
      htfopen = b.open;
      counter = 0;
    } else {
      htfhigh = Math.max(htfhigh, b.high);
      htflow = Math.min(htflow, b.low);
      counter += 1;
    }
    if (cfg.showhtfcandle) {
      if (!newbar) {
        for (const c of candle)
          if (c)
            box.delete(c);
      }
      const top = Math.max(htfopen, htfclose);
      const bottom = Math.min(htfopen, htfclose);
      candle[0] = box.new(
        i - counter,
        top,
        i,
        bottom,
        void 0,
        0,
        void 0,
        void 0,
        void 0,
        ge(htfclose, htfopen) ? cfg.upcol : cfg.downcol
      );
      candle[1] = box.new(i - counter, htfhigh, i, top, void 0, 0, void 0, void 0, void 0, cfg.wickcol);
      candle[2] = box.new(i - counter, bottom, i, htflow, void 0, 0, void 0, void 0, void 0, cfg.wickcol);
    }
    if (cfg.currentlast === "Last" && newbar) {
      open_ = prevOpen;
      high_ = prevHigh;
      low_ = prevLow;
      close_ = prevClose;
    } else if (cfg.currentlast === "Current") {
      open_ = htfopen;
      high_ = htfhigh;
      low_ = htflow;
      close_ = htfclose;
    }
    const mlevels = new Array(ORDER.length).fill(NaN);
    if (!newbar) {
      for (let x = 0; x < ORDER.length; x++) {
        mlevels[x] = enabled[x] ? ge(close_, open_) ? high_ - (high_ - low_) * levels[x] : low_ + (high_ - low_) * levels[x] : NaN;
      }
    }
    for (let x = 0; x < ORDER.length; x++)
      plotValues[x][i] = mlevels[x];
    if (i === n - 1 && cfg.showfibolabels) {
      const mid = (high_ + low_) / 2;
      for (let x = 0; x < ORDER.length; x++) {
        if (!enabled[x])
          continue;
        const level = mlevels[x];
        const stl = gt(level, mid) ? "label_lower_left" : lt(level, mid) ? "label_upper_left" : "label_left";
        label.new(
          i + 1,
          level,
          `${str.tostring(math.round(levels[x], 3))} (${str.tostring(math.round_to_mintick(level, mintick))})`,
          void 0,
          void 0,
          colors[x],
          stl,
          "#FFFFFF"
        );
      }
    }
    prevHigh = htfhigh;
    prevLow = htflow;
    prevOpen = htfopen;
    prevClose = htfclose;
  }
  setDrawingBar(null);
  const plots = {};
  ORDER.forEach((_k, x) => {
    plots[`plot${x}`] = bars.map((b, i) => ({ time: b.time, value: plotValues[x][i], color: colors[x] }));
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    ...drawingOutputs(bars)
  };
}
var FibonacciLevelsMtf = { calculate, metadata, defaultInputs, inputConfig, plotConfig, drawingKinds };
export {
  FibonacciLevelsMtf,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
