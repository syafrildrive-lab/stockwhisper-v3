import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-trend.ts
import { taStep, str, color } from "oakscriptjs";
var defaultInputs = {
  trendOn: true,
  trend: 4,
  col1: "#26905d",
  col2: "#74286d",
  extend: 15,
  fillCol: "#2689901c",
  v236: 0.236,
  v382: 0.382,
  v618: 0.618,
  v786: 0.786
};
var inputConfig = [
  { id: "trendOn", type: "bool", title: "", defval: true, inline: "trend", group: "Trend" },
  { id: "trend", type: "float", title: "Trend", defval: 4, step: 0.01, inline: "trend", group: "Trend" },
  { id: "col1", type: "color", title: "", defval: "#26905d", inline: "trend", group: "Trend" },
  { id: "col2", type: "color", title: "", defval: "#74286d", inline: "trend", group: "Trend" },
  { id: "extend", type: "int", title: "Extend", defval: 15, inline: "1", group: "Fibonacci" },
  { id: "fillCol", type: "color", title: "", defval: "#2689901c", inline: "1", group: "Fibonacci" },
  { id: "v236", type: "float", title: "1", defval: 0.236 },
  { id: "v382", type: "float", title: "2", defval: 0.382 },
  { id: "v618", type: "float", title: "3", defval: 0.618 },
  { id: "v786", type: "float", title: "4", defval: 0.786 }
];
var plotConfig = [
  { id: "plot0", title: "Trend", color: "#2962ff", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Plot", color: "#2962ff", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Fibonacci Trend [ChartPrime]",
  shortTitle: "Fibonacci Trend [ChartPrime]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const extend = Math.trunc(cfg.extend);
  const v236 = cfg.v236 * 100;
  const v382 = cfg.v382 * 100;
  const v618 = cfg.v618 * 100;
  const v786 = cfg.v786 * 100;
  let chartFg = "";
  let chartBg = "";
  let fg50 = "";
  const flat = (x1, y, x2, width, lineColor = chartFg, style = "solid") => ({ x1, y1: y, x2, y2: y, color: lineColor, width, style });
  const copy = (o) => o ? { ...o } : null;
  return {
    init(_bars, chart) {
      chartFg = foregroundColorOf(chart);
      chartBg = backgroundColorOf(chart);
      fg50 = String(color.new(chartFg, 50));
      const s = {
        st: taStep.supertrend(cfg.trend, 25),
        atr: taStep.atr(200),
        direction: [],
        plot0: [],
        plot1: [],
        topValue: [],
        bottomValue: [],
        bottomColor: [],
        steps: [],
        vars: {
          fibLow: null,
          fib0: null,
          fibDi: null,
          levels: [],
          labH: null,
          labL: null,
          levelLabels: [],
          fills: [],
          h: NaN,
          l: NaN,
          hi: NaN,
          li: NaN,
          val0: NaN,
          val1: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.st, s.atr];
      s.series = [s.direction, s.plot0, s.plot1, s.topValue, s.bottomValue, s.bottomColor];
      return s;
    },
    copyVars: (v) => ({ ...v, fibLow: copy(v.fibLow), fib0: copy(v.fib0) }),
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const [stValue, dir] = s.st.step(bar.high, bar.low, bar.close);
      const a = s.atr.step(bar.high, bar.low, bar.close) ?? NaN;
      const trend = dir ?? NaN;
      s.direction[i] = trend;
      const prev = i > 0 ? s.direction[i - 1] : NaN;
      const known = !isNaN(trend) && !isNaN(prev);
      const changed = known && trend !== prev;
      const same = known && trend === prev;
      if (changed) {
        v.fibLow = v.fib0 = v.fibDi = v.labH = v.labL = null;
        v.levels = [];
        v.levelLabels = [];
        v.fills = [];
        if (trend === -1) {
          v.fibLow = flat(i, bar.low, i, 2);
          v.fib0 = flat(i, bar.high + a * 3, i, 2);
        } else if (trend === 1) {
          v.fibLow = flat(i, bar.high, i, 2);
          v.fib0 = flat(i, bar.low - a * 3, i, 2);
          v.fibDi = { x1: v.li, y1: v.l, x2: v.hi, y2: v.h, color: chartFg, width: 1, style: "dashed" };
        }
      }
      if (same) {
        const fibLow = v.fibLow;
        const fib0 = v.fib0;
        if (fibLow && lt(bar.low, fibLow.y1))
          fibLow.y1 = fibLow.y2 = bar.low;
        if (fib0 && gt(bar.high, fib0.y1))
          fib0.y1 = fib0.y2 = bar.high;
        if (fib0 && eq(bar.high, fib0.y1)) {
          v.h = bar.high;
          v.hi = i;
          v.labH = { x: v.hi, y: v.h, text: str.tostring(v.h, "#,###.####"), color: "#15373b", textColor: null, style: "label_down" };
        }
        if (fibLow && eq(bar.low, fibLow.y1)) {
          v.l = bar.low;
          v.li = i;
          v.labL = { x: v.li, y: v.l, text: str.tostring(v.l, "#,###.####"), color: "#15373b", textColor: null, style: "label_up" };
        }
        if (fibLow)
          fibLow.x2 = i + extend;
        if (fib0)
          fib0.x2 = i + extend;
        v.fibDi = { x1: v.li, y1: v.l, x2: v.hi, y2: v.h, color: chartFg, width: 1, style: "dashed" };
        const start = fib0 ? fib0.x1 : NaN;
        if (v.fibDi.x1 < start || v.fibDi.x2 < start)
          v.fibDi = null;
        const top = fib0 ? fib0.y1 : NaN;
        const bottom = fibLow ? fibLow.y1 : NaN;
        const sizeStep = (top - bottom) / 100;
        if (trend === -1) {
          v.val0 = top;
          v.val1 = bottom;
        }
        if (trend === 1) {
          v.val0 = bottom;
          v.val1 = top;
        }
        const x1 = fib0 ? fib0.x1 : NaN;
        const x2 = fib0 ? fib0.x2 : NaN;
        const val0 = v.val0;
        const level = (lv) => val0 - sizeStep * lv * trend * -1;
        const fib236 = flat(x1, level(v236), x2, 1);
        const fib382 = flat(x1, level(v382), x2, 1);
        const fib05 = flat(x1, level(50), x2, 1, fg50, "dotted");
        const fib618 = flat(x1, level(v618), x2, 1);
        const fib786 = flat(x1, level(v786), x2, 1);
        v.levels = [fib236, fib382, fib05, fib618, fib786];
        const side = (y, text) => ({ x: i + extend, y, text, color: chartBg, textColor: chartFg, style: "label_left" });
        const priced = (lv, line) => side(line.y1, str.tostring(lv / 100) + str.tostring(line.y1, " (#,###.####)"));
        v.levelLabels = [
          side(v.val0, "0 " + str.tostring(v.val0, "(#,###.####)")),
          side(v.val1, "1 " + str.tostring(v.val1, "(#,###.####)")),
          priced(v236, fib236),
          priced(v382, fib382),
          priced(v618, fib618),
          priced(v786, fib786)
        ];
        v.fills = [[fib618, fib786], [fib05, fib786]];
      }
      const trendColor = cfg.trendOn ? trend === 1 ? cfg.col2 : cfg.col1 : null;
      const st = stValue ?? NaN;
      const hl2 = (bar.high + bar.low) / 2;
      s.plot0[i] = { time: bar.time, value: st, color: changed || trendColor === null ? "transparent" : trendColor };
      s.plot1[i] = { time: bar.time, value: hl2 };
      s.topValue[i] = hl2;
      s.bottomValue[i] = st;
      const faded = changed ? null : color.new(trendColor, 90);
      s.bottomColor[i] = faded === null || faded === void 0 ? null : String(faded);
    },
    result(s, bars) {
      const n = bars.length;
      const v = s.vars;
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const drawn = (ln) => !isNaN(ln.x1) && !isNaN(ln.x2) && !isNaN(ln.y1) && !isNaN(ln.y2);
      const toLine = (ln) => ({
        time1: T(ln.x1),
        price1: ln.y1,
        time2: T(ln.x2),
        price2: ln.y2,
        color: ln.color,
        ...ln.width !== 1 ? { width: ln.width } : {},
        ...ln.style !== "solid" ? { style: ln.style } : {}
      });
      const allLines = [v.fibLow, v.fib0, v.fibDi, ...v.levels].filter((ln) => ln !== null && drawn(ln));
      const allLabels = [v.labH, v.labL, ...v.levelLabels].filter((lb) => lb !== null && !isNaN(lb.x) && !isNaN(lb.y));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [
          // fill(p1, p2, hl2, supertrend, na, direction != direction[1] ? na : color.new(color, 90))
          { plot1: "plot0", plot2: "plot1", gradient: {
            topValue: s.topValue.slice(),
            bottomValue: s.bottomValue.slice(),
            topColor: new Array(n).fill(null),
            bottomColor: s.bottomColor.slice()
          } }
        ],
        lines: allLines.map(toLine),
        labels: allLabels.map((lb) => ({
          time: T(lb.x),
          price: lb.y,
          text: lb.text,
          color: lb.color,
          ...lb.textColor !== null ? { textColor: lb.textColor } : {},
          ...lb.style !== "label_down" ? { style: lb.style } : {}
        })),
        linefills: v.fills.filter(([a, b]) => drawn(a) && drawn(b)).map(([a, b]) => ({ line1: toLine(a), line2: toLine(b), color: cfg.fillCol }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var FibonacciTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FibonacciTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
