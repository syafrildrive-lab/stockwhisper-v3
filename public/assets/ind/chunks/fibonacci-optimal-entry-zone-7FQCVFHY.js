import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/fibonacci-optimal-entry-zone.ts
import {
  ta,
  line,
  label,
  linefill,
  str,
  Series,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  prd: 10,
  bull: true,
  bullColor: "#08EC32",
  bear: true,
  bearColor: "rgba(255, 34, 34, 1)",
  sWidth: 1,
  follow: true,
  swingline: true,
  swlineWidth: 2,
  swinglab: true,
  showOld: false,
  extend: true,
  golden: false,
  goldZone: "rgba(8, 153, 129, 0.5)",
  level1On: true,
  level2On: true,
  level1: 0.5,
  level2: 0.618,
  level1Color: "#4CAF50",
  level2Color: "#009688",
  fibbWidth: 1
};
var T1 = "Defines how many bars back the pivot high/low is calculated from. Higher values detect stronger swing structures.";
var T11 = "Show previous (historical) Fibonacci levels instead of clearing them each time new structure forms.";
var T15 = "Enable or disable individual Fibonacci levels. Checked levels will be drawn on the chart.";
var T16 = "Customize the specific Fibonacci retracement level value. 0.50 is midpoint, 0.618 is golden ratio.";
var T17 = "Choose the color for each Fibonacci level line. Use contrasting colors for clarity.";
var inputConfig = [
  { id: "prd", type: "int", title: "Structure Period", defval: 10, min: 1, group: "Structure", tooltip: T1 },
  {
    id: "bull",
    type: "bool",
    title: "Bullish Structure\u2004\u2004\u2004\u2004\u2004",
    defval: true,
    group: "Structure",
    inline: "Bullish",
    tooltip: "Enable to display bullish market structure (higher highs and higher lows)."
  },
  {
    id: "bullColor",
    type: "color",
    title: "",
    defval: "#08EC32",
    group: "Structure",
    inline: "Bullish",
    tooltip: "Select the color of bullish structure lines and labels."
  },
  {
    id: "bear",
    type: "bool",
    title: "Bearish Structure\u2004\u2004\u2004\u2004",
    defval: true,
    group: "Structure",
    inline: "Bearish",
    tooltip: "Enable to display bearish market structure (lower highs and lower lows)."
  },
  {
    id: "bearColor",
    type: "color",
    title: "",
    defval: "rgba(255, 34, 34, 1)",
    group: "Structure",
    inline: "Bearish",
    tooltip: "Select the color of bearish structure lines and labels."
  },
  {
    id: "sWidth",
    type: "int",
    title: "BoS Width",
    defval: 1,
    min: 1,
    max: 10,
    group: "Structure",
    inline: "width",
    tooltip: "Width of the Break of Structure (BoS) line to make it more visible on the chart."
  },
  {
    id: "follow",
    type: "bool",
    title: "Swing tracker",
    defval: true,
    group: "Fibonacci Mode",
    inline: "fibbinput",
    tooltip: "Enable automatic tracking of recent swing points. Adjusts Fibonacci levels in real-time as new swings form."
  },
  {
    id: "swingline",
    type: "bool",
    title: "Swing Line",
    defval: true,
    group: "Fibonacci Mode",
    inline: "fibbinput1",
    tooltip: "Enable to draw dotted lines connecting swing highs/lows (the swing trend line)."
  },
  {
    id: "swlineWidth",
    type: "int",
    title: " ",
    defval: 2,
    min: 1,
    max: 10,
    group: "Fibonacci Mode",
    inline: "fibbinput1",
    tooltip: "Adjust the thickness of the swing trend line. Useful for emphasizing or de-emphasizing swing connections."
  },
  {
    id: "swinglab",
    type: "bool",
    title: "Swing Lables",
    defval: true,
    group: "Fibonacci Mode",
    inline: "fibbinput2",
    tooltip: "Enable to show price labels at swing highs/lows. Helps visualize turning points with exact prices."
  },
  { id: "showOld", type: "bool", title: "Previous", defval: false, group: "Fibonacci", inline: "fibbinput", tooltip: T11 },
  {
    id: "extend",
    type: "bool",
    title: "Extend",
    defval: true,
    group: "Fibonacci",
    inline: "fibbinput",
    tooltip: `${T11}

Enable to keep Fibonacci levels extended forward to the current bar. Helps maintain context while trading.`
  },
  {
    id: "golden",
    type: "bool",
    title: "Fill Golden Zone",
    defval: false,
    group: "Fibonacci",
    inline: "golden",
    tooltip: "Enable to fill the Golden Zone (typically 0.5 - 0.618 retracement) between the first two Fibonacci levels."
  },
  {
    id: "goldZone",
    type: "color",
    title: "",
    defval: "rgba(8, 153, 129, 0.5)",
    group: "Fibonacci",
    inline: "golden",
    tooltip: "Select the fill color for the Golden Zone. Softer transparency is ideal to avoid chart clutter."
  },
  { id: "level1On", type: "bool", title: "", defval: true, inline: "1", tooltip: T15 },
  { id: "level2On", type: "bool", title: "", defval: true, inline: "2", tooltip: T15 },
  { id: "level1", type: "float", title: "", defval: 0.5, step: 0.1, inline: "1", tooltip: T16 },
  { id: "level2", type: "float", title: "", defval: 0.618, step: 0.1, inline: "2", tooltip: T16 },
  { id: "level1Color", type: "color", title: "", defval: "#4CAF50", inline: "1", tooltip: T17 },
  { id: "level2Color", type: "color", title: "", defval: "#009688", inline: "2", tooltip: T17 },
  {
    id: "fibbWidth",
    type: "int",
    title: "Fibb Width",
    defval: 1,
    min: 1,
    max: 10,
    inline: "width_",
    tooltip: "Sets the thickness of the Fibonacci level lines. Increase for better visibility."
  }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "linefill"];
var metadata = {
  title: "Fibonacci Optimal Entry Zone [OTE] (Zeiierman)",
  shortTitle: "Fibonacci Optimal Entry Zone [OTE] (Zeiierman)",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = Math.trunc(cfg.prd);
  const fg = foregroundColorOf(chart);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const pvtHi = A(ta.pivothigh(new Series(bars, (b) => b.high), prd, prd));
  const pvtLo = A(ta.pivotlow(new Series(bars, (b) => b.low), prd, prd));
  const levelsBool = [cfg.level1On, cfg.level2On];
  const inputLevels = [cfg.level1, cfg.level2];
  const levelsCol = [cfg.level1Color, cfg.level2Color];
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS });
  try {
    setDrawingBar(0, n === 1);
    let pos = 0;
    let Up = NaN;
    let Dn = NaN;
    let iUp = NaN;
    let iDn = NaN;
    let swingLow = NaN;
    let swingHigh = NaN;
    let iswingLow = NaN;
    let iswingHigh = NaN;
    const levels = [];
    const colors = [];
    let flevels = [];
    const trend = varDrawing();
    const labelStart = varDrawing();
    const labelEndu = varDrawing();
    const labelEndd = varDrawing();
    for (let b = 0; b < n; b++) {
      setDrawingBar(b, b === n - 1);
      const { high, low } = bars[b];
      if (levels.length === 0) {
        for (let k = 0; k < levelsBool.length; k++) {
          if (levelsBool[k]) {
            levels.push(inputLevels[k]);
            colors.unshift(levelsCol[k]);
          }
        }
      }
      const createLabel = (x, y, txt, col, z) => label.new(x, y, txt, "bar_index", "price", "transparent", z ? "label_down" : "label_up", col);
      const createLine = (x1, y1, y, col, w) => line.new(x1, y1, b, y, "bar_index", "none", col, "solid", w);
      const updateLine = (l, y, i) => {
        line.set_xy1(l, i, y);
        line.set_xy2(l, b, y);
      };
      const fibb = (v, h, l, ih, il) => {
        let f = NaN;
        if (il < ih)
          f = h - (h - l) * v;
        if (il > ih)
          f = l + (h - l) * v;
        return f;
      };
      const price = (x) => str.tostring(x, "#.##");
      const relabel = (v, x, y, z) => {
        if (v.value)
          label.delete(v.value);
        v.value = createLabel(x, y, price(y), fg, z);
      };
      const clearLevels = () => {
        if (!cfg.showOld) {
          if (trend.value)
            line.delete(trend.value);
          for (const l of flevels)
            line.delete(l);
        }
        flevels = [];
      };
      const prevUp = Up;
      const prevDn = Dn;
      const prevIUp = iUp;
      const prevIDn = iDn;
      Up = Math.max(prevUp, high);
      Dn = Math.min(prevDn, low);
      if (!Number.isNaN(pvtHi[b]) && pos <= 0)
        Up = pvtHi[b];
      if (!Number.isNaN(pvtLo[b]) && pos >= 0)
        Dn = pvtLo[b];
      if (gt(Up, prevUp)) {
        iUp = b;
        const centerBull = Math.round((prevIUp + b) / 2);
        if (pos <= 0) {
          clearLevels();
          if (cfg.bull) {
            createLabel(centerBull, prevUp, "CHoCH", cfg.bullColor, true);
            createLine(prevIUp, prevUp, prevUp, cfg.bullColor, cfg.sWidth);
            levels.forEach((l, i) => {
              const val = fibb(l, Up, Dn, iUp, iDn);
              flevels.unshift(createLine(iDn, val, val, colors[i], cfg.fibbWidth));
            });
            if (cfg.swingline) {
              trend.value = line.new(iDn, Dn, b, Up, "bar_index", "none", cfg.bullColor, "dotted", cfg.swlineWidth);
            }
            if (cfg.swinglab)
              relabel(labelEndu, b, Up, true);
          }
          pos = 1;
          swingLow = Dn;
          iswingLow = iDn;
        } else if (pos === 1 || pos > 1) {
          if (flevels.length > 0 && cfg.bull) {
            levels.forEach((l, i) => {
              const val = cfg.follow ? fibb(l, Up, Dn, iUp, iDn) : fibb(l, Up, swingLow, iUp, iswingLow);
              updateLine(flevels[i], val, cfg.follow ? iDn : iswingLow);
            });
            if (cfg.follow && trend.value)
              line.set_xy1(trend.value, iDn, Dn);
            if (pos > 1 && cfg.swinglab)
              relabel(labelStart, iDn, Dn, false);
            if (trend.value)
              line.set_xy2(trend.value, b, Up);
            if (cfg.swinglab)
              relabel(labelEndu, b, Up, true);
          }
          pos = pos === 1 ? 2 : pos + 1;
        }
      } else if (lt(Up, prevUp)) {
        iUp = b - prd;
      }
      if (lt(Dn, prevDn)) {
        iDn = b;
        const centerBear = Math.round((prevIDn + b) / 2);
        if (pos >= 0) {
          clearLevels();
          if (cfg.bear) {
            createLabel(centerBear, prevDn, "CHoCH", cfg.bearColor, false);
            createLine(prevIDn, prevDn, prevDn, cfg.bearColor, cfg.sWidth);
            levels.forEach((l, i) => {
              const val = fibb(l, Dn, Up, iDn, iUp);
              flevels.unshift(createLine(iUp, val, val, colors[i], cfg.fibbWidth));
            });
            if (cfg.swingline) {
              trend.value = line.new(iUp, Up, b, Dn, "bar_index", "none", cfg.bearColor, "dotted", cfg.swlineWidth);
            }
            if (cfg.swinglab)
              relabel(labelEndd, b, Dn, false);
          }
          pos = -1;
          swingHigh = Up;
          iswingHigh = iUp;
        } else if (pos === -1 || pos < -1) {
          if (flevels.length > 0 && cfg.bear) {
            levels.forEach((l, i) => {
              const val = cfg.follow ? fibb(l, Up, Dn, iUp, iDn) : fibb(l, Dn, swingHigh, iDn, iswingHigh);
              updateLine(flevels[i], val, cfg.follow ? iUp : iswingHigh);
            });
            if (cfg.follow && trend.value)
              line.set_xy1(trend.value, iUp, Up);
            if (pos < -1 && cfg.swinglab)
              relabel(labelStart, iUp, Up, true);
            if (trend.value)
              line.set_xy2(trend.value, b, Dn);
            if (pos < -1 && cfg.swinglab)
              relabel(labelEndd, b, Dn, false);
          }
          pos = pos === -1 ? -2 : pos - 1;
        }
      } else if (gt(Dn, prevDn)) {
        iDn = b - prd;
      }
      if (cfg.extend) {
        if (pos >= 0 && cfg.bull && flevels.length > 0)
          for (const l of flevels)
            line.set_x2(l, b);
        if (pos <= 0 && cfg.bear && flevels.length > 0)
          for (const l of flevels)
            line.set_x2(l, b);
      }
      if (cfg.golden && flevels.length > 1)
        linefill.new(flevels[0], flevels[1], cfg.goldZone);
    }
  } finally {
    setDrawingBar(null);
  }
  const T = (x) => barTime(bars, x);
  const drawn = (l) => [l.x1, l.y1, l.x2, l.y2].every((v) => !Number.isNaN(v));
  const lineData = (l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: l.width,
    ...l.style && l.style !== "solid" ? { style: l.style } : {}
  });
  const liveLines = line.all();
  const alive = new Set(liveLines);
  const lines = liveLines.filter(drawn).map(lineData);
  const labels = label.all().filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    color: "transparent",
    textColor: String(l.textcolor),
    style: l.style
  }));
  const linefills = linefill.all().filter((f) => alive.has(f.line1) && alive.has(f.line2) && drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: String(f.color) }));
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels,
    linefills
  };
}
var FibonacciOptimalEntryZone = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  FibonacciOptimalEntryZone,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
