import {
  backgroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/abc-on-recursive-zigzag.ts
import {
  taCore,
  math,
  str,
  color,
  compare,
  line,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  theme: "DARK",
  zigzagLength: 13,
  depth: 200,
  minimumZigZagLevel: 0,
  base: "ABC Extension",
  entryRatio: 0.3,
  targetRatio: 1,
  stopRatio: 0,
  logScale: false,
  useClosePricesForEntry: true,
  useClosePricesForTarget: true,
  useClosePricesForStop: true,
  useClosePricesForRetest: true,
  tradeCondition: "any"
};
var TRADE_CONDITION_TOOLTIP = "any - no filter\ntrend - Both A and B pivots in the direction of trend. Example, HH, and HL for long signal and LH and LL for short signal\nreverse - Both A and B pivots in the opposite direction of trend. Example, LH, and LL for long signal and HH and HL for short signal\ncontracting - Consider only if both A and B pivots are either LH or HL\nexpanding - Consider only if both A and B pivots are either HH or LL";
var inputConfig = [
  {
    id: "theme",
    type: "string",
    title: "Theme",
    defval: "DARK",
    options: ["DARK", "LIGHT"],
    group: "Generic Settings",
    display: "none",
    tooltip: "Chart theme settings. Line and label colors are generted based on the theme settings. If dark theme is selected, lighter colors are used and if light theme is selected, darker colors are used."
  },
  {
    id: "zigzagLength",
    type: "int",
    title: "Length",
    defval: 13,
    step: 5,
    min: 3,
    group: "Zigzag",
    display: "none",
    tooltip: "Zigzag length for level 0 zigzag"
  },
  {
    id: "depth",
    type: "int",
    title: "Depth",
    defval: 200,
    step: 25,
    max: 500,
    group: "Zigzag",
    display: "none",
    tooltip: "Zigzag depth refers to max number of pivots to show on chart"
  },
  {
    id: "minimumZigZagLevel",
    type: "int",
    title: "Minimum Zigzag Level",
    defval: 0,
    min: 0,
    group: "Zigzag",
    display: "none",
    tooltip: "Minimum zigzag level to consider for pattern scanning"
  },
  {
    id: "base",
    type: "string",
    title: "Base",
    defval: "ABC Extension",
    options: ["ABC Extension", "BC Retracement"],
    group: "ABC",
    display: "none",
    tooltip: "Base on which entry, stop and target are calculated"
  },
  {
    id: "entryRatio",
    type: "float",
    title: "Entry Ratio",
    defval: 0.3,
    min: 0.1,
    step: 0.1,
    group: "ABC",
    display: "none",
    tooltip: "Entry ratio for the calculation of entry level"
  },
  {
    id: "targetRatio",
    type: "float",
    title: "Target Ratio",
    defval: 1,
    group: "ABC",
    display: "none",
    tooltip: "Target Ratio for the calculation of target level"
  },
  {
    id: "stopRatio",
    type: "float",
    title: "Stop Ratio",
    defval: 0,
    max: 0,
    step: 0.1,
    group: "ABC",
    display: "none",
    tooltip: "Stop Ratio for the calculation of stop level"
  },
  {
    id: "logScale",
    type: "bool",
    title: "Log Scale",
    defval: false,
    group: "ABC",
    display: "none",
    tooltip: "Use log scale for scanning and targets"
  },
  {
    id: "useClosePricesForEntry",
    type: "bool",
    title: "Entry",
    defval: true,
    group: "Use Close Prices",
    inline: "ucp",
    display: "none",
    tooltip: "Use close prices for tracking"
  },
  {
    id: "useClosePricesForTarget",
    type: "bool",
    title: "Target",
    defval: true,
    group: "Use Close Prices",
    inline: "ucp",
    display: "none",
    tooltip: "Use close prices for tracking"
  },
  {
    id: "useClosePricesForStop",
    type: "bool",
    title: "Stop",
    defval: true,
    group: "Use Close Prices",
    inline: "ucp",
    display: "none",
    tooltip: "Use close prices for tracking"
  },
  {
    id: "useClosePricesForRetest",
    type: "bool",
    title: "Retest",
    defval: true,
    group: "Use Close Prices",
    inline: "ucp",
    display: "none",
    tooltip: "Use close prices for tracking"
  },
  {
    id: "tradeCondition",
    type: "string",
    title: "Trade Condition",
    defval: "any",
    options: ["any", "trend", "reverse", "contracting", "expanding"],
    group: "ABC",
    display: "none",
    tooltip: TRADE_CONDITION_TOOLTIP
  }
];
var plotConfig = [];
var metadata = {
  title: "ABC on Recursive Zigzag [Trendoscope]",
  shortTitle: "ABC-RZ[Trendoscope]",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 500;
var MAX_BOXES = 50;
var DARK_COLORS = [
  [251, 244, 109],
  [141, 186, 81],
  [74, 159, 245],
  [255, 153, 140],
  [255, 149, 0],
  [0, 234, 211],
  [167, 153, 183],
  [255, 210, 113],
  [119, 217, 112],
  [95, 129, 228],
  [235, 146, 190],
  [198, 139, 89],
  [200, 149, 149],
  [196, 182, 182],
  [255, 190, 15],
  [192, 226, 24],
  [153, 140, 235],
  [206, 31, 107],
  [251, 54, 64],
  [194, 255, 217],
  [255, 219, 197],
  [121, 180, 183]
];
var LIGHT_COLORS = [
  [61, 86, 178],
  [57, 163, 136],
  [250, 30, 14],
  [169, 51, 58],
  [225, 87, 138],
  [62, 124, 23],
  [244, 164, 66],
  [134, 72, 121],
  [113, 159, 176],
  [170, 46, 230],
  [161, 37, 104],
  [189, 32, 0],
  [16, 86, 82],
  [200, 92, 92],
  [63, 51, 81],
  [114, 106, 149],
  [171, 109, 35],
  [247, 136, 18],
  [51, 71, 86],
  [12, 123, 147],
  [195, 43, 173]
];
var newPivot = (point, dir) => ({ point, dir, level: 0, ratio: 1 });
var newZigzag = (length, numberOfPivots) => ({ length, numberOfPivots, level: 0, pivots: [], newPivot: false });
function addNewPivot(z, pivot) {
  const dir = Math.sign(pivot.dir);
  if (z.pivots.length >= 1) {
    const lastPivot = z.pivots[0];
    const lastValue = lastPivot.point.price;
    if (Math.sign(lastPivot.dir) === Math.sign(dir))
      throw new Error("Direction mismatch");
    if (z.pivots.length >= 2) {
      const llastPivot = z.pivots[1];
      const value = pivot.point.price;
      const llastValue = llastPivot.point.price;
      pivot.dir = compare.gt(dir * value, dir * llastValue) ? dir * 2 : dir;
      pivot.ratio = Math.abs(lastValue - value) / Math.abs(llastValue - lastValue);
    }
  }
  z.pivots.unshift(pivot);
  if (z.pivots.length > z.numberOfPivots)
    z.pivots.pop();
}
function nextLevel(z) {
  const next = newZigzag(z.length, z.numberOfPivots);
  next.level = z.level + 1;
  if (z.pivots.length > 0) {
    let tempBullish = null;
    let tempBearish = null;
    for (let i = z.pivots.length - 1; i >= 0; i--) {
      const lPivot = { ...z.pivots[i] };
      const dir = lPivot.dir;
      const newDir = Math.sign(dir);
      const value = lPivot.point.price;
      lPivot.level = lPivot.level + 1;
      if (next.pivots.length > 0) {
        const lastPivot = next.pivots[0];
        const lastDir = Math.sign(lastPivot.dir);
        const lastValue = lastPivot.point.price;
        if (Math.abs(dir) === 2) {
          if (lastDir === newDir) {
            if (compare.lt(dir * lastValue, dir * value)) {
              next.pivots.shift();
            } else {
              const tempPivot = newDir > 0 ? tempBearish : tempBullish;
              if (tempPivot)
                addNewPivot(next, tempPivot);
              else
                continue;
            }
          } else {
            const tempFirst = newDir > 0 ? tempBullish : tempBearish;
            const tempSecond = newDir > 0 ? tempBearish : tempBullish;
            if (tempFirst && tempSecond) {
              if (compare.gt(newDir * tempFirst.point.price, newDir * lPivot.point.price)) {
                addNewPivot(next, tempFirst);
                addNewPivot(next, tempSecond);
              }
            }
          }
          addNewPivot(next, lPivot);
          tempBullish = null;
          tempBearish = null;
        } else {
          const tempPivot = newDir > 0 ? tempBullish : tempBearish;
          if (tempPivot) {
            if (compare.gt(lPivot.point.price * dir, tempPivot.point.price * dir)) {
              if (newDir > 0)
                tempBullish = lPivot;
              else
                tempBearish = lPivot;
            }
          } else if (newDir > 0) {
            tempBullish = lPivot;
          } else {
            tempBearish = lPivot;
          }
        }
      } else if (Math.abs(dir) === 2) {
        addNewPivot(next, lPivot);
      }
    }
  }
  if (next.pivots.length >= z.pivots.length)
    next.pivots = [];
  return next;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { gt, ge, le, lt, eq } = compare;
  const mintick = mintickOf(chart);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const length = cfg.zigzagLength;
  const pHighBar = taCore.highestbars(high, length);
  const pLowBar = taCore.lowestbars(low, length);
  const pHighArr = taCore.highest(high, length);
  const pLowArr = taCore.lowest(low, length);
  const condition = { any: 0, trend: 1, reverse: 2, contracting: 3, expanding: 4 }[cfg.tradeCondition] ?? 4;
  const baseVal = cfg.base === "ABC Extension" ? 1 : 2;
  const roundTo = (value, precision) => precision < 0 ? math.round_to_mintick(value, mintick) : math.round(value, precision);
  const retracement = (a, b, ratio) => roundTo(cfg.logScale ? b * Math.pow(a / b, ratio) : b - (b - a) * ratio, -1);
  const retracementRatio = (a, b, c) => roundTo(cfg.logScale ? Math.log(c / b) / Math.log(a / b) : (b - c) / (b - a), 3);
  const extension = (a, b, c, ratio) => roundTo(cfg.logScale ? c * Math.pow(b / a, ratio) : c + (b - a) * ratio, -1);
  const zigzag = newZigzag(length, cfg.depth);
  const abcdPatterns = [];
  const oldPatterns = [];
  const bullishCounts = [0, 0, 0];
  const bearishCounts = [0, 0, 0];
  const alertCalls = [];
  let barTime = 0;
  const themeColors = (cfg.theme === "DARK" ? DARK_COLORS : LIGHT_COLORS).map(([r, g, b]) => String(color.rgb(r, g, b)));
  const calculateTargets = (p) => {
    const a = p.a.point.price;
    const b = p.b.point.price;
    const c = p.c.point.price;
    p.entryPrice = baseVal === 1 ? extension(a, b, c, cfg.entryRatio) : retracement(b, c, cfg.entryRatio);
    p.targetPrice = baseVal === 1 ? extension(a, b, c, cfg.targetRatio) : retracement(b, c, cfg.targetRatio);
    p.stopPrice = baseVal === 1 ? extension(a, b, c, cfg.stopRatio) : retracement(b, c, cfg.stopRatio);
    return p;
  };
  const withinEntry = (p, close) => {
    const dir = gt(p.c.point.price, p.b.point.price) ? -1 : 1;
    return lt(close * dir, p.entryPrice * dir);
  };
  const deleteDrawing = (p) => {
    const d = p.drawing;
    if (d) {
      for (const l of d.lines)
        if (l.object)
          line.delete(l.object);
      for (const l of d.labels)
        if (l.object)
          label.delete(l.object);
      for (const b of d.boxes)
        if (b.object)
          box.delete(b.object);
      p.drawing = null;
    }
    return p;
  };
  const draw = (p) => {
    const d = p.drawing;
    if (!d)
      return p;
    const col = p.patternColor;
    for (const l of d.lines) {
      if (l.object)
        line.delete(l.object);
      l.object = line.new(l.from.index, l.from.price, l.to.index, l.to.price, "bar_index", "none", col, l.style, l.width);
    }
    for (const l of d.labels) {
      if (l.object)
        label.delete(l.object);
      l.object = label.new(l.point.index, l.point.price, l.text, "bar_index", l.yloc, color.blue, "none", col, "normal", "center");
    }
    for (const b of d.boxes) {
      if (b.object)
        box.delete(b.object);
      b.object = box.new(
        Math.min(b.p1.index, b.p2.index),
        Math.max(b.p1.price, b.p2.price),
        Math.max(b.p1.index, b.p2.index),
        Math.min(b.p1.price, b.p2.price),
        col,
        1,
        "solid",
        "none",
        "bar_index",
        b.bgcolor,
        void 0,
        void 0,
        "#FFFFFF"
      );
    }
    return p;
  };
  const createDrawing = (p) => {
    if (p.drawing)
      deleteDrawing(p);
    const a = p.a.point;
    const b = p.b.point;
    const c = p.c.point;
    const acMid = { index: Math.trunc((a.index + c.index) / 2), price: (a.price + c.price) / 2 };
    const abcRatioValue = retracementRatio(a.price, b.price, c.price);
    const acYloc = lt(a.price, b.price) ? "belowbar" : "abovebar";
    const bdYloc = gt(a.price, b.price) ? "belowbar" : "abovebar";
    const entryPoint = { index: c.index, price: p.entryPrice };
    const barDiff = Math.min((c.index - a.index) / 2, 490);
    const endIndex = Math.trunc(c.index + barDiff);
    p.drawing = {
      lines: [
        { from: a, to: b, width: 1, style: "solid", object: null },
        { from: b, to: c, width: 1, style: "solid", object: null },
        { from: a, to: c, width: 0, style: "dotted", object: null }
      ],
      labels: [
        { point: acMid, text: str.tostring(abcRatioValue), yloc: "price", object: null },
        { point: a, text: "A", yloc: acYloc, object: null },
        { point: b, text: "B", yloc: bdYloc, object: null },
        { point: c, text: "C", yloc: acYloc, object: null }
      ],
      boxes: [
        { p1: entryPoint, p2: { index: endIndex, price: p.stopPrice }, bgcolor: String(color.new(color.red, 90)), object: null },
        { p1: entryPoint, p2: { index: endIndex, price: p.targetPrice }, bgcolor: String(color.new(color.green, 90)), object: null }
      ]
    };
    return p;
  };
  const record = (p) => {
    const counts = p.direction > 0 ? bullishCounts : bearishCounts;
    counts[p.status] += 1;
  };
  const traverse = (patterns, bar) => {
    for (let i = patterns.length - 1; i >= 0; i--) {
      const p = patterns[i];
      const d = p.direction;
      const baseTarget = cfg.useClosePricesForTarget ? bar.close : d > 0 ? bar.high : bar.low;
      const baseStop = cfg.useClosePricesForStop ? bar.close : d > 0 ? bar.low : bar.high;
      const baseEntry = cfg.useClosePricesForEntry ? bar.close : d > 0 ? bar.high : bar.low;
      let newStatus = ge(baseTarget * d, p.targetPrice * d) ? 2 : ge(baseEntry * d, p.entryPrice * d) ? 1 : p.status;
      newStatus = Math.max(p.status, newStatus);
      const closed = newStatus > 0 && le(baseStop * d, p.stopPrice * d) || newStatus === 0 && le(bar.close * d, p.stopPrice * d) || p.status === 2;
      p.status = newStatus;
      if (closed) {
        patterns.splice(i, 1);
        deleteDrawing(p);
        record(p);
      }
    }
  };
  const scanAbc = (z, close) => {
    let isAbc = false;
    if (z.pivots.length >= 4) {
      const c = z.pivots[0];
      const b = z.pivots[1];
      const a = z.pivots[2];
      const aDir = Math.abs(a.dir);
      const bDir = Math.abs(b.dir);
      const conditionInLine = condition === 0 || condition === 1 && aDir === 1 && bDir === 2 || condition === 2 && aDir === 2 && bDir === 1 || condition === 3 && aDir === 1 && bDir === 1 || condition === 4 && aDir === 2 && bDir === 2;
      const ratio = math.round(c.ratio, 3);
      const ratioInLine = ge(ratio, 0.618) && le(ratio, 0.786);
      if (ratioInLine && conditionInLine) {
        isAbc = true;
        for (const p of abcdPatterns) {
          const existingPattern = eq(p.a.point.price, a.point.price) && eq(p.b.point.price, b.point.price);
          if (existingPattern) {
            if (p.c.point.index > c.point.index && p.status === 0) {
              p.c = c;
              alertCalls.push({ time: barTime, message: "ABC Pattern Coordinates Updated", freq: "once_per_bar" });
              calculateTargets(p);
              if (withinEntry(p, close))
                draw(createDrawing(deleteDrawing(p)));
            }
            isAbc = false;
            break;
          }
        }
      }
    }
    return isAbc;
  };
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS, box: MAX_BOXES });
  for (let bi = 0; bi < n; bi++) {
    setDrawingBar(bi, bi === n - 1);
    const bar = bars[bi];
    barTime = bar.time;
    {
      const z = zigzag;
      const pHB = pHighBar[bi];
      const pLB = pLowBar[bi];
      const pHigh = pHighArr[bi];
      const pLow = pLowArr[bi];
      let pDir = 1;
      let lastPivot = null;
      z.newPivot = false;
      let distanceFromLastPivot = 0;
      let forceDoublePivot = false;
      if (z.pivots.length > 0) {
        lastPivot = z.pivots[0];
        pDir = Math.sign(lastPivot.dir);
        distanceFromLastPivot = bi - lastPivot.point.index;
      }
      if (z.pivots.length > 1) {
        const llastPivot = z.pivots[1];
        forceDoublePivot = pDir === 1 && pLB === 0 ? lt(pLow, llastPivot.point.price) : pDir === -1 && pHB === 0 ? gt(pHigh, llastPivot.point.price) : false;
      }
      const overflow = distanceFromLastPivot >= z.length;
      if ((pDir === 1 && pHB === 0 || pDir === -1 && pLB === 0) && z.pivots.length >= 1 && lastPivot) {
        const value = pDir === 1 ? pHigh : pLow;
        const removeOld = ge(value * lastPivot.dir, lastPivot.point.price * lastPivot.dir);
        if (removeOld) {
          z.newPivot = true;
          z.pivots.shift();
          addNewPivot(z, newPivot({ index: bi, price: value }, pDir));
        }
      }
      if (pDir === 1 && pLB === 0 || pDir === -1 && pHB === 0 && (!z.newPivot || forceDoublePivot)) {
        const value = pDir === 1 ? pLow : pHigh;
        addNewPivot(z, newPivot({ index: bi, price: value }, -pDir));
        z.newPivot = true;
      }
      if (overflow && !z.newPivot) {
        const ipivot = pDir === 1 ? pLow : pHigh;
        const ipivotbar = pDir === 1 ? bi + pLB : bi + pHB;
        addNewPivot(z, newPivot({ index: ipivotbar, price: ipivot }, -pDir));
        z.newPivot = true;
      }
    }
    traverse(abcdPatterns, bar);
    traverse(oldPatterns, bar);
    if (zigzag.newPivot) {
      let ml = zigzag;
      while (ml.pivots.length >= 3) {
        if (ml.level >= cfg.minimumZigZagLevel) {
          if (scanAbc(ml, bar.close)) {
            const patternColor = themeColors.shift();
            alertCalls.push({ time: barTime, message: "New ABC Pattern Detected", freq: "once_per_bar" });
            const c = ml.pivots[0];
            const b = ml.pivots[1];
            const a = ml.pivots[2];
            const pattern = calculateTargets({
              direction: gt(b.point.price, c.point.price) ? 1 : -1,
              a,
              b,
              c,
              patternColor,
              entryPrice: NaN,
              stopPrice: NaN,
              targetPrice: NaN,
              status: 0,
              drawing: null
            });
            if (withinEntry(pattern, bar.close)) {
              draw(createDrawing(pattern));
              abcdPatterns.push(pattern);
              while (abcdPatterns.length > 10) {
                const last = abcdPatterns.shift();
                oldPatterns.push(last);
                deleteDrawing(last);
              }
            }
            themeColors.push(patternColor);
          }
        }
        ml = nextLevel(ml);
      }
    }
    while (abcdPatterns.length < 10 && oldPatterns.length > 0) {
      const restoreOld = oldPatterns.pop();
      abcdPatterns.unshift(restoreOld);
      draw(restoreOld);
    }
  }
  setDrawingBar(null);
  const tables = [];
  if (n > 0) {
    const maroon = color.maroon;
    const white = "#FFFFFF";
    const cells = [];
    const cell = (column, row, text, bgColor) => {
      cells.push({ column, row, text, textColor: white, bgColor, textSize: "auto" });
    };
    cell(0, 0, "Direction\\Status", maroon);
    cell(1, 0, "Invalid", maroon);
    cell(2, 0, "Stopped", maroon);
    cell(3, 0, "Complete", maroon);
    cell(4, 0, "Win Ratio", maroon);
    cell(5, 0, "Risk Reward", maroon);
    cell(0, 1, "Bullish", String(color.new(color.green, 50)));
    cell(0, 2, "Bearish", String(color.new(color.red, 50)));
    const riskReward = (cfg.targetRatio - cfg.entryRatio) / (cfg.entryRatio - cfg.stopRatio);
    const rows = [
      [1, bullishCounts, String(color.new(color.green, 70))],
      [2, bearishCounts, String(color.new(color.red, 70))]
    ];
    for (const [row, counts, bg] of rows) {
      const [invalid, stopped, completed] = counts;
      cell(1, row, str.tostring(invalid), bg);
      cell(2, row, str.tostring(stopped), bg);
      cell(3, row, str.tostring(completed), bg);
      cell(4, row, str.tostring(completed * 100 / (completed + stopped), "percent"), bg);
      cell(5, row, str.tostring(riskReward, "#.##"), bg);
    }
    tables.push({ position: "top_right", columns: 6, rows: 3, cells, borderColor: backgroundColorOf(chart) });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    tables,
    alertCalls
  };
}
var AbcOnRecursiveZigzag = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  AbcOnRecursiveZigzag,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
