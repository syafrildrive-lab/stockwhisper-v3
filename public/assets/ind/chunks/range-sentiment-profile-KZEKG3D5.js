import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/range-sentiment-profile.ts
import {
  ta,
  str,
  color,
  math as pineMath,
  timeframe,
  Series,
  box,
  line,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  length: 80,
  rows: 20,
  useIb: false,
  tf: "1",
  width: 20,
  showRange: true,
  rangeCss: "#787B86",
  bullBin: "#2157f3",
  bullMax: true,
  bearBin: "#ff5d00",
  bearMax: true,
  showFill: true,
  bullFill: "rgba(33, 87, 243, 0.1)",
  bearFill: "rgba(255, 93, 0, 0.1)",
  offset: 8
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 80, min: 2 },
  { id: "rows", type: "int", title: "rows", defval: 20, min: 2 },
  { id: "useIb", type: "bool", title: "Use Intrabar", defval: false, inline: "intrabar" },
  { id: "tf", type: "timeframe", title: "", defval: "1", inline: "intrabar" },
  {
    id: "width",
    type: "float",
    title: "Width %",
    defval: 20,
    min: 0,
    max: 100,
    group: "Style",
    tooltip: "Bin width percentage. Determine the length of the returned profile bin as a percentage of the Length setting"
  },
  { id: "showRange", type: "bool", title: "Show Range Levels", defval: true, inline: "range", group: "Style" },
  { id: "rangeCss", type: "color", title: "", defval: "#787B86", inline: "range", group: "Style" },
  { id: "bullBin", type: "color", title: "Bullish Bin", defval: "#2157f3", inline: "bull", group: "Style" },
  { id: "bullMax", type: "bool", title: "Maximum", defval: true, inline: "bull", group: "Style" },
  { id: "bearBin", type: "color", title: "Bearish Bin", defval: "#ff5d00", inline: "bear", group: "Style" },
  { id: "bearMax", type: "bool", title: "Minimum", defval: true, inline: "bear", group: "Style" },
  { id: "showFill", type: "bool", title: "Show Fill", defval: true, inline: "fill", group: "Style" },
  { id: "bullFill", type: "color", title: "", defval: "rgba(33, 87, 243, 0.1)", inline: "fill", group: "Style" },
  { id: "bearFill", type: "color", title: "", defval: "rgba(255, 93, 0, 0.1)", inline: "fill", group: "Style" },
  {
    id: "offset",
    type: "int",
    title: "offset",
    defval: 8,
    group: "Style",
    tooltip: "Determine the amount of bars each graphical elements are shifted by"
  }
];
var plotConfig = [];
var drawingKinds = ["box", "line", "linefill"];
var metadata = {
  title: "Range Sentiment Profile [LuxAlgo]",
  shortTitle: "Range Sentiment Profile [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && b - a <= EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a - b <= EPS;
var eq = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) <= EPS;
var MAX_BOXES = 500;
function needsLowerBars(tf, chartTf) {
  return tf.trim() !== "" && chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  if (!cfg.useIb)
    return [];
  const chartTf = chartTimeframe([], chart);
  if (!needsLowerBars(cfg.tf, chartTf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: cfg.tf }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = cfg.length;
  const rows = cfg.rows;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const upperArr = A(ta.highest(new Series(bars, (b) => b.high), length));
  const lowerArr = A(ta.lowest(new Series(bars, (b) => b.low), length));
  const sumadArr = A(pineMath.sum(new Series(bars, (b) => Math.abs(b.close - b.open)), length));
  let intrabars = null;
  if (cfg.useIb && n > 0) {
    const chartTf = chartTimeframe(bars, chart);
    if (cfg.tf.trim() !== "" && chartTf !== "" && timeframe.in_seconds(cfg.tf) > timeframe.in_seconds(chartTf)) {
      throw new Error("The timeframe passed to request.security_lower_tf() is higher than the chart timeframe");
    }
    if (needsLowerBars(cfg.tf, chartTf)) {
      const [ltfBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: cfg.tf }], chart);
      const merge = otherSymbolChart(bars, chart);
      const ranges = securityLowerTf(bars, ltfBars, cfg.tf, merge, { other: { timezone: chart?.timezone, session: chart?.session } });
      intrabars = (i) => ltfBars.slice(ranges[i][0], ranges[i][1]);
    } else {
      intrabars = (i) => [bars[i]];
    }
  }
  resetDrawings({ box: MAX_BOXES });
  const boxes = [];
  const ltop = varDrawing();
  const l75 = varDrawing();
  const l50 = varDrawing();
  const l25 = varDrawing();
  const lbtm = varDrawing();
  const fill = varDrawing();
  const bullMaxLine = varDrawing();
  const bearMinLine = varDrawing();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (i === 0) {
      for (let k = 0; k < rows; k++) {
        boxes.push(box.new(
          NaN,
          NaN,
          NaN,
          NaN,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          void 0,
          void 0,
          void 0,
          "#FFFFFF",
          void 0,
          "center"
        ));
      }
      ltop.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.rangeCss);
      l75.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.rangeCss, "dashed");
      l50.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.rangeCss);
      l25.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.rangeCss, "dashed");
      lbtm.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.rangeCss);
      fill.value = linefill.new(ltop.value, lbtm.value, "transparent");
      bullMaxLine.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.bullBin);
      bearMinLine.value = line.new(NaN, NaN, NaN, NaN, "bar_index", "none", cfg.bearBin);
    }
    if (i !== n - 1)
      continue;
    const upper = upperArr[i];
    const lower = lowerArr[i];
    const sumad = sumadArr[i];
    const avg = (upper + lower) / 2;
    const avg75 = (upper + avg) / 2;
    const avg25 = (lower + avg) / 2;
    const top = ltop.value;
    const btm = lbtm.value;
    line.set_xy1(top, i - length, upper);
    line.set_xy2(top, i + cfg.offset, upper);
    line.set_xy1(btm, i - length, lower);
    line.set_xy2(btm, i + cfg.offset, lower);
    if (cfg.showRange) {
      line.set_xy1(l75.value, i - length, avg75);
      line.set_xy2(l75.value, i + cfg.offset, avg75);
      line.set_xy1(l50.value, i - length, avg);
      line.set_xy2(l50.value, i + cfg.offset, avg);
      line.set_xy1(l25.value, i - length, avg25);
      line.set_xy2(l25.value, i + cfg.offset, avg25);
    } else {
      line.set_color(top, "transparent");
      line.set_color(btm, "transparent");
    }
    const step = (upper - lower) / rows;
    let up = upper;
    let dn = upper;
    const sums = [];
    for (let r = 0; r < rows; r++) {
      dn -= step;
      let sum = 0;
      for (let j = 0; j < length; j++) {
        const k = i - j;
        if (intrabars) {
          const ib = k >= 0 ? intrabars(k) : [];
          if (ib.length === 0)
            throw new Error("Index 0 is out of bounds, array size is 0");
          for (const b of ib) {
            sum += le(Math.max(b.close, b.open), up) && ge(Math.min(b.close, b.open), dn) ? b.close - b.open : 0;
          }
        } else {
          const b = k >= 0 ? bars[k] : null;
          sum += b && gt(b.high, dn) && lt(b.low, up) ? b.close - b.open : 0;
        }
      }
      sums.push(sum);
      up = dn;
    }
    const max = Math.max(...sums.map(Math.abs));
    const sumsMax = Math.max(...sums);
    const sumsMin = Math.min(...sums);
    up = upper;
    dn = upper;
    sums.forEach((element, index) => {
      dn -= step;
      const w = element / max * length * (cfg.width / 100);
      const x2 = i + (Number.isFinite(w) ? Math.trunc(w) : NaN);
      const css = gt(element, 0) ? String(color.new(cfg.bullBin, 50)) : String(color.new(cfg.bearBin, 50));
      const bx = boxes[index];
      box.set_lefttop(bx, i + cfg.offset, 0.9 * up + 0.1 * dn);
      box.set_rightbottom(bx, x2 + cfg.offset, 0.9 * dn + 0.1 * up);
      box.set_bgcolor(bx, css);
      box.set_text(bx, str.tostring(element / sumad * 100, "percent"));
      if (eq(element, sumsMax) && cfg.bullMax) {
        const v = (up + dn) / 2;
        line.set_xy1(bullMaxLine.value, i + cfg.offset, v);
        line.set_xy2(bullMaxLine.value, i - length, v);
      }
      if (eq(element, sumsMin) && cfg.bearMax) {
        const v = (up + dn) / 2;
        line.set_xy1(bearMinLine.value, x2 + cfg.offset, v);
        line.set_xy2(bearMinLine.value, i - length, v);
      }
      up = dn;
    });
    if (cfg.showFill) {
      const total = sums.reduce((a, b) => a + b, 0);
      linefill.set_color(fill.value, gt(total, 0) ? String(color.new(cfg.bullBin, 90)) : String(color.new(cfg.bearBin, 90)));
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const drawn = (l) => ![l.x1, l.y1, l.x2, l.y2].some(Number.isNaN);
  const lineData = (l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color ?? "transparent"),
    ...l.style === "dashed" ? { style: "dashed" } : {}
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // objects with an na coordinate are not drawn
    boxes: box.all().filter((b) => ![b.left, b.top, b.right, b.bottom].some(Number.isNaN)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: "transparent",
      text: b.text ?? "",
      textColor: "#FFFFFF"
    })),
    lines: line.all().filter(drawn).map(lineData),
    linefills: linefill.all().filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: String(f.color ?? "transparent") }))
  };
}
var RangeSentimentProfile = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  requiredSymbols
};
export {
  RangeSentimentProfile,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
