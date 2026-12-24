import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/st0p.ts
var defaultInputs = {
  percent: 3,
  src: "close",
  changeLongShort: 1,
  unit: 0,
  showSignals: true,
  highlighting: true
};
var inputConfig = [
  { id: "percent", type: "float", title: "Percent", defval: 3 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "changeLongShort", type: "int", title: "LONG=1 SHORT=2", defval: 1, min: 1, max: 2 },
  { id: "unit", type: "float", title: "Unit", defval: 0, step: 0.1 },
  { id: "showSignals", type: "bool", title: "Show ST0P Signals ?", defval: true },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off ?", defval: true }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var WHITE = "#FFFFFF";
var BLUE = "#2196F3";
var FLAT = "#001AE1";
var plotConfig = [
  { id: "plot0", title: "", color: BLUE, lineWidth: 0, style: "circles" },
  { id: "plot1", title: "Plot", color: BLUE, lineWidth: 3 },
  { id: "plot2", title: "", color: BLUE, lineWidth: 0, style: "circles" },
  { id: "plot3", title: "Plot", color: BLUE, lineWidth: 3 }
];
var metadata = {
  title: "ST0P",
  shortTitle: "ST0P",
  overlay: true
};
var alertConditions = [
  { id: "alert0", title: "LONG POSITION ST0P!", message: "SELL!" },
  { id: "alert1", title: "SHORT POSITION ST0P!", message: "BUY!" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v, d = 0) => isNaN(v) ? d : v;
var fillColor = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, 0.1)`;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const isLong = cfg.changeLongShort === 1;
  const isShort = cfg.changeLongShort === 2;
  const longFill = cfg.highlighting ? isLong ? GREEN : WHITE : WHITE;
  const shortFill = cfg.highlighting ? isShort ? RED : WHITE : WHITE;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        st0p: [],
        stPlot: [],
        ohlc4Plot: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { sub: 0, slb: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.src, s.st0p, s.stPlot, s.ohlc4Plot, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = s.src;
      const st0p = s.st0p;
      const x = value(b) ?? NaN;
      src[i] = x;
      const s1 = i > 0 ? src[i - 1] : NaN;
      const SHORT = x + cfg.unit + x * cfg.percent / 100;
      const LONG = x - cfg.unit - x * cfg.percent / 100;
      const sub1 = nz(v.sub);
      v.sub = lt(SHORT, sub1) || gt(s1, sub1) ? SHORT : sub1;
      const slb1 = nz(v.slb);
      v.slb = gt(LONG, slb1) || lt(s1, slb1) ? LONG : slb1;
      const st = isLong ? v.slb : v.sub;
      st0p[i] = st;
      const p = i > 0 ? st0p[i - 1] : NaN;
      const c = gt(st, p) ? GREEN : lt(st, p) ? RED : FLAT;
      s.stPlot[i] = { time: b.time, value: st, color: c };
      s.ohlc4Plot[i] = { time: b.time, value: (b.open + b.high + b.low + b.close) / 4 };
      const crossUp = x > st && s1 <= p;
      const crossDn = x < st && s1 >= p;
      const longStop = isLong && crossDn;
      const shortStop = isShort && crossUp;
      const t = b.time;
      if (shortStop && cfg.showSignals && !isNaN(SHORT)) {
        s.markers.push({
          time: t,
          id: "shape0",
          position: "atPriceBottom",
          price: SHORT,
          shape: "labelUp",
          color: GREEN,
          text: "ST0P",
          textColor: WHITE,
          size: "tiny"
        });
      }
      if (longStop && cfg.showSignals && !isNaN(LONG)) {
        s.markers.push({
          time: t,
          id: "shape1",
          position: "atPriceTop",
          price: LONG,
          shape: "labelDown",
          color: RED,
          text: "ST0P",
          textColor: WHITE,
          size: "tiny"
        });
      }
      s.flags[0][i] = longStop;
      s.flags[1][i] = shortStop;
      if (longStop)
        s.times[0].push(t);
      if (shortStop)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.ohlc4Plot.slice(),
          plot1: s.stPlot.slice(),
          plot2: s.ohlc4Plot.map((p) => ({ ...p })),
          plot3: s.stPlot.map((p) => ({ ...p }))
        },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "LONG Highligter", color: fillColor(longFill) } },
          { plot1: "plot2", plot2: "plot3", options: { title: "SHORT Highligter", color: fillColor(shortFill) } }
        ],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var ST0P = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ST0P,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
