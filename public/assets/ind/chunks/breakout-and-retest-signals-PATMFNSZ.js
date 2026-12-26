import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  upDownVolumeOfChartBars
} from "./chunk-A7RLO2VJ.js";
import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/breakout-and-retest-signals.ts
import {
  ta,
  str,
  color,
  timeframe,
  Series,
  box,
  label,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bearish Breakout and Retest", message: "Alert Fired!" },
  { id: "alert1", title: "Bullish Breakout and Retest", message: "Alert Fired!" }
];
var defaultInputs = {
  x: 7,
  confirmation: 2,
  memory: 3,
  atrLength: 40,
  atrMultiplier: 2,
  ltf: "5",
  bullColor: "#00ffbb",
  bearColor: "#ff1100"
};
var inputConfig = [
  {
    id: "x",
    type: "int",
    title: "Period",
    defval: 7,
    min: 1,
    group: "Pivot Settings",
    tooltip: "Number of bars to look back for identifying pivot points"
  },
  {
    id: "confirmation",
    type: "int",
    title: "Confirmation Multipler",
    defval: 2,
    min: 1,
    max: 10,
    group: "Pivot Settings",
    tooltip: "Divides the main period by this number, and uses the result as a confirmation length before printing signals, increase to get earlier signals"
  },
  {
    id: "memory",
    type: "int",
    title: "Swing Points Memory",
    defval: 3,
    min: 1,
    group: "Pivot Settings",
    tooltip: "Number of recent swing points to keep in memory for analysis"
  },
  {
    id: "atrLength",
    type: "int",
    title: "ATR Length",
    defval: 40,
    min: 1,
    group: "Pivot Settings",
    tooltip: "Length of the Average True Range calculation used for tolerance"
  },
  {
    id: "atrMultiplier",
    type: "float",
    title: "ATR Multiplier",
    defval: 2,
    min: 0.1,
    group: "Pivot Settings",
    tooltip: "Multiplier applied to ATR to determine tolerance level"
  },
  {
    id: "ltf",
    type: "timeframe",
    title: "Lower Timeframe Value",
    defval: "5",
    tooltip: "Determines the lower timeframe used to calculate buying and selling volume"
  },
  {
    id: "bullColor",
    type: "color",
    title: "Bullish Color",
    defval: "#00ffbb",
    group: "Appearance Settings",
    tooltip: "Color used for bullish trends and indicators. This color appears when price action or indicators suggest upward momentum"
  },
  {
    id: "bearColor",
    type: "color",
    title: "Bearish Color",
    defval: "#ff1100",
    group: "Appearance Settings",
    tooltip: "Color used for bearish trends and indicators. This color appears when price action or indicators suggest downward momentum"
  }
];
var plotConfig = [];
var metadata = {
  title: "Breakout and Retest Signals [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Breakout & Retest",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { memory, atrLength, atrMultiplier, bullColor, bearColor } = cfg;
  const x = Math.trunc(cfg.x);
  const chartFg = foregroundColorOf(chart);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const chartTf = chartTimeframe(bars, chart);
  if (chartTf !== "" && timeframe.in_seconds(cfg.ltf) > timeframe.in_seconds(chartTf)) {
    throw new Error(`Invalid lower timeframe: '${cfg.ltf}'. The timeframe must be lower than or equal to '${chartTf}'`);
  }
  const { up: upv, down: downv, delta: deltav } = upDownVolumeOfChartBars(bars);
  const atrVal = A(ta.atr(bars, atrLength));
  const xr = Math.trunc(x / cfg.confirmation);
  const ph = A(ta.pivothigh(new Series(bars, (b) => b.high), x, xr));
  const pl = A(ta.pivotlow(new Series(bars, (b) => b.low), x, xr));
  const swingHighs = [];
  const swingLows = [];
  resetDrawings({ box: 100, line: 50, label: 50 });
  const hidden = String(color.new(color.gray, 100));
  const fgBox = String(color.new(chartFg, 85));
  const bullBox = String(color.new(bullColor, 50));
  const bearBox = String(color.new(bearColor, 50));
  const bullLabel = String(color.new(bullColor, 70));
  const bearLabel = String(color.new(bearColor, 70));
  const zone = (i, swing, p, bearish) => {
    const top = Math.max(p, swing.price);
    const bottom = Math.min(p, swing.price);
    const mid = (p + swing.price) / 2;
    box.new(swing.idx, top, i - xr, bottom, hidden, void 0, void 0, void 0, void 0, fgBox);
    const ratio = Math.abs(upv[i - xr] / downv[i - xr]);
    const ratio_ = Math.abs(downv[i - xr] / upv[i - xr]);
    const midpoint = Math.trunc((swing.idx + (i - xr)) / 2);
    const distance = Math.abs(midpoint - swing.idx);
    box.new(
      swing.idx,
      top,
      gt(ratio, 1) ? midpoint : Math.trunc(swing.idx + distance * ratio),
      mid,
      hidden,
      void 0,
      void 0,
      void 0,
      void 0,
      bearish ? bearBox : bullBox
    );
    box.new(
      swing.idx,
      mid,
      lt(ratio, 1) ? midpoint : Math.trunc(swing.idx + distance * ratio_),
      bottom,
      hidden,
      void 0,
      void 0,
      void 0,
      void 0,
      bearish ? bullBox : bearBox
    );
    line.new(swing.idx, mid, i - xr, mid, "bar_index", "none", chartFg, "dashed");
    label.new(
      i - xr,
      bearish ? top : bottom,
      (bearish ? "\u25BC" : "\u25B2") + "\nDelta: " + str.tostring(deltav[i - xr], "volume"),
      "bar_index",
      "price",
      bearish ? bearLabel : bullLabel,
      bearish ? "label_down" : "label_up",
      "#FFFFFF",
      "tiny"
    );
  };
  const nearest = (list, p) => {
    let minIndex = 0;
    let minDist = Math.abs(list[0].price - p);
    for (let k = 0; k < list.length; k++) {
      const currentDist = Math.abs(list[k].price - p);
      if (lt(currentDist, minDist)) {
        minDist = currentDist;
        minIndex = k;
      }
    }
    return { minIndex, minDist };
  };
  const bearFlags = new Array(n).fill(false);
  const bullFlags = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const tolerance = atrVal[i] * atrMultiplier;
    if (!Number.isNaN(ph[i])) {
      swingHighs.unshift({ idx: i - xr, price: ph[i] });
      if (swingHighs.length > memory)
        swingHighs.pop();
    }
    if (!Number.isNaN(pl[i])) {
      swingLows.unshift({ idx: i - xr, price: pl[i] });
      if (swingLows.length > memory)
        swingLows.pop();
    }
    if (!Number.isNaN(ph[i]) && swingLows.length > 0) {
      const { minIndex, minDist } = nearest(swingLows, ph[i]);
      if (lt(minDist, tolerance) && lt(bars[i - xr].low, swingLows[minIndex].price)) {
        zone(i, swingLows[minIndex], ph[i], true);
      }
      swingLows.splice(minIndex, 1);
    }
    if (!Number.isNaN(pl[i]) && swingHighs.length > 0) {
      const { minIndex, minDist } = nearest(swingHighs, pl[i]);
      if (lt(minDist, tolerance) && gt(bars[i - xr].high, swingHighs[minIndex].price)) {
        zone(i, swingHighs[minIndex], pl[i], false);
      }
      swingHighs.splice(minIndex, 1);
    }
    bearFlags[i] = !Number.isNaN(ph[i]) && swingLows.length > 0;
    bullFlags[i] = !Number.isNaN(pl[i]) && swingHighs.length > 0;
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a box with an na end (a volume ratio without a value) is not drawn
    boxes: box.all().filter((b) => !Number.isNaN(b.right)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: String(b.border_color)
    })),
    lines: line.all().map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      style: "dashed"
    })),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: String(l.textcolor),
      style: l.style,
      size: "tiny"
    })),
    alerts: alertStates(alertConditions, bars, [bearFlags, bullFlags])
  };
}
var BreakoutAndRetestSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BreakoutAndRetestSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
