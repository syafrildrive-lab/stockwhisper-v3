// src/community/order-blocks-breaker-blocks.ts
import { ta, Series, color, setDrawingBar } from "oakscriptjs";
import { executeScript, indicator as declareIndicator, box, line, label } from "oakscriptjs/script";
var defaultInputs = {
  length: 10,
  showBull: 3,
  showBear: 3,
  useBody: false,
  bullCss: "rgba(33, 87, 243, 0.2)",
  bullBreakCss: "rgba(255, 17, 0, 0.2)",
  bearCss: "rgba(255, 93, 0, 0.2)",
  bearBreakCss: "rgba(12, 181, 26, 0.2)",
  showLabels: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Swing Lookback", defval: 10, min: 3 },
  { id: "showBull", type: "int", title: "Show Last Bullish OB", defval: 3, min: 0 },
  { id: "showBear", type: "int", title: "Show Last Bearish OB", defval: 3, min: 0 },
  { id: "useBody", type: "bool", title: "Use Candle Body", defval: false },
  { id: "bullCss", type: "color", title: "Bullish OB", defval: "rgba(33, 87, 243, 0.2)", inline: "bullcss", group: "Style" },
  { id: "bullBreakCss", type: "color", title: "Bullish Break", defval: "rgba(255, 17, 0, 0.2)", inline: "bullcss", group: "Style" },
  { id: "bearCss", type: "color", title: "Bearish OB", defval: "rgba(255, 93, 0, 0.2)", inline: "bearcss", group: "Style" },
  { id: "bearBreakCss", type: "color", title: "Bearish Break", defval: "rgba(12, 181, 26, 0.2)", inline: "bearcss", group: "Style" },
  { id: "showLabels", type: "bool", title: "Show Historical Polarity Changes", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "Order Blocks & Breaker Blocks [LuxAlgo]",
  shortTitle: "Order Blocks & Breaker Blocks [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var NA_COLOR = NaN;
var notransp = (css) => String(color.rgb(color.r(css), color.g(css), color.b(css)));
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, showBull, showBear } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const upper = A(ta.highest(new Series(bars, (b) => b.high), length));
  const lower = A(ta.lowest(new Series(bars, (b) => b.low), length));
  const max = bars.map((b) => cfg.useBody ? Math.max(b.close, b.open) : b.high);
  const min = bars.map((b) => cfg.useBody ? Math.min(b.close, b.open) : b.low);
  const ms = (i) => bars[i].time * 1e3;
  let run;
  try {
    run = executeScript(() => {
      declareIndicator(metadata.title, { overlay: true, max_lines_count: 500, max_labels_count: 500, max_boxes_count: 500 });
      let os = 0;
      let top = { y: NaN, x: NaN, crossed: false };
      let btm = { y: NaN, x: NaN, crossed: false };
      const bullishOb = [];
      const bearishOb = [];
      let prevBullConf = NaN;
      let prevBearConf = NaN;
      for (let i = 0; i < n; i++) {
        setDrawingBar(i, i === n - 1);
        const bar = bars[i];
        const prevOs = i > 0 ? os : NaN;
        if (i >= length && gt(bars[i - length].high, upper[i]))
          os = 0;
        else if (i >= length && gt(lower[i], bars[i - length].low))
          os = 1;
        if (os === 0 && !Number.isNaN(prevOs) && prevOs !== 0)
          top = { y: bars[i - length].high, x: i - length, crossed: false };
        if (os === 1 && !Number.isNaN(prevOs) && prevOs !== 1)
          btm = { y: bars[i - length].low, x: i - length, crossed: false };
        let bullBreakConf = 0;
        if (gt(bar.close, top.y) && !top.crossed) {
          top.crossed = true;
          let minima = max[i - 1];
          let maxima = min[i - 1];
          let loc = ms(i - 1);
          const end = i - top.x - 1;
          for (let k = 1; end >= 1 ? k <= end : k >= end; k += end >= 1 ? 1 : -1) {
            minima = Math.min(min[i - k], minima);
            if (eq(minima, min[i - k])) {
              maxima = max[i - k];
              loc = ms(i - k);
            }
          }
          bullishOb.unshift({ top: maxima, btm: minima, loc, breaker: false, breakLoc: NaN });
        }
        for (let k = bullishOb.length - 1; k >= 0; k--) {
          const element = bullishOb[k];
          if (!element.breaker) {
            if (gt(element.btm, Math.min(bar.close, bar.open))) {
              element.breaker = true;
              element.breakLoc = ms(i);
            }
          } else if (gt(bar.close, element.top)) {
            bullishOb.splice(k, 1);
          } else if (k < showBull && gt(element.top, top.y) && gt(top.y, element.btm)) {
            bullBreakConf = 1;
          }
        }
        if (bullBreakConf > prevBullConf && cfg.showLabels) {
          label.new(top.x, top.y, "\u25BC", void 0, void 0, NA_COLOR, "label_down", notransp(cfg.bearCss), "tiny");
        }
        prevBullConf = bullBreakConf;
        let bearBreakConf = 0;
        if (gt(btm.y, bar.close) && !btm.crossed) {
          btm.crossed = true;
          let minima = min[i - 1];
          let maxima = max[i - 1];
          let loc = ms(i - 1);
          const end = i - btm.x - 1;
          for (let k = 1; end >= 1 ? k <= end : k >= end; k += end >= 1 ? 1 : -1) {
            maxima = Math.max(max[i - k], maxima);
            if (eq(maxima, max[i - k])) {
              minima = min[i - k];
              loc = ms(i - k);
            }
          }
          bearishOb.unshift({ top: maxima, btm: minima, loc, breaker: false, breakLoc: NaN });
        }
        for (let k = bearishOb.length - 1; k >= 0; k--) {
          const element = bearishOb[k];
          if (!element.breaker) {
            if (gt(Math.max(bar.close, bar.open), element.top)) {
              element.breaker = true;
              element.breakLoc = ms(i);
            }
          } else if (gt(element.btm, bar.close)) {
            bearishOb.splice(k, 1);
          } else if (k < showBear && gt(btm.y, element.btm) && gt(element.top, btm.y)) {
            bearBreakConf = 1;
          }
        }
        if (bearBreakConf > prevBearConf && cfg.showLabels) {
          label.new(btm.x, btm.y, "\u25B2", void 0, void 0, NA_COLOR, "label_up", notransp(cfg.bullCss), "tiny");
        }
        prevBearConf = bearBreakConf;
      }
      if (n === 0)
        return;
      const time = ms(n - 1);
      const timeNext = time;
      const display = (id, css, breakCss) => {
        if (id.breaker) {
          box.new(id.loc, id.top, id.breakLoc, id.btm, notransp(css), void 0, void 0, void 0, "bar_time", css);
          box.new(id.breakLoc, id.top, timeNext, id.btm, NA_COLOR, void 0, void 0, "right", "bar_time", breakCss);
          line.new(id.loc, id.top, id.breakLoc, id.top, "bar_time", void 0, notransp(css));
          line.new(id.loc, id.btm, id.breakLoc, id.btm, "bar_time", void 0, notransp(css));
          line.new(id.breakLoc, id.top, timeNext, id.top, "bar_time", "right", notransp(breakCss), "dashed");
          line.new(id.breakLoc, id.btm, timeNext, id.btm, "bar_time", "right", notransp(breakCss), "dashed");
        } else {
          box.new(id.loc, id.top, time, id.btm, NA_COLOR, void 0, void 0, "right", "bar_time", css);
          line.new(id.loc, id.top, time, id.top, "bar_time", "right", notransp(css));
          line.new(id.loc, id.btm, time, id.btm, "bar_time", "right", notransp(css));
        }
      };
      const displayAll = (obs, show, css, breakCss) => {
        if (show <= 0)
          return;
        for (let k = 0; k <= Math.min(show - 1, obs.length); k++) {
          if (k >= obs.length)
            throw new Error(`In 'array.get()' function. Index ${k} is out of bounds, array size is ${obs.length}.`);
          display(obs[k], css, breakCss);
        }
      };
      displayAll(bullishOb, showBull, cfg.bullCss, cfg.bullBreakCss);
      displayAll(bearishOb, showBear, cfg.bearCss, cfg.bearBreakCss);
    }, bars);
  } finally {
    setDrawingBar(null);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: run.result.lines ?? [],
    boxes: run.result.boxes ?? [],
    labels: run.result.labels ?? []
  };
}
var OrderBlocksBreakerBlocks = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  OrderBlocksBreakerBlocks,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
