// src/community/strength-of-divergence-across-multiple.ts
import {
  ta,
  str,
  math,
  color,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  getSourceSeries,
  Series
} from "oakscriptjs";
var defaultInputs = {
  bullSwitch: true,
  bearSwitch: true,
  showHidden: true,
  noBroken: true,
  ppLength: 4,
  cpLengthBefore: 4,
  cpLengthAfter: 2,
  lbBars: 50,
  lbPivs: 2,
  w_reg: 1,
  w_hid: 1,
  w_p: 0.5,
  w_i: 1.5,
  bullPsource: "low",
  bearPsource: "high",
  iRsi: true,
  w_rsi: 1.1,
  e_rsi: 1,
  iObv: true,
  w_obv: 0.8,
  e_obv: 1,
  iMacd: true,
  w_macd: 0.9,
  e_macd: 1,
  iStoch: true,
  w_stoch: 0.9,
  e_stoch: 1,
  iCci: true,
  w_cci: 1,
  e_cci: 1,
  iMfi: true,
  w_mfi: 1,
  e_mfi: 1,
  iAo: true,
  w_ao: 1,
  e_ao: 1,
  a_on: true,
  a_above: 5,
  showLines: true,
  showLabels: true,
  extrDiv: 5,
  noLabB: 0.5,
  lTransp: 80
};
var DP = "Divergence Params";
var IND = "Indicator";
var indTip = (name, short) => `${name}

Weight: Weight of ${short} divergence in total divergence strength calculation.

Extreme divergence value: value above which ${short} divergence is considered extreme.`;
var SRC_TIP = "Used for indicators only when appropriate. If the selected source is not technically feasible or otherwise offends the spirit of an indicator, the indicator's natural source will be used instead.";
var indicatorInputs = (key, title, w, name) => {
  const inline = `ind_${key}`;
  const cap = key.charAt(0).toUpperCase() + key.slice(1);
  return [
    { id: `i${cap}`, type: "bool", title, defval: true, group: IND, inline },
    { id: `w_${key}`, type: "float", title: "Weight", defval: w, min: 0, step: 0.1, group: IND, inline },
    {
      id: `e_${key}`,
      type: "float",
      title: "Extreme value",
      defval: 1,
      min: 0,
      step: 0.1,
      group: IND,
      inline,
      tooltip: indTip(name, title)
    }
  ];
};
var inputConfig = [
  { id: "bullSwitch", type: "bool", title: "Bullish", defval: true, group: DP, inline: "dswitch" },
  { id: "bearSwitch", type: "bool", title: "Bearish", defval: true, group: DP, inline: "dswitch" },
  { id: "showHidden", type: "bool", title: "Hidden", defval: true, group: DP, inline: "dswitch" },
  {
    id: "noBroken",
    type: "bool",
    title: "Exclude if broken trendline",
    defval: true,
    group: DP,
    tooltip: "If set, divergence is not considered valid if an intermediate pivot high/low breaks the divergence trendline (on a linear scale). If using a logarithmic scale, you may want to turn this switch off as some trendlines that are broken on a linear scale may not be broken on a log scale. Only relevant if Lookback Pivots > 1."
  },
  {
    id: "ppLength",
    type: "int",
    title: "Previous pivot bars before/after",
    defval: 4,
    min: 1,
    group: DP,
    tooltip: "Min # bars before and after a previous pivot high/low to consider it valid for divergence check"
  },
  {
    id: "cpLengthBefore",
    type: "int",
    title: "Next (divergent) pivot bars before",
    defval: 4,
    min: 1,
    group: DP,
    tooltip: "Min # leading bars before the next (divergent) pivot high/low to consider it valid for divergence check"
  },
  {
    id: "cpLengthAfter",
    type: "int",
    title: "Next (divergent) pivot bars after",
    defval: 2,
    min: 1,
    group: DP,
    tooltip: "# trailing bars after the next (divergent) pivot high/low to consider it valid for divergence check. Decreasing this value may detect divergence sooner, but with less confidence."
  },
  { id: "lbBars", type: "int", title: "Lookback bars", defval: 50, min: 1, max: 100, group: DP, inline: "lb" },
  {
    id: "lbPivs",
    type: "int",
    title: "Lookback pivots",
    defval: 2,
    min: 1,
    group: DP,
    inline: "lb",
    tooltip: "# of bars or # of pivot highs/lows to look back across, whichever comes first"
  },
  { id: "w_reg", type: "float", title: "Regular divergence weight", defval: 1, min: 0, step: 0.1, group: DP, inline: "degreg" },
  {
    id: "w_hid",
    type: "float",
    title: "Hidden divergence weight",
    defval: 1,
    min: 0,
    step: 0.1,
    group: DP,
    inline: "degreg",
    tooltip: "Value/weight of regular divergence versus hidden divergence (applies to all indicators)"
  },
  { id: "w_p", type: "float", title: "\u0394 price weight", defval: 0.5, min: 0, step: 0.1, group: DP, inline: "degprice" },
  {
    id: "w_i",
    type: "float",
    title: "\u0394 indicator weight",
    defval: 1.5,
    min: 0,
    step: 0.1,
    group: DP,
    inline: "degprice",
    tooltip: "Value/weight of change in price versus change in indicator value (applies to all indicators)"
  },
  { id: "bullPsource", type: "source", title: "Bullish divergence price source", defval: "low", group: DP, tooltip: SRC_TIP },
  { id: "bearPsource", type: "source", title: "Bearish divergence price source", defval: "high", group: DP, tooltip: SRC_TIP },
  ...indicatorInputs("rsi", "RSI", 1.1, "Relative Strength Index (RSI)"),
  ...indicatorInputs("obv", "OBV", 0.8, "On Balance Volume (OBV)"),
  ...indicatorInputs("macd", "MACD", 0.9, "Moving Average Convergence/Divergence (MACD)"),
  ...indicatorInputs("stoch", "STOCH", 0.9, "Stochastic (STOCH)"),
  ...indicatorInputs("cci", "CCI", 1, "Commodity Channel Index (CCI)"),
  ...indicatorInputs("mfi", "MFI", 1, "Money Flow Index (MFI)"),
  ...indicatorInputs("ao", "AO", 1, "Awesome Oscillator (AO)"),
  { id: "a_on", type: "bool", title: "Alert", defval: true, group: "Alerts", inline: "alert" },
  { id: "a_above", type: "float", title: "for values above", defval: 5, step: 0.1, group: "Alerts", inline: "alert" },
  { id: "showLines", type: "bool", title: "Show lines", defval: true, group: "Display Settings" },
  { id: "showLabels", type: "bool", title: "Show labels", defval: true, group: "Display Settings" },
  {
    id: "extrDiv",
    type: "float",
    title: "Show largest labels for values above: ",
    defval: 5,
    min: 0,
    group: "Display Settings",
    tooltip: "Total divergence strength greater than this value will show the largest label (extreme divergence). A good rule of thumb is to keep this value slightly less than the number of selected indicators."
  },
  {
    id: "noLabB",
    type: "float",
    title: "Don't show labels for values below: ",
    defval: 0.5,
    min: 0,
    group: "Display Settings",
    tooltip: "Total divergence strength less than this value will not show any label."
  },
  { id: "lTransp", type: "int", title: "Line transparency", defval: 80, min: 0, max: 100 }
];
var plotConfig = [];
var hasAlertFunction = true;
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Strength of Divergence Across Multiple Indicators",
  shortTitle: "DivStr",
  overlay: true
};
var RED = "#FF5252";
var GREEN = "#4CAF50";
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b > -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var neq = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !eq(a, b);
var na = (x) => !Number.isFinite(x);
function deltaStrength(y1, y2, std) {
  if (!na(std))
    return Math.abs(y2 - y1) / (std * 2);
  if (gt(Math.abs(y1), Math.abs(y2)) && neq(y1, 0))
    return 1 - Math.abs(y2 / y1);
  if (gt(Math.abs(y2), Math.abs(y1)) && neq(y2, 0))
    return 1 - Math.abs(y1 / y2);
  if (eq(y1, y2))
    return 0;
  return 0.5;
}
function divergence(bars, bear, pS, iS, cpa, cpb, pl, lookback, lookbackPivs, noBroken, pW, iW, hidW, regW) {
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const pSS = Series.fromArray(bars, pS);
  const iSS = Series.fromArray(bars, iS);
  const pivot = bear ? ta.pivothigh : ta.pivotlow;
  const p = A(pivot(pSS, pl, pl));
  const cpp = A(pivot(pSS, cpb, cpa));
  const ip = A(pivot(iSS, pl, pl));
  const ix1Raw = A((bear ? ta.highestbars : ta.lowestbars)(iSS, cpa + 2));
  const lengths = bars.map((_b, i) => i < 100 ? i + 1 : 100);
  const pStd = A(ta.stdev(pSS, Series.fromArray(bars, lengths)));
  const iStd = A(ta.stdev(iSS, Series.fromArray(bars, lengths)));
  const h = (x, b, k) => b - k >= 0 && b - k < n ? x[b - k] : NaN;
  const out = [];
  for (let b = 0; b < n; b++) {
    const r = { flag: false, degree: 0, type: 0, lx1: 0, ly1: 0, lx2: 0, ly2: 0 };
    const ix1 = na(ix1Raw[b]) ? 0 : Math.trunc(Math.sign(ix1Raw[b]) * ix1Raw[b]);
    let j = 0;
    if (!na(cpp[b])) {
      for (let i = cpa; i <= lookback + cpa; i++) {
        if (j === lookbackPivs)
          break;
        if (!na(h(p, b, i)) && (!na(h(ip, b, i)) || !na(h(ip, b, i + 1)) || !na(h(ip, b, i - 1)))) {
          j += 1;
          const ix2 = !na(h(ip, b, i + 1)) ? i + pl + 1 : !na(h(ip, b, i - 1)) ? i + pl - 1 : i + pl;
          const pPrev = h(p, b, i);
          const pCur = h(pS, b, cpa);
          const iPrev = h(iS, b, ix2);
          const iCur = h(iS, b, ix1);
          const strength = () => deltaStrength(pPrev, pCur, pStd[b]) * pW + deltaStrength(iCur, iPrev, iStd[b]) * iW;
          if (gt(pPrev, pCur) && lt(iPrev, iCur)) {
            r.flag = true;
            r.degree = strength() * (bear ? hidW : regW);
            r.type = bear ? 2 : 1;
          } else if (lt(pPrev, pCur) && gt(iPrev, iCur)) {
            r.flag = true;
            r.degree = strength() * (bear ? regW : hidW);
            r.type = bear ? 1 : 2;
          }
          if (r.flag) {
            r.lx1 = b - i - pl;
            r.ly1 = pPrev;
            r.lx2 = b - cpa;
            r.ly2 = pCur;
            const slope = (r.ly1 - r.ly2) / (r.lx1 - r.lx2);
            const yInt = r.ly1 - slope * r.lx1;
            if (noBroken) {
              const step = r.lx1 <= r.lx2 ? 1 : -1;
              for (let k = r.lx1; step > 0 ? k <= r.lx2 : k >= r.lx2; k += step) {
                const v = h(pS, b, b - k);
                const broken = bear ? gt(v, (slope * k + yInt) * 1.01) : lt(v, (slope * k + yInt) * 0.99);
                if (broken) {
                  r.flag = false;
                  r.degree = 0;
                  r.type = 0;
                  r.lx1 = 0;
                  r.ly1 = 0;
                  r.lx2 = 0;
                  r.ly2 = 0;
                  break;
                }
              }
            }
            break;
          }
        }
      }
    }
    out.push(r);
  }
  return out;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const bullSrc = getSourceSeries(bars, cfg.bullPsource);
  const bearSrc = getSourceSeries(bars, cfg.bearPsource);
  const bullP = A(bullSrc);
  const bearP = A(bearSrc);
  const close = getSourceSeries(bars, "close");
  const high = getSourceSeries(bars, "high");
  const low = getSourceSeries(bars, "low");
  const volume = getSourceSeries(bars, "volume");
  const hl2 = getSourceSeries(bars, "hl2");
  const cpa = cfg.cpLengthAfter;
  const noLine = !cfg.showLines;
  const noLab = !cfg.showLabels;
  const extremes = {
    RSI: cfg.e_rsi,
    OBV: cfg.e_obv,
    MACD: cfg.e_macd,
    STOCH: cfg.e_stoch,
    CCI: cfg.e_cci,
    MFI: cfg.e_mfi,
    AO: cfg.e_ao
  };
  const strengthMap = (d, e) => ge(d, e) ? 5 : gt(d, e * 0.8) ? 4 : gt(d, e * 0.6) ? 3 : gt(d, e * 0.4) ? 2 : gt(d, e * 0.2) ? 1 : 0;
  const DESC = ["Very weak", "Weak", "Moderate", "Strong", "Very strong", "Extreme"];
  const strengthDesc = (d, i = "") => DESC[i !== "" ? strengthMap(d, extremes[i] ?? 0) : strengthMap(d, cfg.extrDiv)];
  const detail = (t, d) => `   ${t}:  ${strengthDesc(d, t)} (${str.tostring(math.round(d, 3))})
`;
  const obv = A(ta.obv(bars));
  const stoch = A(ta.stoch(close, high, low, 14));
  const ao = A(ta.sma(hl2, 5).sub(ta.sma(hl2, 34)));
  const inds = [
    { name: "RSI", on: cfg.iRsi, w: cfg.w_rsi, series: (s) => A(ta.rsi(s, 14)) },
    { name: "OBV", on: cfg.iObv, w: cfg.w_obv, series: () => obv },
    { name: "MACD", on: cfg.iMacd, w: cfg.w_macd, series: (s) => A(ta.macd(s, 12, 26, 9)[2]) },
    { name: "STOCH", on: cfg.iStoch, w: cfg.w_stoch, series: () => stoch },
    { name: "CCI", on: cfg.iCci, w: cfg.w_cci, series: (s) => A(ta.cci(s, 20)) },
    { name: "MFI", on: cfg.iMfi, w: cfg.w_mfi, series: (s) => A(ta.mfi(s, 14, volume)) },
    { name: "AO", on: cfg.iAo, w: cfg.w_ao, series: () => ao }
  ];
  const run = (bear, src, pS, ind) => divergence(
    bars,
    bear,
    pS,
    ind.series(src),
    cpa,
    cfg.cpLengthBefore,
    cfg.ppLength,
    cfg.lbBars,
    cfg.lbPivs,
    cfg.noBroken,
    cfg.w_p,
    cfg.w_i,
    cfg.w_hid,
    cfg.w_reg
  );
  const results = inds.map((ind) => ({
    bear: ind.on && cfg.bearSwitch ? run(true, bearSrc, bearP, ind) : null,
    bull: ind.on && cfg.bullSwitch ? run(false, bullSrc, bullP, ind) : null
  }));
  const lineColor = (bear) => String(color.new(bear ? RED : GREEN, cfg.lTransp));
  const alertCalls = [];
  resetDrawings({ line: 500, label: 500 });
  for (let b = 0; b < n; b++) {
    setDrawingBar(b, b === n - 1);
    const found = inds.map(() => ({ bear: false, bull: false, bearDeg: 0, bullDeg: 0 }));
    inds.forEach((ind, k) => {
      for (const side of ["bear", "bull"]) {
        const res = results[k][side];
        if (!res)
          continue;
        const r = res[b];
        const d = r.degree * ind.w;
        if (r.flag) {
          const keep = r.type === 1 || cfg.showHidden;
          if (side === "bear") {
            found[k].bear = keep;
            found[k].bearDeg = keep ? d : 0;
          } else {
            found[k].bull = keep;
            found[k].bullDeg = keep ? d : 0;
          }
          const hidden = r.type === 2;
          if (!noLine && (!hidden || cfg.showHidden)) {
            line.new(r.lx1, r.ly1, r.lx2, r.ly2, "bar_index", "none", lineColor(side === "bear"), hidden ? "dashed" : "solid", 1);
          }
        }
      }
    });
    let bearCount = 0;
    let bearTotalDeg = 0;
    let bearIndList = "";
    let bullCount = 0;
    let bullTotalDeg = 0;
    let bullIndList = "";
    inds.forEach((ind, k) => {
      if (found[k].bear) {
        bearIndList += detail(ind.name, found[k].bearDeg);
        bearCount += 1;
        bearTotalDeg += found[k].bearDeg;
      }
      if (found[k].bull) {
        bullIndList += detail(ind.name, found[k].bullDeg);
        bullCount += 1;
        bullTotalDeg += found[k].bullDeg;
      }
    });
    const drawLabel = (bear, c, d, l) => {
      if (c > 0 && ge(d, cfg.noLabB) && !noLab) {
        const labX = b - cpa;
        const labY = b - cpa >= 0 ? (bear ? bearP : bullP)[b - cpa] : NaN;
        const s = strengthMap(d, cfg.extrDiv);
        const dtxt = `${strengthDesc(d)} divergence (${str.tostring(math.round(d, 3))})
`;
        const ttxt = `${dtxt} Indicator breakdown (${str.tostring(c)}):
${l}`;
        const txt = s < 3 ? "" : `${str.tostring(math.round(d, 2))} (${str.tostring(c)})`;
        const transp = s < 4 ? 50 : 10;
        const size = s === 5 ? "normal" : s === 4 ? "small" : "tiny";
        const clr = String(color.new(bear ? RED : GREEN, transp));
        label.new(labX, labY, txt, "bar_index", "price", clr, bear ? "label_down" : "label_up", WHITE, size, "center", ttxt);
      }
    };
    drawLabel(true, bearCount, bearTotalDeg, bearIndList);
    drawLabel(false, bullCount, bullTotalDeg, bullIndList);
    if (cfg.a_on && (gt(bullTotalDeg, cfg.a_above) || gt(bearTotalDeg, cfg.a_above))) {
      alertCalls.push({
        time: bars[b].time,
        message: `Divergence strength of ${str.tostring(Math.max(bullTotalDeg, bearTotalDeg), "#.##")} has formed.`,
        freq: "once_per_bar"
      });
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alertCalls
  };
}
var StrengthOfDivergenceAcrossMultiple = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction,
  drawingKinds
};
export {
  StrengthOfDivergenceAcrossMultiple,
  calculate,
  defaultInputs,
  drawingKinds,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
