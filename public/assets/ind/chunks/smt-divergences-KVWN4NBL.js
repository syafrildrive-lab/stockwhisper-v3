import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/smt-divergences.ts
import {
  ta,
  str,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  length: 3,
  useSym1: true,
  sym1: "CME_MINI_DL:ES1!",
  useSym2: true,
  sym2: "CBOT_MINI_DL:YM1!",
  bullDivCss: "#ff1100",
  bearDivCss: "#2157f3",
  showDash: false,
  dashLoc: "Top Right",
  textSize: "Small"
};
var inputConfig = [
  { id: "length", type: "int", title: "Pivot Lookback", defval: 3, min: 2 },
  { id: "useSym1", type: "bool", title: "Comparison Symbol", defval: true, inline: "symA" },
  { id: "sym1", type: "symbol", title: "", defval: "CME_MINI_DL:ES1!", inline: "symA" },
  { id: "useSym2", type: "bool", title: "Comparison Symbol", defval: true, inline: "symB" },
  { id: "sym2", type: "symbol", title: "", defval: "CBOT_MINI_DL:YM1!", inline: "symB" },
  { id: "bullDivCss", type: "color", title: "Swing High", defval: "#ff1100", group: "Style" },
  { id: "bearDivCss", type: "color", title: "Swing Low", defval: "#2157f3", group: "Style" },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: false, group: "Dashboard" },
  {
    id: "dashLoc",
    type: "string",
    title: "Location",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: "Dashboard"
  },
  { id: "textSize", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], group: "Dashboard" }
];
var plotConfig = [];
var metadata = {
  title: "SMT Divergences [LuxAlgo]",
  shortTitle: "LuxAlgo - SMT Divergences",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var tickerOfSymbol = (symbol) => symbol.includes(":") ? symbol.slice(symbol.indexOf(":") + 1) : symbol;
function usedSymbols(cfg) {
  return [...cfg.useSym1 ? [cfg.sym1] : [], ...cfg.useSym2 ? [cfg.sym2] : []];
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = chartTimeframe([], chart);
  return usedSymbols(cfg).map((symbol) => ({ symbol, timeframe: tf }));
}
function fixnan(values) {
  let last = NaN;
  return values.map((v) => Number.isNaN(v) ? last : last = v);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const tf = chartTimeframe(bars, chart);
  const used = usedSymbols(cfg);
  const otherBars = symbolBarsOf(used.map((symbol) => ({ symbol, timeframe: tf })), chart);
  const S = (a) => Series.fromArray(bars, a);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const ph = fixnan(A(ta.pivothigh(S(bars.map((b) => b.high)), length, length)));
  const pl = fixnan(A(ta.pivotlow(S(bars.map((b) => b.low)), length, length)));
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const divergence = (isHigh, y2s, symY2s, css) => {
    let y1 = NaN;
    let symY1 = NaN;
    let x1 = NaN;
    let smt = 0;
    return (i) => {
      const y2 = y2s[i];
      const prevY2 = i > 0 ? y2s[i - 1] : NaN;
      const symY2 = symY2s[i];
      const prevSymY2 = i > 0 ? symY2s[i - 1] : NaN;
      const xBack = i >= length ? i - length : NaN;
      if (ne(y2, prevY2) && ne(symY2, prevSymY2)) {
        if (lt((y2 - y1) * (symY2 - symY1), 0)) {
          line.new(xBack, y2, x1, y1, "bar_index", "none", css);
          smt += 1;
        }
        symY1 = symY2;
        y1 = y2;
        x1 = xBack;
      } else if (isHigh && gt(y2, prevY2) || !isHigh && lt(y2, prevY2)) {
        symY1 = NaN;
        y1 = y2;
        x1 = xBack;
      }
      return smt;
    };
  };
  const comparison = (k) => {
    const other = otherBars[k];
    const index = securityOther(bars, other, "", otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(used[k]) });
    const h = index.map((j) => j < 0 ? NaN : other[j].high);
    const l = index.map((j) => j < 0 ? NaN : other[j].low);
    const symPh = fixnan(A(ta.pivothigh(S(h), length, length)));
    const symPl = fixnan(A(ta.pivotlow(S(l), length, length)));
    return {
      high: divergence(true, ph, symPh, cfg.bullDivCss),
      low: divergence(false, pl, symPl, cfg.bearDivCss)
    };
  };
  const site1 = cfg.useSym1 ? comparison(0) : null;
  const site2 = cfg.useSym2 ? comparison(cfg.useSym1 ? 1 : 0) : null;
  const ticker1 = tickerOfSymbol(cfg.sym1);
  const ticker2 = tickerOfSymbol(cfg.sym2);
  let phN = 0;
  let plN = 0;
  let phSmt1 = 0;
  let plSmt1 = 0;
  let phSmt2 = 0;
  let plSmt2 = 0;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const prevPh = i > 0 ? ph[i - 1] : NaN;
    const prevPl = i > 0 ? pl[i - 1] : NaN;
    phN += ne(ph[i], prevPh) ? 1 : 0;
    plN += ne(pl[i], prevPl) ? 1 : 0;
    const before = [phSmt1, plSmt1, phSmt2, plSmt2];
    if (site1) {
      phSmt1 = site1.high(i);
      plSmt1 = site1.low(i);
    }
    if (site2) {
      phSmt2 = site2.high(i);
      plSmt2 = site2.low(i);
    }
    let txt = "";
    const xBack = i >= length ? i - length : NaN;
    if (ne(ph[i], prevPh)) {
      if (gt(phSmt1, before[0]))
        txt += ticker1;
      if (gt(phSmt2, before[2])) {
        txt += txt !== "" ? " | " : "";
        txt += ticker2;
      }
      if (txt !== "") {
        label.new(xBack, ph[i], txt, "bar_index", "price", cfg.bullDivCss, "label_down", "#FFFFFF", "tiny");
      }
    } else {
      if (gt(plSmt1, before[1]))
        txt += ticker1;
      if (gt(plSmt2, before[3])) {
        txt += txt !== "" ? " | " : "";
        txt += ticker2;
      }
      if (txt !== "") {
        label.new(xBack, pl[i], txt, "bar_index", "price", cfg.bearDivCss, "label_up", "#FFFFFF", "tiny");
      }
    }
  }
  setDrawingBar(null);
  const position = cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right";
  const cells = [];
  if (cfg.showDash && n > 0) {
    const cell = (column, row, text, textColor) => cells.push({ column, row, text, textColor, textSize: "auto" });
    cell(1, 0, "Swing High", "#FFFFFF");
    cell(2, 0, "Swing Low", "#FFFFFF");
    cell(0, 1, ticker1, "#FFFFFF");
    cell(0, 2, ticker2, "#FFFFFF");
    const fmt = (count, total) => str.format("{0} ({1, number, percent})", count, count / total);
    cell(1, 1, fmt(phSmt1, phN), cfg.bullDivCss);
    cell(2, 1, fmt(plSmt1, plN), cfg.bearDivCss);
    cell(1, 2, fmt(phSmt2, phN), cfg.bullDivCss);
    cell(2, 2, fmt(plSmt2, plN), cfg.bearDivCss);
  }
  const table = {
    position,
    columns: 3,
    rows: 3,
    cells,
    bgColor: "#1e222d",
    borderColor: "#373a46",
    borderWidth: 1,
    frameColor: "#373a46",
    frameWidth: 1
  };
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a line or a label with an na coordinate is not drawn
    lines: line.all().filter((l) => !isNaN(l.x1) && !isNaN(l.x2) && !isNaN(l.y1) && !isNaN(l.y2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color)
    })),
    labels: label.all().filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: "#FFFFFF",
      style: l.style,
      size: "tiny"
    })),
    tables: n > 0 ? [table] : []
  };
}
var SmtDivergences = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols
};
export {
  SmtDivergences,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
