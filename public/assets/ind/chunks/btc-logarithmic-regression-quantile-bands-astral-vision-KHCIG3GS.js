// src/community/btc-logarithmic-regression-quantile-bands-astral-vision.ts
import { taCore, callsite, color } from "oakscriptjs";
var DEFAULT_ANCHOR = 1325376e6;
var defaultInputs = {
  anchorDate: DEFAULT_ANCHOR,
  length: 1200,
  showFills: true,
  qa: 5,
  theme: "Futura",
  usecustom: false,
  customPos: "rgb(255, 255, 255)",
  customNeg: "rgb(100, 100, 100)",
  midCol: "rgba(255, 255, 255, 0.8)"
};
var GROUP1 = "Settings";
var GROUP2 = "Colors";
var inputConfig = [
  { id: "anchorDate", type: "time", title: "Anchor Date", defval: DEFAULT_ANCHOR, group: GROUP1 },
  { id: "length", type: "int", title: "Regression Length (bars)", defval: 1200, min: 100, group: GROUP1 },
  { id: "showFills", type: "bool", title: "Show Fills", defval: true, group: GROUP1 },
  { id: "qa", type: "int", title: "Inner Quantile Pair", defval: 5, min: 2, max: 48, group: GROUP1 },
  { id: "theme", type: "string", title: "Color Theme", defval: "Futura", options: ["Inferno", "Paradiso", "Futura", "Infinito", "Hermes"], group: GROUP2 },
  { id: "usecustom", type: "bool", title: "Use Custom Colors", defval: false, group: GROUP2 },
  { id: "customPos", type: "color", title: "Custom Positive", defval: "rgb(255, 255, 255)", group: GROUP2 },
  { id: "customNeg", type: "color", title: "Custom Negative", defval: "rgb(100, 100, 100)", group: GROUP2 },
  { id: "midCol", type: "color", title: "Median Color", defval: "rgba(255, 255, 255, 0.8)", group: GROUP2 }
];
var POS_DEFAULT = String(color.rgb(0, 255, 180));
var NEG_DEFAULT = String(color.rgb(180, 0, 255));
var plotConfig = [
  { id: "plot0", title: "Q99", color: String(color.new(POS_DEFAULT, 0)), lineWidth: 2 },
  { id: "plot1", title: "QHi", color: String(color.new(POS_DEFAULT, 20)), lineWidth: 1 },
  { id: "plot2", title: "Q50", color: String(color.new("rgba(255, 255, 255, 0.8)", 50)), lineWidth: 1 },
  { id: "plot3", title: "QLo", color: String(color.new(NEG_DEFAULT, 20)), lineWidth: 1 },
  { id: "plot4", title: "Q1", color: String(color.new(NEG_DEFAULT, 0)), lineWidth: 2 }
];
var metadata = {
  title: "BTC Logarithmic Regression Quantile Bands | Astral Vision \u{1F320}\u{1F4A0}",
  shortTitle: "BTC Logarithmic Regression Quantile Bands | Astral Vision \u{1F320}\u{1F4A0}",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const nBars = bars.length;
  const length = cfg.length;
  const themePos = {
    Paradiso: String(color.rgb(0, 210, 255)),
    Futura: String(color.rgb(0, 255, 180)),
    Infinito: String(color.rgb(180, 120, 255)),
    Hermes: String(color.rgb(255, 160, 0))
  };
  const themeNeg = {
    Paradiso: String(color.rgb(0, 80, 160)),
    Futura: String(color.rgb(180, 0, 255)),
    Infinito: String(color.rgb(255, 220, 80)),
    Hermes: String(color.rgb(0, 180, 120))
  };
  const poscol = cfg.usecustom ? cfg.customPos : themePos[cfg.theme] ?? String(color.rgb(255, 0, 0));
  const negcol = cfg.usecustom ? cfg.customNeg : themeNeg[cfg.theme] ?? String(color.rgb(120, 0, 0));
  const afterAnchor = bars.map((b) => b.time * 1e3 >= cfg.anchorDate);
  const lp = bars.map((b) => Math.log(b.close));
  const nCount = new Array(nBars);
  let cnt = 0;
  for (let i = 0; i < nBars; i++) {
    if (afterAnchor[i])
      cnt += 1;
    nCount[i] = cnt;
  }
  const trend = new Array(nBars).fill(NaN);
  for (let i = 0; i < nBars; i++) {
    const activeLen = Math.min(nCount[i], length);
    if (!(afterAnchor[i] && activeLen > 0))
      continue;
    const win = lp.slice(i - activeLen + 1, i + 1);
    trend[i] = taCore.linreg(win, activeLen, 0)[activeLen - 1];
  }
  const resid = trend.map((t, i) => !isNaN(t) ? lp[i] - t : NaN);
  const called = nCount.map((c) => c >= 2);
  const pct = (p) => callsite.whenCalled(called, (r) => taCore.percentile_nearest_rank(r, length, p), resid);
  const qoLoR = pct(1);
  const qoHiR = pct(99);
  const qiLoR = pct(cfg.qa);
  const qiHiR = pct(100 - cfg.qa);
  const q50R = pct(50);
  const v = (r) => r.map((x, i) => Math.exp(trend[i] + x));
  const qoLoV = v(qoLoR);
  const qoHiV = v(qoHiR);
  const qiLoV = v(qiLoR);
  const qiHiV = v(qiHiR);
  const q50V = v(q50R);
  const plot = (vals, c) => bars.map((b, i) => ({ time: b.time, value: afterAnchor[i] ? vals[i] : NaN, color: c }));
  const posFill = cfg.showFills ? String(color.new(poscol, 50)) : "transparent";
  const negFill = cfg.showFills ? String(color.new(negcol, 40)) : "transparent";
  const bgNeg = String(color.new(negcol, 50));
  const bgPos = String(color.new(poscol, 50));
  const bgColors = [];
  const bc = [
    String(color.new(poscol, 0)),
    String(color.new(poscol, 40)),
    String(color.new(poscol, 70)),
    String(color.new(negcol, 70)),
    String(color.new(negcol, 40)),
    String(color.new(negcol, 0))
  ];
  const barColors = [];
  for (let i = 0; i < nBars; i++) {
    const c = bars[i].close;
    if (lt(c, qiLoV[i]))
      bgColors.push({ time: bars[i].time, color: bgNeg });
    else if (gt(c, qiHiV[i]))
      bgColors.push({ time: bars[i].time, color: bgPos });
    const k = gt(c, qoHiV[i]) ? 0 : gt(c, qiHiV[i]) ? 1 : gt(c, q50V[i]) ? 2 : gt(c, qiLoV[i]) ? 3 : gt(c, qoLoV[i]) ? 4 : 5;
    barColors.push({ time: bars[i].time, color: bc[k] });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: plot(qoHiV, String(color.new(poscol, 0))),
      plot1: plot(qiHiV, String(color.new(poscol, 20))),
      plot2: plot(q50V, String(color.new(cfg.midCol, 50))),
      plot3: plot(qiLoV, String(color.new(negcol, 20))),
      plot4: plot(qoLoV, String(color.new(negcol, 0)))
    },
    fills: [
      // fill(p_o_hi, p_i_hi, show_fills ? color.new(poscol, 50) : na); fill(p_i_lo, p_o_lo, show_fills ? color.new(negcol, 40) : na)
      { plot1: "plot0", plot2: "plot1", colors: new Array(nBars).fill(posFill) },
      { plot1: "plot3", plot2: "plot4", colors: new Array(nBars).fill(negFill) }
    ],
    bgColors,
    barColors
  };
}
var BtcLogarithmicRegressionQuantileBandsAstralVision = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BtcLogarithmicRegressionQuantileBandsAstralVision,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
