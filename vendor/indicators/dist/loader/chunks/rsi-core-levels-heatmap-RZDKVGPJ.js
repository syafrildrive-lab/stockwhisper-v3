import {
  backgroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/rsi-core-levels-heatmap.ts
import {
  ta,
  color,
  str,
  callsite,
  getSourceSeries,
  line,
  label,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  maxActiveLevels: 5,
  rsiLength: 14,
  sigLength: 14,
  sigColor: "#FF9800",
  bullBaseColor: "#04C370",
  bearBaseColor: "#FF0000",
  showMidZone: true,
  midZoneColorInput: "#FDD835",
  showTable: true,
  tablePos: "top_right"
};
var inputConfig = [
  {
    id: "maxActiveLevels",
    type: "int",
    title: "Max Active Levels & Labels",
    defval: 5,
    min: 1,
    group: "Core Settings",
    tooltip: "Maximum number of active lines and labels allowed on the price chart simultaneously before old ones are removed on the last bar."
  },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1, tooltip: "RSI Line Length.", group: "Core Settings" },
  {
    id: "sigLength",
    type: "int",
    title: "Signal Line Length",
    defval: 14,
    min: 1,
    group: "Core Settings",
    tooltip: "The smoothing period used to calculate the RSI Signal Line."
  },
  {
    id: "sigColor",
    type: "color",
    title: "Signal Line Color",
    defval: "#FF9800",
    group: "Core Settings",
    tooltip: "The color used to display the RSI Signal Line."
  },
  {
    id: "bullBaseColor",
    type: "color",
    title: "Bullish Base Color",
    defval: "#04C370",
    group: "Color Theme",
    tooltip: "The intense color used when RSI is heavily oversold."
  },
  {
    id: "bearBaseColor",
    type: "color",
    title: "Bearish Base Color",
    defval: "#FF0000",
    group: "Color Theme",
    tooltip: "The intense color used when RSI is heavily overbought."
  },
  {
    id: "showMidZone",
    type: "bool",
    title: "Show Midline Squeeze Zone",
    defval: true,
    group: "Midline Settings",
    tooltip: "Toggle the visibility of the neutral compression gradient area around the 50 line."
  },
  {
    id: "midZoneColorInput",
    type: "color",
    title: "Midline Zone Color",
    defval: "#FDD835",
    group: "Midline Settings",
    tooltip: "Choose the color for the neutral compression zone gradient."
  },
  {
    id: "showTable",
    type: "bool",
    title: "Show Dashboard Table",
    defval: true,
    group: "Dashboard Settings",
    tooltip: "Toggle the visibility of the closest levels dashboard."
  },
  {
    id: "tablePos",
    type: "string",
    title: "Table Position",
    defval: "top_right",
    group: "Dashboard Settings",
    options: ["top_right", "bottom_right", "top_left", "bottom_left"]
  }
];
var plotConfig = [
  { id: "plot0", title: "RSI (Gradiented)", color: "#04C370", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF9800", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_mid", price: 50, title: "Middle Line", color: "#787B86", linestyle: "dashed" }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Overbought Track", style: "square", location: "absolute", color: "#FF0000", size: "tiny" },
  { id: "shape1", kind: "shape", title: "Midline Squeeze Track", style: "square", location: "absolute", color: "#FDD835", size: "tiny" },
  { id: "shape2", kind: "shape", title: "Oversold Track", style: "square", location: "absolute", color: "#04C370", size: "tiny" },
  {
    id: "shape3",
    kind: "shape",
    title: "Main Chart Overbought",
    style: "square",
    location: "abovebar",
    color: "#FF0000",
    size: "tiny",
    forceOverlay: true
  },
  {
    id: "shape4",
    kind: "shape",
    title: "Main Chart Oversold",
    style: "square",
    location: "belowbar",
    color: "#04C370",
    size: "tiny",
    forceOverlay: true
  }
];
var drawingKinds = ["line", "label", "table"];
var metadata = {
  title: "RSI Core Levels Heatmap [BigBeluga]",
  shortTitle: "RSI Core Levels Heatmap [BigBeluga]",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
var BLACK = "#363A45";
var le = (a, b) => a - b <= EPS;
var ge = (a, b) => b - a <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const rsiSeries = ta.rsi(getSourceSeries(bars, "close"), cfg.rsiLength);
  const rsi = rsiSeries.toArray().map((v) => v ?? NaN);
  const sig = ta.sma(rsiSeries, cfg.sigLength).toArray().map((v) => v ?? NaN);
  const bull = cfg.bullBaseColor;
  const bear = cfg.bearBaseColor;
  const mid = cfg.midZoneColorInput;
  const lastConfirmed = lastBarConfirmedOf(chart);
  resetDrawings({ line: 500, label: 50 });
  const crossUp = callsite.crossover();
  const crossDown = callsite.crossunder();
  const activeBlocks = [];
  const overlapping = (high, low) => activeBlocks.some((item) => le(high, item.topPrice) && ge(high, item.botPrice) || ge(low, item.botPrice) && le(low, item.topPrice) || ge(high, item.topPrice) && le(low, item.botPrice));
  const gradient = (v, lo, hi, c1, c2) => String(color.from_gradient(v, lo, hi, c1, c2) ?? "transparent");
  const pRsi = [];
  const pSig = [];
  const markers = [];
  let closestSup = NaN;
  let closestRes = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const r = rsi[i];
    const isLast = i === n - 1;
    const bullBlock = crossUp(r, sig[i]) && lt(r, 50);
    const bearBlock = crossDown(r, sig[i]) && gt(r, 50);
    if (!isLast || lastConfirmed) {
      if (bullBlock) {
        for (let k = 0; k <= 10 && k <= i; k++) {
          const c = bars[i - k];
          if (lt(c.close, c.open)) {
            const top = c.open;
            const bot = c.low;
            if (!overlapping(top, bot)) {
              const dyn = gradient(rsi[i - k], 15, 50, bull, String(color.new(bull, 80)));
              const l = line.new(i - k, bot, i, bot, "bar_index", "none", dyn, "solid", 2, true);
              const lb = label.new(
                i,
                bot,
                "RSI: " + str.tostring(rsi[i - k], "#.##"),
                "bar_index",
                "price",
                String(color.new(BLACK, 100)),
                "label_left",
                dyn,
                "normal",
                "center",
                "",
                "default",
                true
              );
              activeBlocks.push({ lvlLine: l, lvlLabel: lb, topPrice: top, botPrice: bot, isBull: true });
            }
            break;
          }
        }
      }
      if (bearBlock) {
        for (let k = 0; k <= 10 && k <= i; k++) {
          const c = bars[i - k];
          if (gt(c.close, c.open)) {
            const top = c.high;
            const bot = c.open;
            if (!overlapping(top, bot)) {
              const dyn = gradient(rsi[i - k], 50, 85, String(color.new(bear, 80)), bear);
              const l = line.new(i - k, top, i, top, "bar_index", "none", dyn, "solid", 2, true);
              const lb = label.new(
                i,
                top,
                "RSI: " + str.tostring(rsi[i - k], "#.##"),
                "bar_index",
                "price",
                String(color.new(BLACK, 100)),
                "label_left",
                dyn,
                "normal",
                "center",
                "",
                "default",
                true
              );
              activeBlocks.push({ lvlLine: l, lvlLabel: lb, topPrice: top, botPrice: bot, isBull: false });
            }
            break;
          }
        }
      }
    }
    if (activeBlocks.length > 0) {
      for (let j = activeBlocks.length - 1; j >= 0; j--) {
        const item = activeBlocks[j];
        const broken = item.isBull ? lt(b.close, item.botPrice) : gt(b.close, item.topPrice);
        if (broken) {
          label.delete(item.lvlLabel);
          line.set_style(item.lvlLine, "dashed");
          line.set_color(item.lvlLine, "#787B86");
          line.set_width(item.lvlLine, 1);
          activeBlocks.splice(j, 1);
        } else {
          line.set_x2(item.lvlLine, i);
          label.set_x(item.lvlLabel, i);
        }
      }
      if (isLast && activeBlocks.length > cfg.maxActiveLevels) {
        const toDelete = activeBlocks.length - cfg.maxActiveLevels;
        for (let j = 0; j < toDelete; j++) {
          const old = activeBlocks.shift();
          line.delete(old.lvlLine);
          label.delete(old.lvlLabel);
        }
      }
    }
    if (isLast) {
      let minSup = NaN;
      let minRes = NaN;
      for (const item of activeBlocks) {
        if (item.isBull) {
          const dist = b.close - item.botPrice;
          if (ge(dist, 0) && (isNaN(minSup) || lt(dist, minSup))) {
            minSup = dist;
            closestSup = item.botPrice;
          }
        } else {
          const dist = item.topPrice - b.close;
          if (ge(dist, 0) && (isNaN(minRes) || lt(dist, minRes))) {
            minRes = dist;
            closestRes = item.topPrice;
          }
        }
      }
    }
    pRsi.push({ time: b.time, value: r, color: gradient(r, 30, 70, bull, bear) });
    pSig.push({ time: b.time, value: sig[i], color: cfg.sigColor });
    const isOverbought = ge(r, 70);
    const isOversold = le(r, 30);
    const isSqueeze = cfg.showMidZone && ge(r, 40) && le(r, 60);
    const colorOB = gradient(r, 70, 100, String(color.new(bear, 90)), String(color.new(bear, 0)));
    const colorOS = gradient(r, 0, 30, String(color.new(bull, 0)), String(color.new(bull, 90)));
    if (isOverbought) {
      markers.push({ id: "shape0", time: b.time, position: "atPriceMiddle", price: 95, shape: "square", color: colorOB, size: "tiny" });
    }
    if (isSqueeze) {
      const sq = lt(r, 50) ? gradient(r, 45, 50, String(color.new(mid, 100)), String(color.new(mid, 0))) : gradient(r, 50, 55, String(color.new(mid, 0)), String(color.new(mid, 100)));
      markers.push({ id: "shape1", time: b.time, position: "atPriceMiddle", price: 50, shape: "square", color: sq, size: "tiny" });
    }
    if (isOversold) {
      markers.push({ id: "shape2", time: b.time, position: "atPriceMiddle", price: 5, shape: "square", color: colorOS, size: "tiny" });
    }
    if (isOverbought) {
      markers.push({ id: "shape3", time: b.time, position: "aboveBar", shape: "square", color: colorOB, size: "tiny", forceOverlay: true });
    }
    if (isOversold) {
      markers.push({ id: "shape4", time: b.time, position: "belowBar", shape: "square", color: colorOS, size: "tiny", forceOverlay: true });
    }
  }
  setDrawingBar(null);
  const tables = [];
  if (cfg.showTable && n > 0) {
    const close = bars[n - 1].close;
    const white = "#FFFFFF";
    const cells = [];
    const cell = (column, row, text, textColor, bgColor) => cells.push({ column, row, text, textColor, textSize: "normal", ...bgColor ? { bgColor } : {} });
    cell(0, 0, "Level Type", white, "#4f5569");
    cell(1, 0, "Price Value", white, "#4f5569");
    cell(2, 0, "Distance (Points / %)", white, "#4f5569");
    cell(0, 1, "Current Close", white);
    cell(1, 1, str.tostring(close, "#.##"), white);
    cell(2, 1, "Pivot Center", white);
    if (!isNaN(closestRes)) {
      const pts = closestRes - close;
      const per = pts / close * 100;
      cell(0, 2, "Nearest Resistance", bear);
      cell(1, 2, str.tostring(closestRes, "#.##"), white);
      cell(2, 2, str.tostring(pts, "#.##") + " (" + str.tostring(per, "#.##") + "%)", bear);
    } else {
      cell(0, 2, "Nearest Resistance", bear);
      cell(1, 2, "None Active", white);
      cell(2, 2, "-", bear);
    }
    if (!isNaN(closestSup)) {
      const pts = close - closestSup;
      const per = pts / close * 100;
      cell(0, 3, "Nearest Support", bull);
      cell(1, 3, str.tostring(closestSup, "#.##"), white);
      cell(2, 3, str.tostring(pts, "#.##") + " (" + str.tostring(per, "#.##") + "%)", bull);
    } else {
      cell(0, 3, "Nearest Support", bull);
      cell(1, 3, "None Active", white);
      cell(2, 3, "-", bull);
    }
    tables.push({
      position: cfg.tablePos,
      columns: 3,
      rows: 4,
      cells,
      bgColor: String(color.new(BLACK, 30)),
      borderColor: backgroundColorOf(chart),
      borderWidth: 1
    });
  }
  const T = (index) => bars[index].time;
  const lines = line.all().map((l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: l.width,
    ...l.style === "dashed" ? { style: "dashed" } : {},
    forceOverlay: true
  }));
  const labels = label.all().map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    color: String(color.new(BLACK, 100)),
    textColor: String(l.textcolor),
    style: "label_left",
    forceOverlay: true
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: pRsi, plot1: pSig },
    hlines: [{ value: 50, options: { title: "Middle Line", color: "#787B86", linestyle: "dashed" } }],
    markers,
    lines,
    labels,
    tables
  };
}
var RsiCoreLevelsHeatmap = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  shapeConfig,
  drawingKinds
};
export {
  RsiCoreLevelsHeatmap,
  calculate,
  defaultInputs,
  drawingKinds,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
