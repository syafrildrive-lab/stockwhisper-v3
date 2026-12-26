// src/community/trend-range-detector.ts
import {
  ta,
  color,
  box,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 50,
  mult: 2,
  highlightBreak: true
};
var T1 = "The minimum number of bars required to qualify a range box. A higher value ensures the range is well-established, but may reduce responsiveness.";
var T2 = "Multiplier that adjusts the vertical size of the range box based on ATR. Larger values create wider boxes and accommodate higher volatility.";
var T3 = "Enable this to highlight boxes that are actively being broken. Green means a breakout above the box; red indicates a breakdown below.";
var inputConfig = [
  { id: "length", type: "int", title: "Minimum Range Length", defval: 50, min: 1, step: 1, tooltip: T1 },
  { id: "mult", type: "float", title: "Range Width Multiplier", defval: 2, min: 0.1, step: 0.1, tooltip: T2 },
  { id: "highlightBreak", type: "bool", title: "Highlight Box Breaks", defval: true, tooltip: T3 }
];
var plotConfig = [];
var metadata = {
  title: "Trend Range Detector (Zeiierman)",
  shortTitle: "Trend Range Detector (Zeiierman)",
  overlay: true
};
var BOX_TEXT = "#FFFFFF";
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const close = bars.map((b) => b.close);
  const atrArr = ta.atr(bars, 2e3).toArray().map((v) => (v ?? NaN) * cfg.mult);
  const blue = color.rgb(33, 87, 243, 90);
  const green = color.rgb(8, 153, 119, 90);
  const red = color.rgb(242, 54, 69, 90);
  resetDrawings({ box: MAX_OBJECTS, line: MAX_OBJECTS });
  const boxMidLine = varDrawing();
  const boxTopLine = varDrawing();
  const boxBotLine = varDrawing();
  const rectBox = varDrawing();
  let boxColor = blue;
  let prevInRange = false;
  for (let b = 0; b < n; b++) {
    setDrawingBar(b, b === n - 1);
    const atr = atrArr[b];
    let sumWeightedClose = 0;
    let sumWeights = 0;
    for (let i = 0; i < length; i++) {
      const c0 = b - i >= 0 ? close[b - i] : NaN;
      const c1 = b - i - 1 >= 0 ? close[b - i - 1] : NaN;
      const w = Math.abs(c0 - c1) / c1;
      sumWeightedClose += c0 * w;
      sumWeights += w;
    }
    const ma = !isNaN(sumWeights) && Math.abs(sumWeights) > EPS ? sumWeightedClose / sumWeights : NaN;
    let maxDist = NaN;
    for (let i = 0; i < length; i++) {
      const d = Math.abs((b - i >= 0 ? close[b - i] : NaN) - ma);
      if (!isNaN(d) && (isNaN(maxDist) || d > maxDist))
        maxDist = d;
    }
    const inRange = le(maxDist, atr);
    const newBox = inRange && !prevInRange;
    const extendBox = inRange && !newBox;
    prevInRange = inRange;
    if (newBox) {
      const rect = rectBox.value;
      if (!rect || lt(box.get_right(rect), b - length)) {
        rectBox.value = box.new(
          b - length,
          ma + atr,
          b,
          ma - atr,
          color.new(boxColor, 0),
          void 0,
          void 0,
          void 0,
          void 0,
          color.new(boxColor, 85),
          void 0,
          void 0,
          BOX_TEXT
        );
        const mid = (ma + atr + (ma - atr)) / 2;
        boxMidLine.value = line.new(b - length, mid, b, mid, "bar_index", void 0, color.new(boxColor, 50), "dotted");
        boxTopLine.value = line.new(b - length, ma + atr, b, ma + atr, "bar_index", void 0, color.new(boxColor, 50));
        boxBotLine.value = line.new(b - length, ma - atr, b, ma - atr, "bar_index", void 0, color.new(boxColor, 50));
      }
    }
    if (extendBox) {
      for (const l of [boxMidLine.value, boxTopLine.value, boxBotLine.value])
        if (l)
          line.set_x2(l, b);
    }
    if (cfg.highlightBreak) {
      const rect = rectBox.value;
      const breakUp = rect ? gt(close[b], box.get_top(rect)) : false;
      const breakDn = rect ? lt(close[b], box.get_bottom(rect)) : false;
      boxColor = breakUp ? green : breakDn ? red : blue;
      if (rect) {
        box.set_bgcolor(rect, boxColor);
        box.set_border_color(rect, color.new(boxColor, 0));
        for (const l of [boxMidLine.value, boxTopLine.value, boxBotLine.value])
          if (l)
            line.set_color(l, color.new(boxColor, 0));
      }
    }
  }
  setDrawingBar(null);
  const drawings = drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s");
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: drawings.boxes ?? [],
    lines: drawings.lines ?? []
  };
}
var TrendRangeDetector = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendRangeDetector,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
