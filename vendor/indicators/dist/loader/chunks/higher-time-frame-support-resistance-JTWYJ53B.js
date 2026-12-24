import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/higher-time-frame-support-resistance.ts
import {
  ta,
  str,
  color,
  timeframe,
  Series
} from "oakscriptjs";
var defaultInputs = {
  on1: true,
  len1: 4,
  timeframe1: "240",
  style1: "Solid",
  color1: "#4CAF50",
  on2: true,
  len2: 5,
  timeframe2: "720",
  style2: "Solid",
  color2: "#2962FF",
  on3: true,
  len3: 5,
  timeframe3: "D",
  style3: "Solid",
  color3: "#9C27B0",
  on4: true,
  len4: 5,
  timeframe4: "W",
  style4: "Solid",
  color4: "#FF9800",
  shadowWidth: 5,
  shadowTransparency: 85,
  offset: 15,
  textSize: "Small"
};
var STYLES = ["Solid", "Dashed", "Dotted"];
var levelInputs = (k) => {
  const g = `Levels ${k}`;
  const d = defaultInputs;
  return [
    { id: `on${k}`, type: "bool", title: "", defval: d[`on${k}`], inline: g },
    { id: `len${k}`, type: "int", title: g, defval: d[`len${k}`], inline: g },
    { id: `timeframe${k}`, type: "timeframe", title: "", defval: d[`timeframe${k}`], inline: g },
    { id: `style${k}`, type: "string", title: "", defval: "Solid", options: STYLES, inline: g },
    { id: `color${k}`, type: "color", title: "", defval: d[`color${k}`], inline: g }
  ];
};
var inputConfig = [
  ...levelInputs(1),
  ...levelInputs(2),
  ...levelInputs(3),
  ...levelInputs(4),
  { id: "shadowWidth", type: "int", title: "Levels Width", defval: 5, group: "Shadow", inline: "Shadow" },
  { id: "shadowTransparency", type: "int", title: "Transperent", defval: 85, group: "Shadow", inline: "Shadow" },
  { id: "offset", type: "int", title: "Offset", defval: 15, group: "Labels" },
  { id: "textSize", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], group: "Labels" }
];
var plotConfig = [];
var metadata = {
  title: "Higher Time Frame Support/Resistance [BigBeluga]",
  shortTitle: "HTF Support/Resistance [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
function htfPivots(bars, tf, len, chart) {
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  const same = tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf);
  if (!same && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`Higher Time Frame Support/Resistance: the timeframe ${tf} is lower than the chart timeframe ${chartTf}; its bars are not available (switch that level off or choose a timeframe of at least ${chartTf})`);
  }
  let htf;
  let latest;
  if (same) {
    htf = bars;
    latest = bars.map((_b, i) => i);
  } else {
    const s = higherTimeframeBars(bars, tf, chart);
    htf = s.htf;
    latest = s.latest;
  }
  const ph = ta.pivothigh(new Series(htf, (b) => b.high), len, len).toArray();
  const pl = ta.pivotlow(new Series(htf, (b) => b.low), len, len).toArray();
  const exprH = htf.map((_b, j) => ph[j] !== null && ph[j] !== void 0 && !isNaN(ph[j]) && j >= len ? htf[j - len].high : NaN);
  const exprL = htf.map((_b, j) => pl[j] !== null && pl[j] !== void 0 && !isNaN(pl[j]) && j >= len ? htf[j - len].low : NaN);
  const high = new Array(n).fill(NaN);
  const low = new Array(n).fill(NaN);
  for (let i = 1; i < n; i++) {
    const g = latest[i - 1];
    if (g >= 0) {
      high[i] = exprH[g];
      low[i] = exprL[g];
    }
  }
  return { high, low };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const bg = backgroundColorOf(chart);
  const fg = foregroundColorOf(chart);
  const textSize = cfg.textSize === "Tiny" ? "tiny" : cfg.textSize === "Normal" ? "normal" : "small";
  const lines = [];
  const labels = [];
  const level = (on, tf, lenIn, css, styleIn) => {
    if (!on || n === 0)
      return;
    const len = Math.trunc(lenIn);
    const style = styleIn === "Dotted" ? "dotted" : styleIn === "Dashed" ? "dashed" : "solid";
    const shadow = String(color.new(css, cfg.shadowTransparency));
    const p = htfPivots(bars, tf, len, chart);
    const side = (values) => {
      let at = -1;
      for (let i = n - 1; i >= 0; i--) {
        if (!isNaN(values[i])) {
          at = i;
          break;
        }
      }
      if (at < 0)
        return NaN;
      const v = values[at];
      const x1 = at - len;
      if (x1 >= 0) {
        lines.push({
          time1: T(x1),
          price1: v,
          time2: T(last),
          price2: v,
          color: css,
          extend: "both",
          ...style !== "solid" ? { style } : {}
        });
        lines.push({
          time1: T(x1),
          price1: v,
          time2: T(last),
          price2: v,
          color: shadow,
          width: cfg.shadowWidth,
          extend: "both"
        });
      }
      return v;
    };
    const pH = side(p.high);
    const pLv = side(p.low);
    let found1 = false;
    let found2 = false;
    for (let i = 1; i <= 4e3 && last - i >= 0; i++) {
      const b = bars[last - i];
      if (!found1 && ge(b.high * 1.0009, pH) && le(b.high * 0.9999, pH)) {
        found1 = true;
        labels.push({
          time: T(last - i),
          price: pH,
          text: "",
          color: css,
          textColor: "#363A45",
          style: "label_down",
          size: "tiny"
        });
      }
      if (!found2 && ge(b.low * 1.0009, pLv) && le(b.low * 0.999, pLv)) {
        found2 = true;
        labels.push({
          time: T(last - i),
          price: pLv,
          text: "",
          color: css,
          textColor: "#363A45",
          style: "label_up",
          size: "tiny"
        });
      }
    }
    if (!isNaN(pH)) {
      labels.push({
        time: T(last + cfg.offset),
        price: pH,
        text: `${tf} Pivot High ${str.tostring(pH, "(#.#)")}`,
        color: bg,
        textColor: fg,
        style: "label_left",
        size: textSize
      });
    }
    if (!isNaN(pLv)) {
      labels.push({
        time: T(last + cfg.offset),
        price: pLv,
        text: `${tf} Pivot Low ${str.tostring(pLv, "(#.#)")}`,
        color: bg,
        textColor: fg,
        style: "label_left",
        size: textSize
      });
    }
  };
  level(cfg.on1, cfg.timeframe1, cfg.len1, cfg.color1, cfg.style1);
  level(cfg.on2, cfg.timeframe2, cfg.len2, cfg.color2, cfg.style2);
  level(cfg.on3, cfg.timeframe3, cfg.len3, cfg.color3, cfg.style3);
  level(cfg.on4, cfg.timeframe4, cfg.len4, cfg.color4, cfg.style4);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels
  };
}
var HigherTimeFrameSupportResistance = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HigherTimeFrameSupportResistance,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
