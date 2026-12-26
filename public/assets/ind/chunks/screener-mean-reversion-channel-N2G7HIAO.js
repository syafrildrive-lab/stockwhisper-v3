import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  barsAfterLastBar,
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";

// src/community/screener-mean-reversion-channel.ts
import {
  getSourceSeries,
  barInterval
} from "oakscriptjs";
var ASSETS = Array.from({ length: 40 }, (_v, i) => `asset_${String(i + 1).padStart(2, "0")}`);
var defaultInputs = {
  indiSet: false,
  length: 200,
  type: "SuperSmoother",
  source: "hlc3",
  innermult: 1,
  outermult: 2.415,
  screenSet: false,
  custom_tf: "",
  checkweak: true,
  checknorm: true,
  checkstrong: true,
  screenList: false,
  ...Object.fromEntries(ASSETS.map((id) => [id, ""]))
};
var inputConfig = [
  { id: "indiSet", type: "bool", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 MRC Parameter \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550", defval: false },
  { id: "length", type: "int", title: "Lookback Period", defval: 200, min: 1 },
  { id: "type", type: "string", title: "Filter Type", defval: "SuperSmoother", options: ["SuperSmoother", "Ehlers EMA", "Gaussian", "Butterworth", "BandStop", "SMA", "EMA", "RMA"] },
  { id: "source", type: "source", title: "Price Source", defval: "hlc3" },
  { id: "innermult", type: "float", title: "Inner Channel Size Multiplier", defval: 1, min: 0.1 },
  { id: "outermult", type: "float", title: "Outer Channel Size Multiplier", defval: 2.415, min: 0.1 },
  { id: "screenSet", type: "bool", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Screening Setting \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550", defval: false },
  { id: "custom_tf", type: "timeframe", title: "Timeframe for Screening", defval: "" },
  { id: "checkweak", type: "bool", title: "Screen for Weak OB/OS", defval: true },
  { id: "checknorm", type: "bool", title: "Screen for OB/OS", defval: true },
  { id: "checkstrong", type: "bool", title: "Screen for Strong OB/OS", defval: true },
  { id: "screenList", type: "bool", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Asset for Screening \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550", defval: false },
  ...ASSETS.map((id, i) => ({ id, type: "symbol", title: `Asset ${String(i + 1).padStart(2, "0")}`, defval: "" }))
];
var plotConfig = [];
var metadata = {
  title: "Screener - Mean Reversion Channel",
  shortTitle: "Screener - Mean Reversion Channel",
  overlay: true
};
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (v, other = 0) => v === void 0 || isNaN(v) ? other : v;
var PI = 2 * Math.asin(1);
var GRADSIZE = 0.5;
function supersmoother(src, length) {
  const a1 = Math.exp(-Math.sqrt(2) * PI / length);
  const b1 = 2 * a1 * Math.cos(Math.sqrt(2) * PI / length);
  const c3 = -Math.pow(a1, 2);
  const c2 = b1;
  const c1 = 1 - c2 - c3;
  const ss = [];
  for (let i = 0; i < src.length; i++) {
    const s1 = i >= 1 ? src[i - 1] : NaN;
    const s2 = i >= 2 ? src[i - 2] : NaN;
    ss.push(c1 * src[i] + c2 * nz(ss[i - 1], s1) + c3 * nz(ss[i - 2], s2));
  }
  return ss;
}
function sakSmoothing(type, src, length) {
  let c0 = 1;
  let c1 = 0;
  let b0 = 1;
  let b1 = 0;
  let b2 = 0;
  let a1 = 0;
  let a2 = 0;
  let alpha = 0;
  let beta = 0;
  const cycle = 2 * PI / length;
  if (type === "Ehlers EMA") {
    alpha = (Math.cos(cycle) + Math.sin(cycle) - 1) / Math.cos(cycle);
    b0 = alpha;
    a1 = 1 - alpha;
  }
  if (type === "Gaussian") {
    beta = 2.415 * (1 - Math.cos(cycle));
    alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
    c0 = alpha * alpha;
    a1 = 2 * (1 - alpha);
    a2 = -(1 - alpha) * (1 - alpha);
  }
  if (type === "Butterworth") {
    beta = 2.415 * (1 - Math.cos(cycle));
    alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
    c0 = alpha * alpha / 4;
    b1 = 2;
    b2 = 1;
    a1 = 2 * (1 - alpha);
    a2 = -(1 - alpha) * (1 - alpha);
  }
  if (type === "BandStop") {
    beta = Math.cos(cycle);
    const gamma = 1 / Math.cos(cycle * 2 * 0.1);
    alpha = gamma - Math.sqrt(gamma * gamma - 1);
    c0 = (1 + alpha) / 2;
    b1 = -2 * beta;
    b2 = 1;
    a1 = beta * (1 + alpha);
    a2 = -alpha;
  }
  if (type === "SMA") {
    c1 = 1 / length;
    b0 = 1 / length;
    a1 = 1;
  }
  if (type === "EMA") {
    alpha = 2 / (length + 1);
    b0 = alpha;
    a1 = 1 - alpha;
  }
  if (type === "RMA") {
    alpha = 1 / length;
    b0 = alpha;
    a1 = 1 - alpha;
  }
  const out = [];
  for (let i = 0; i < src.length; i++) {
    const at = (k) => i - k >= 0 ? nz(src[i - k]) : 0;
    out.push(c0 * (b0 * src[i] + b1 * at(1) + b2 * at(2)) + a1 * nz(out[i - 1]) + a2 * nz(out[i - 2]) - c1 * at(length));
  }
  return out;
}
function screenMrc(bars, cfg) {
  const source = getSourceSeries(bars, cfg.source).toArray().map((v) => v ?? NaN);
  const tr = bars.map((b, i) => i === 0 ? NaN : Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)));
  const meanrange = supersmoother(tr, cfg.length);
  const meanline = cfg.type === "SuperSmoother" ? supersmoother(source, cfg.length) : sakSmoothing(cfg.type, source, cfg.length);
  const mult2 = PI * cfg.outermult;
  return bars.map(({ high, low, close }, i) => {
    const mean = meanline[i];
    const range = meanrange[i];
    let condition = 0;
    if (gt(close, mean)) {
      const upband2 = mean + range * mult2;
      const upband21 = upband2 + range * GRADSIZE * 4;
      const upband29 = upband2 + range * GRADSIZE * -4;
      if (cfg.checkweak && ge(high, upband29) && lt(high, upband2))
        condition = 1;
      if (cfg.checknorm && ge(high, upband2) && lt(high, upband21))
        condition = 2;
      if (cfg.checkstrong && ge(high, upband21))
        condition = 3;
    }
    if (lt(close, mean)) {
      const loband2 = mean - range * mult2;
      const loband21 = loband2 - range * GRADSIZE * 4;
      const loband29 = loband2 - range * GRADSIZE * -4;
      if (cfg.checkweak && le(low, loband29) && gt(low, loband2))
        condition = -1;
      if (cfg.checknorm && le(low, loband2) && gt(low, loband21))
        condition = -2;
      if (cfg.checkstrong && le(low, loband21))
        condition = -3;
    }
    return condition;
  });
}
function screenTimeframe(cfg, chart, bars) {
  return cfg.custom_tf !== "" ? cfg.custom_tf : chartTimeframe(bars, chart);
}
function symbolRequests(cfg, tf) {
  return [...new Set(ASSETS.map((id) => cfg[id]).filter((s) => s !== ""))].map((symbol) => ({ symbol, timeframe: tf }));
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  return symbolRequests(cfg, screenTimeframe(cfg, chart, []));
}
function assetStatuses(bars, cfg, chart) {
  const tf = screenTimeframe(cfg, chart, bars);
  const requests = symbolRequests(cfg, tf);
  const other = symbolBarsOf(requests, chart);
  const bySymbol = /* @__PURE__ */ new Map();
  requests.forEach((r, k) => {
    const values = screenMrc(other[k], cfg);
    bySymbol.set(r.symbol, securityOtherValues(bars, other[k], tf, values, otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(r.symbol) }));
  });
  return ASSETS.map((id) => bySymbol.get(cfg[id]) ?? bars.map(() => 0));
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const statuses = assetStatuses(bars, cfg, chart);
  const labels = [];
  if (n >= 2) {
    const assets = ASSETS.map((id) => cfg[id]);
    const at = statuses.map((s) => s[last]);
    const list = (status, tag) => assets.map((a, k) => a !== "" && at[k] === status ? `${a}${tag}
` : "").join("");
    const weakOb = list(1, " (Weak) ");
    const normalOb = list(2, "");
    const strongOb = list(3, " (Strong) ");
    const weakOs = list(-1, " (Weak) ");
    const normalOs = list(-2, "");
    const strongOs = list(-3, " (Strong) ");
    const assetcount = assets.every((a) => a === "") ? 0 : 1;
    const tf = cfg.custom_tf === "" ? chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1") : cfg.custom_tf;
    const brl = "\n-----------------------\n";
    const title = `Mean Reversal Screener:
Timeframe = ${tf}${brl}`;
    let checklist = assetcount === 0 ? "No Asset Defined\nPlease update parameter " : "";
    let obList = "";
    let osList = "";
    if (assetcount > 0) {
      if (strongOb + normalOb + weakOb !== "")
        obList = `
OverBought List: ${brl}${strongOb}${normalOb}${weakOb}`;
      if (strongOs + normalOs + weakOs !== "")
        osList = `
OverSold List: ${brl}${strongOs}${normalOs}${weakOs}`;
      if (obList === "" && osList === "")
        checklist = "Nothing Interesting";
    }
    const t = bars[last].time;
    let x = t + Math.round((t - bars[last - 1].time) * 10);
    if (hasCalendar(chart) && x > t) {
      const k = barsAfterLastBar(bars, x, chart);
      if (!Number.isNaN(k))
        x = t + k * barInterval(bars);
    }
    labels.push({
      time: x,
      price: bars[last].close,
      text: title + checklist + osList + obList,
      color: BLACK,
      style: "label_left",
      textColor: WHITE,
      size: "normal",
      textAlign: "left"
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    labels
  };
}
var ScreenerMeanReversionChannel = { calculate, metadata, defaultInputs, inputConfig, plotConfig, requiredSymbols };
export {
  ScreenerMeanReversionChannel,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
