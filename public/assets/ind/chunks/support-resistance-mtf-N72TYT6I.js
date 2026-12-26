import {
  chartTimeframe,
  periodStarts
} from "./chunk-CWB3MYXU.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/support-resistance-mtf.ts
import { color, timeframe } from "oakscriptjs";
var defaultInputs = {
  src: "High/Low",
  timeframeU: "Auto",
  prd: 10,
  resistanceCol: "#FF5252",
  supportCol: "#00E676",
  transp: 80,
  extendLines: false
};
var inputConfig = [
  { id: "src", type: "string", title: "Source", defval: "High/Low", options: ["High/Low", "Close/Open"] },
  {
    id: "timeframeU",
    type: "string",
    title: "Higher Time Frame",
    defval: "Auto",
    options: ["Auto", "15", "30", "60", "120", "180", "240", "720", "D", "W", "2W", "M", "3M", "6M", "12M"]
  },
  { id: "prd", type: "int", title: "Period for Highest/Lowest Bars", defval: 10, min: 1 },
  { id: "resistanceCol", type: "color", title: "Resistance Color", defval: "#FF5252" },
  { id: "supportCol", type: "color", title: "Support Color", defval: "#00E676" },
  { id: "transp", type: "int", title: "Transparency for Zones", defval: 80, min: 0, max: 100 },
  { id: "extendLines", type: "bool", title: "Extend Lines", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Resistance", color: "#2196F3", lineWidth: 1 },
  { id: "plot1", title: "Support", color: "#2196F3", lineWidth: 1 },
  { id: "plot2", title: "Higher Timeframe Resistance", color: "#2196F3", lineWidth: 1 },
  { id: "plot3", title: "Higher Timeframe Support", color: "#2196F3", lineWidth: 1 }
];
var metadata = {
  title: "Support Resistance MTF",
  shortTitle: "Support Resistance MTF",
  overlay: true
};
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function autoTimeframe(period) {
  switch (period) {
    case "1":
    case "3":
      return "15";
    case "5":
    case "15":
      return "60";
    case "30":
    case "45":
      return "120";
    case "60":
      return "240";
    case "120":
    case "180":
    case "240":
      return "D";
    case "D":
      return "W";
    case "W":
      return "M";
    default:
      return "12M";
  }
}
function timeframes(bars, chart, mode) {
  const period = chartTimeframe(bars, chart).replace(/^1(?=[DWM]$)/, "");
  return mode === "Auto" ? autoTimeframe(period) : mode;
}
function hasWeekend(bars) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return bars.some((b) => {
    const wd = new Date(ms ? b.time : b.time * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  });
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const prd = Math.trunc(cfg.prd);
  const highLow = cfg.src === "High/Low";
  const resFill = String(color.new(cfg.resistanceCol, cfg.transp));
  const supFill = String(color.new(cfg.supportCol, cfg.transp));
  const extreme = (newbar, i, values, len, breaks) => {
    let count = 1;
    if (len > 1) {
      for (let x = 0; x <= 4e3; x++) {
        if (i - x - 1 < 0)
          break;
        if (newbar[i - x]) {
          if (breaks(values[i], values[i - x - 1]))
            break;
          count++;
          if (count >= len)
            break;
        }
      }
    }
    return count >= len;
  };
  const same = (v, i) => i > 0 && eq(v[i], v[i - 1]);
  return {
    // the higher timeframe from the bar gaps; the periods of symbols with weekend bars start on UTC days
    key: (bars, chart) => `${timeframes(bars, chart, cfg.timeframeU)}|${hasWeekend(bars)}`,
    init(bars, chart) {
      const tf = timeframes(bars, chart, cfg.timeframeU);
      if (!timeframe.info(tf).period)
        throw new RangeError(`Unsupported timeframe "${tf}"`);
      const s = {
        tf,
        chart,
        starts: [],
        startsOf: null,
        hiMax: new WindowExtreme(false, prd),
        loMin: new WindowExtreme(true, prd),
        hc: [],
        lc: [],
        htfh: [],
        htfl: [],
        hh: [],
        ll: [],
        newbar: [],
        plots: [[], [], [], []],
        resFill: [],
        supFill: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.hiMax, s.loMin];
      s.series = [s.hc, s.lc, s.htfh, s.htfl, s.hh, s.ll, s.newbar, ...s.plots, s.resFill, s.supFill];
      return s;
    },
    bar(s, i, bars) {
      if (s.startsOf !== bars) {
        s.starts = periodStarts(bars, s.tf, s.chart);
        s.startsOf = bars;
      }
      const b = bars[i];
      const srch = highLow ? b.high : Math.max(b.close, b.open);
      const srcl = highLow ? b.low : Math.min(b.close, b.open);
      const hbar0 = Number.isFinite(srch) && s.hiMax.step(srch) === srch;
      const lbar0 = Number.isFinite(srcl) && s.loMin.step(srcl) === srcl;
      const { hc, lc, htfh, htfl, hh, ll, newbar } = s;
      hc[i] = hbar0 ? srch : i > 0 ? hc[i - 1] : NaN;
      lc[i] = lbar0 ? srcl : i > 0 ? lc[i - 1] : NaN;
      newbar[i] = i > 0 && s.starts[i] !== s.starts[i - 1];
      if (newbar[i]) {
        htfh[i] = srch;
        htfl[i] = srcl;
      } else {
        const ph = i > 0 ? htfh[i - 1] : NaN;
        const pl = i > 0 ? htfl[i - 1] : NaN;
        htfh[i] = isNaN(ph) ? NaN : Math.max(ph, srch);
        htfl[i] = isNaN(pl) ? NaN : Math.min(pl, srcl);
      }
      const hbar = extreme(newbar, i, htfh, prd, le);
      const lbar = extreme(newbar, i, htfl, prd, ge);
      hh[i] = hbar ? htfh[i] : i > 0 ? hh[i - 1] : 0;
      ll[i] = lbar ? htfl[i] : i > 0 ? ll[i - 1] : 0;
      const t = b.time;
      const sameHc = same(hc, i);
      const sameLc = same(lc, i);
      const sameHh = same(hh, i);
      const sameLl = same(ll, i);
      s.plots[0][i] = { time: t, value: hc[i], color: sameHc ? cfg.resistanceCol : "transparent" };
      s.plots[1][i] = { time: t, value: lc[i], color: sameLc ? cfg.supportCol : "transparent" };
      s.plots[2][i] = { time: t, value: hh[i], color: sameHh ? cfg.resistanceCol : "transparent" };
      s.plots[3][i] = { time: t, value: ll[i], color: sameLl ? cfg.supportCol : "transparent" };
      s.resFill[i] = sameHc && sameHh ? resFill : "transparent";
      s.supFill[i] = sameLc && sameLl ? supFill : "transparent";
    },
    result(s, bars) {
      const n = bars.length;
      const lines = [];
      if (cfg.extendLines && n > 1) {
        const last = n - 1;
        const level = (price, css) => {
          if (!isNaN(price)) {
            lines.push({ time1: bars[last].time, price1: price, time2: bars[last - 1].time, price2: price, color: css, extend: "left" });
          }
        };
        level(s.lc[last], cfg.supportCol);
        level(s.ll[last], cfg.supportCol);
        level(s.hc[last], cfg.resistanceCol);
        level(s.hh[last], cfg.resistanceCol);
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice()
        },
        fills: [
          { plot1: "plot2", plot2: "plot0", colors: s.resFill.slice() },
          { plot1: "plot3", plot2: "plot1", colors: s.supFill.slice() }
        ],
        lines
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
var SupportResistanceMtf = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SupportResistanceMtf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
