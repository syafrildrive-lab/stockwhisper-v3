import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  foregroundColorOf,
  visibleRangeOf
} from "./chunk-H55OUSQC.js";

// src/community/gann-box.ts
import {
  ta,
  math,
  str,
  color,
  Series,
  line,
  box,
  label,
  polyline,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  reverse: false,
  future: true,
  showBox: true,
  showLabel: true,
  box1: true,
  box2: true,
  box3: true,
  box4: true,
  box5: true,
  box6: true,
  perc1: 25,
  perc2: 38.2,
  perc3: 50,
  perc4: 61.8,
  perc5: 75,
  boxCol1: "#F44336",
  boxCol2: "#81C784",
  boxCol3: "#0097A7",
  boxCol4: "#9598A1",
  boxCol5: "#A5D6A7",
  boxCol6: "#F44336",
  showFan: false,
  fan1: true,
  fan2: true,
  fan3: true,
  fan4: true,
  fan5: true,
  fan6: true,
  fanCol1: "#FF9800",
  fanCol2: "#089981",
  fanCol3: "#4CAF50",
  fanCol4: "#089981",
  fanCol5: "#00BCD4",
  fanCol6: "#2962FF",
  showCurve: false,
  curve1: true,
  curve2: true,
  curve3: true,
  curve4: true,
  curve5: true,
  curve6: true,
  curveCol1: "#FF9800",
  curveCol2: "#81C784",
  curveCol3: "#4CAF50",
  curveCol4: "#089981",
  curveCol5: "#00BCD4",
  curveCol6: "#2962FF",
  showAngles: false,
  angleCol: "#787B86"
};
var T1 = "Reverses the orientation of labels and calculations in the Gann Box, offering alternative analytical perspectives.";
var T2 = "Extend the drawing of Gann lines or boxes into the future beyond the current last bar to anticipate potential support or resistance levels. This setting is crucial for traders looking to forecast future price movements and prepare for potential market reactions at these extended levels.";
var T3 = "Enables or disables the display of the Gann Box. When enabled, the Gann Box will be visible on the chart, illustrating key levels based on selected high and low points. The Gann Box is a fundamental tool in Gann analysis, providing insights into potential support and resistance levels, and enabling traders to identify strategic entry and exit points.";
var T4 = "Enables or disables the display of Fibonacci labels within the Gann Box and Gann Fan. Useful for identifying specific Fibonacci retracement levels for support or resistance, these labels help traders to quickly recognize significant percentage levels that are often considered in trading strategies for their potential to indicate reversal points.";
var T5 = "Enables or disables the display of Gann Curves. When enabled, it draws curves based on Gann percentages to predict potential market movements. These curves offer a dynamic view of potential support and resistance levels as they adjust to changing market conditions, aiding in the analysis of momentum and trend strength.";
var T6 = "Enables or disables the display of Gann Angles. These are diagonal lines that extend from significant price points to provide insights into future support and resistance levels. Gann Angles are a cornerstone of Gann theory, offering a unique perspective on price and time dynamics that can signal significant market movements.";
var GB = "Gann Box";
var GF = "Gann Fan";
var GC = "Gann Curves";
var FAN_TITLES = ["25%", "38.2%", "50%", "61.8%", "75%", "100%"];
var D = defaultInputs;
var inputConfig = [
  { id: "reverse", type: "bool", title: "Reverse", defval: false, group: "General Settings", tooltip: T1 },
  { id: "future", type: "bool", title: "Extend", defval: true, group: "General Settings", tooltip: T2 },
  { id: "showBox", type: "bool", title: "Show Box", defval: true, group: GB, tooltip: T3 },
  { id: "showLabel", type: "bool", title: "Show Fibonacci Labels", defval: true, group: GB, tooltip: T4 },
  ...[1, 2, 3, 4, 5, 6].map((k) => ({ id: `box${k}`, type: "bool", title: "", defval: true, inline: String(k), group: GB })),
  ...[1, 2, 3, 4, 5].map((k) => ({
    id: `perc${k}`,
    type: "float",
    title: "",
    defval: D[`perc${k}`],
    step: 0.1,
    inline: String(k),
    group: GB
  })),
  ...[1, 2, 3, 4, 5, 6].map((k) => ({
    id: `boxCol${k}`,
    type: "color",
    title: "",
    defval: D[`boxCol${k}`],
    inline: String(k),
    group: GB
  })),
  { id: "showFan", type: "bool", title: "Show Fan", defval: false, group: GF, tooltip: T4 },
  ...[1, 2, 3, 4, 5, 6].map((k) => ({
    id: `fan${k}`,
    type: "bool",
    title: FAN_TITLES[k - 1],
    defval: true,
    inline: `f${k}`,
    group: GF
  })),
  ...[1, 2, 3, 4, 5, 6].map((k) => ({
    id: `fanCol${k}`,
    type: "color",
    title: "",
    defval: D[`fanCol${k}`],
    inline: `f${k}`,
    group: GF
  })),
  { id: "showCurve", type: "bool", title: "Show Curves", defval: false, group: GC, tooltip: T5 },
  ...[1, 2, 3, 4, 5, 6].map((k) => ({
    id: `curve${k}`,
    type: "bool",
    title: FAN_TITLES[k - 1],
    defval: true,
    inline: `c${k}`,
    group: GC
  })),
  ...[1, 2, 3, 4, 5, 6].map((k) => ({
    id: `curveCol${k}`,
    type: "color",
    title: "",
    defval: D[`curveCol${k}`],
    inline: `c${k}`,
    group: GC
  })),
  { id: "showAngles", type: "bool", title: "Show Angles", defval: false, group: "Gann Angles", inline: "a1", tooltip: T6 },
  { id: "angleCol", type: "color", title: "", defval: "#787B86", group: "Gann Angles", inline: "a1" }
];
var plotConfig = [];
var drawingKinds = ["box", "label", "line", "polyline"];
var alertConditions = [
  { id: "alert0", title: "Gann Box Breakout", message: "Price breaks out from Gann Box" },
  { id: "alert1", title: "Gann Box Breakout Level 1", message: "Price breaks Level 1" },
  { id: "alert2", title: "Gann Box Breakout Level 2", message: "Price breaks Level 2" },
  { id: "alert3", title: "Gann Box Breakout Level 3", message: "Price breaks Level 3" },
  { id: "alert4", title: "Gann Box Breakout Level 4", message: "Price breaks Level 4" },
  { id: "alert5", title: "Gann Box Breakout Level 5", message: "Price breaks Level 5" }
];
var metadata = {
  title: "Gann Box (Zeiierman)",
  shortTitle: "Gann Box (Zeiierman)",
  overlay: true
};
var usesVisibleRange = true;
var LIMITS = { box: 50, label: 50, line: 144, polyline: 50 };
var LAST_DRAWING_BARS = 7;
var MAX_BARS_BACK = 1e4;
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const range = visibleRangeOf(bars, chart);
  const fg = foregroundColorOf(chart);
  const noColour = String(color.new("#FFFFFF", 100));
  const boxbool = [cfg.box1, cfg.box2, cfg.box3, cfg.box4, cfg.box5, cfg.box6];
  const perc = [cfg.perc1, cfg.perc2, cfg.perc3, cfg.perc4, cfg.perc5].map((p) => p / 100);
  const c = [cfg.boxCol1, cfg.boxCol2, cfg.boxCol3, cfg.boxCol4, cfg.boxCol5, cfg.boxCol6];
  const fperc = [cfg.fan1, cfg.fan2, cfg.fan3, cfg.fan4, cfg.fan5, cfg.fan6];
  const fcol = [cfg.fanCol1, cfg.fanCol2, cfg.fanCol3, cfg.fanCol4, cfg.fanCol5, cfg.fanCol6];
  const cperc = [cfg.curve1, cfg.curve2, cfg.curve3, cfg.curve4, cfg.curve5, cfg.curve6];
  const ccol = [cfg.curveCol1, cfg.curveCol2, cfg.curveCol3, cfg.curveCol4, cfg.curveCol5, cfg.curveCol6];
  const acol = cfg.angleCol;
  const boxBg = c.map((col) => String(color.new(col, 50)));
  const boxBorder = c.map((col) => String(color.new(col, 80)));
  const labelText = ["0", ...perc.map((p) => str.tostring(p)), "1"];
  if (cfg.reverse)
    labelText.reverse();
  const curveSin = [];
  const curveCos = [];
  for (let j = 0; j <= 90; j++) {
    curveSin.push(math.sin(math.toradians(j)));
    curveCos.push(math.cos(math.toradians(j)));
  }
  resetDrawings(LIMITS);
  let hi = NaN;
  let lo = NaN;
  let hLoc = NaN;
  let lLoc = NaN;
  let boxes = [];
  const labels = [];
  const lin = new Array(12).fill(void 0);
  const arr = new Array(7).fill(void 0);
  const ang = [0, 1, 2, 3].map(() => new Array(13).fill(void 0));
  const del = (l) => {
    if (l)
      line.delete(l);
  };
  const levels = [0, 1, 2, 3, 4, 5].map(() => new Array(n).fill(NaN));
  const isVisible = (i) => {
    const t = bars[i].time * toMs;
    return t >= range.leftTime && t <= range.rightTime;
  };
  let drawFrom = cfg.showAngles ? 0 : n;
  for (let i = n - 1, count = 0; !cfg.showAngles && i >= 0 && count < LAST_DRAWING_BARS; i--) {
    if (isVisible(i)) {
      drawFrom = i;
      count++;
    }
  }
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const visible = isVisible(i);
    if (visible && ge(b.high, isNaN(hi) ? b.high : hi)) {
      hi = b.high;
      hLoc = i;
    }
    if (visible && le(b.low, isNaN(lo) ? b.low : lo)) {
      lo = b.low;
      lLoc = i;
    }
    const lowFirst = lLoc < hLoc;
    const x0 = lowFirst ? lLoc : hLoc;
    const x6 = lowFirst ? cfg.future ? Math.min(i + 500, hLoc + (hLoc - lLoc)) : hLoc : cfg.future ? Math.min(i + 500, lLoc + (lLoc - hLoc)) : lLoc;
    const y0 = lowFirst ? lo : hi;
    const y6 = lowFirst ? hi : lo;
    const x = [x0];
    const y = [y0];
    for (let k = 0; k <= 4; k++) {
      x.push(math.round(x0 + (x6 - x0) * perc[k]));
      y.push(y0 + (y6 - y0) * perc[k]);
    }
    x.push(x6);
    y.push(y6);
    for (let k = 0; k <= 5; k++)
      levels[k][i] = x[k];
    const draw = visible && (i >= drawFrom || i - Math.min(...x) > MAX_BARS_BACK);
    if (cfg.showBox && draw) {
      for (const bx of boxes)
        box.delete(bx);
      boxes = [];
      for (let k = 0; k <= 5; k++) {
        const left = x[k];
        const right = x[k + 1];
        for (let z = 0; z <= 5; z++) {
          if (boxbool[z]) {
            const bx = box.new(
              left,
              y[z + 1],
              right,
              y[z],
              boxBg[z],
              void 0,
              void 0,
              void 0,
              void 0,
              boxBorder[z]
            );
            boxes.unshift(bx);
          }
        }
      }
    }
    if (cfg.showLabel && draw) {
      const s = labelText;
      for (let k = 0; k <= 6; k++) {
        const xx = x[k];
        for (let z = 0; z <= 6; z++) {
          const yy = y[z];
          if (k === 0 || k === 6) {
            labels.unshift(label.new(
              xx,
              yy,
              s[z],
              "bar_index",
              "price",
              noColour,
              k === 0 ? "label_right" : "label_left",
              fg
            ));
          }
          if (z === 0 || z === 6) {
            const style = lowFirst ? z === 0 ? "label_up" : "label_down" : z === 0 ? "label_down" : "label_up";
            labels.unshift(label.new(xx, yy, s[k], "bar_index", "price", noColour, style, fg));
          }
          if (labels.length > 28) {
            const prev1 = labels.pop();
            const prev2 = labels.pop();
            label.delete(prev1);
            label.delete(prev2);
          }
        }
      }
    }
    if (cfg.showFan && draw) {
      for (let k = 0; k <= 5; k++) {
        if (fperc[k]) {
          const l1 = line.new(x0, y0, x[k + 1], y6, "bar_index", void 0, fcol[k]);
          const l2 = line.new(x0, y0, x6, y[k + 1], "bar_index", void 0, fcol[k]);
          del(lin.pop());
          del(lin.pop());
          lin.unshift(l1);
          lin.unshift(l2);
        }
      }
    }
    if (cfg.showCurve && draw) {
      for (let k = 1; k <= arr.length - 1; k++) {
        if (cperc[k - 1]) {
          const points = [];
          for (let j = 0; j <= 90; j++) {
            const xx = x0 - (x0 - x[k]) * curveSin[j];
            const yy = y0 + curveCos[j] * (y[k] - y0);
            points.push(chartPoint.from_index(math.round(xx), yy));
          }
          const poly = polyline.new(points, false, false, "bar_index", ccol[k - 1]);
          arr.unshift(poly);
          const old = arr.pop();
          if (old)
            polyline.delete(old);
        }
      }
    }
    if (cfg.showAngles && draw) {
      for (let k = 0; k <= 6; k++) {
        const xx = x[k];
        const yy = y[k];
        if (k > 0) {
          del(ang[0][k]);
          del(ang[1][k]);
          del(ang[0][12 - k]);
          del(ang[1][12 - k]);
          const a1 = line.new(x0, y0, xx, y6, "bar_index", void 0, acol);
          const a2 = line.new(x0, y0, x6, yy, "bar_index", void 0, acol);
          const a3 = line.new(x0, y6, xx, y0, "bar_index", void 0, acol);
          const a4 = line.new(x0, y6, x6, yy, "bar_index", void 0, acol);
          ang[0][k] = a1;
          ang[0][12 - k] = a2;
          ang[1][k] = a3;
          ang[1][12 - k] = a4;
        }
        if (k < 6) {
          del(ang[2][k]);
          del(ang[3][k]);
          del(ang[2][12 - k]);
          del(ang[3][12 - k]);
          const a1 = line.new(x6, y6, xx, y0, "bar_index", void 0, acol);
          const a2 = line.new(x6, y6, x0, yy, "bar_index", void 0, acol);
          const a3 = line.new(x6, y0, xx, y6, "bar_index", void 0, acol);
          const a4 = line.new(x6, y0, x0, yy, "bar_index", void 0, acol);
          ang[2][k] = a1;
          ang[2][12 - k] = a2;
          ang[3][k] = a3;
          ang[3][12 - k] = a4;
        }
      }
    }
  }
  setDrawingBar(null);
  const low = new Series(bars, (b) => b.low);
  const high = new Series(bars, (b) => b.high);
  const flags = levels.map((lv) => {
    const s = Series.fromArray(bars, lv);
    const under = ta.crossunder(low, s).toArray();
    const over = ta.crossover(high, s).toArray();
    return bars.map((_, i) => !!under[i] || !!over[i]);
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var GannBox = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  alertConditions,
  usesVisibleRange
};
export {
  GannBox,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
