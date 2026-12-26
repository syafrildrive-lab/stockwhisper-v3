import {
  lastBarConfirmedOf,
  mintickOf,
  tickerOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/auto-pattern-detector-targets.ts
import {
  ta,
  str,
  math,
  color,
  callsite,
  Series,
  line,
  label,
  linefill,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  cooldown: 5,
  sym_tol: 10,
  lvl_tol: 3,
  min_size_pct: 0.5,
  min_atr_mult: 1,
  show_dt_top: true,
  show_dt_bot: true,
  show_tt_top: true,
  show_tt_bot: true,
  show_hs_std: true,
  show_hs_inv: true,
  show_flag_bull: true,
  show_flag_bear: true,
  show_pennant_bull: true,
  show_pennant_bear: true,
  show_wedge_rise: true,
  show_wedge_fall: true,
  show_tri_gen: true,
  show_rect_gen: true,
  show_cup_std: true,
  show_cup_inv: true,
  lb_left: 10,
  lb_right: 10,
  max_piv_hist: 500,
  req_close_brk: false,
  req_body_brk: false,
  use_atr_brk: true,
  break_atr: 1,
  break_pct: 0.3,
  brk_confirm_bars: 1,
  show_ignore_conf: false,
  min_brk_bar: 1,
  req_vol: false,
  vol_mult: 1,
  vol_len: 20,
  min_rr: 1,
  slippage_ticks: 1,
  commission_pct: 1e-4,
  col_bull: "#00FFB4",
  col_bear: "#FF1E78",
  col_neu: "#A050FF",
  col_pend: "#00C8FF",
  fill_transp: 80,
  show_tgt: true,
  stop_buffer: 0.5,
  use_sl_pct_tgt: true,
  sl_pct_tgt: 25,
  max_patterns: 1,
  extend_lines: false,
  col_entry: "#FFDC00",
  col_stop: "#FF3282",
  col_target: "#00FFA0",
  dash_bg_color: "#0A0A12F2",
  dash_txt_color: "#DCDCEB",
  alert_en: true,
  rr_dyn_en: false,
  rr_dyn_mult: 2,
  atr_norm_en: false,
  lbl_scale_en: false,
  lbl_scale_sel: "Normal"
};
var G = "General";
var P = "Patterns";
var PV = "Pivot";
var F = "Filters";
var V = "Vis";
var D = "\u{1F4CA} Dashboard Settings";
var inputConfig = [
  { id: "cooldown", type: "int", title: "Pattern Cooldown (Bars)", defval: 5, min: 1, group: G },
  { id: "sym_tol", type: "float", title: "Symmetry Tolerance (%)", defval: 10, min: 1, step: 0.5, group: G },
  { id: "lvl_tol", type: "float", title: "Level Tolerance (%)", defval: 3, min: 0.1, step: 0.1, group: G },
  { id: "min_size_pct", type: "float", title: "Min Pattern Size (% of Price)", defval: 0.5, min: 0.1, group: G },
  { id: "min_atr_mult", type: "float", title: "Min Pattern Size (ATR Multiplier)", defval: 1, min: 0.1, step: 0.1, group: G },
  { id: "show_dt_top", type: "bool", title: "Double Top", defval: true, group: P },
  { id: "show_dt_bot", type: "bool", title: "Double Bottom", defval: true, group: P },
  { id: "show_tt_top", type: "bool", title: "Triple Top", defval: true, group: P },
  { id: "show_tt_bot", type: "bool", title: "Triple Bottom", defval: true, group: P },
  { id: "show_hs_std", type: "bool", title: "Head and Shoulders", defval: true, group: P },
  { id: "show_hs_inv", type: "bool", title: "Inverted Head and Shoulders", defval: true, group: P },
  { id: "show_flag_bull", type: "bool", title: "Bullish Flag", defval: true, group: P },
  { id: "show_flag_bear", type: "bool", title: "Bearish Flag", defval: true, group: P },
  { id: "show_pennant_bull", type: "bool", title: "Bullish Pennant", defval: true, group: P },
  { id: "show_pennant_bear", type: "bool", title: "Bearish Pennant", defval: true, group: P },
  { id: "show_wedge_rise", type: "bool", title: "Rising Wedge", defval: true, group: P },
  { id: "show_wedge_fall", type: "bool", title: "Falling Wedge", defval: true, group: P },
  { id: "show_tri_gen", type: "bool", title: "Triangle", defval: true, group: P },
  { id: "show_rect_gen", type: "bool", title: "Rectangle", defval: true, group: P },
  { id: "show_cup_std", type: "bool", title: "Cup and Handle", defval: true, group: P },
  { id: "show_cup_inv", type: "bool", title: "Inverted Cup and Handle", defval: true, group: P },
  { id: "lb_left", type: "int", title: "Pivot Lookback Left", defval: 10, min: 1, group: PV },
  { id: "lb_right", type: "int", title: "Pivot Lookback Right", defval: 10, min: 1, group: PV },
  { id: "max_piv_hist", type: "int", title: "Max Pivots to Remember", defval: 500, min: 5, max: 1e3, group: PV },
  { id: "req_close_brk", type: "bool", title: "Require Candle Close Outside?", defval: false, group: F },
  { id: "req_body_brk", type: "bool", title: "Require Full Body Breakout?", defval: false, group: F },
  { id: "use_atr_brk", type: "bool", title: "Use ATR for Threshold?", defval: true, group: F },
  { id: "break_atr", type: "float", title: "Breakout Threshold (ATR)", defval: 1, min: 0.1, step: 0.1, group: F },
  { id: "break_pct", type: "float", title: "Breakout Threshold (%)", defval: 0.3, min: 0, step: 0.1, group: F },
  { id: "brk_confirm_bars", type: "int", title: "Confirmation Bars (Consecutive)", defval: 1, min: 1, group: F },
  { id: "show_ignore_conf", type: "bool", title: "Show Patterns Without Confirmation", defval: false, group: F },
  { id: "min_brk_bar", type: "int", title: "Scan Lookback Bars", defval: 1, min: 1, group: F },
  { id: "req_vol", type: "bool", title: "Require Volume Spike?", defval: false, group: F },
  { id: "vol_mult", type: "float", title: "Volume Multiplier", defval: 1, min: 1, step: 0.1, group: F },
  { id: "vol_len", type: "int", title: "Volume SMA Length", defval: 20, group: F },
  { id: "min_rr", type: "float", title: "Min Risk:Reward Ratio", defval: 1, min: 0.1, step: 0.1, group: F },
  { id: "slippage_ticks", type: "float", title: "Slippage (Ticks)", defval: 1, min: 0, step: 0.1, group: F },
  { id: "commission_pct", type: "float", title: "Commission (%)", defval: 1e-4, min: 0, step: 1e-4, group: F },
  { id: "col_bull", type: "color", title: "Bullish Color", defval: "#00FFB4", group: V },
  { id: "col_bear", type: "color", title: "Bearish Color", defval: "#FF1E78", group: V },
  { id: "col_neu", type: "color", title: "Neutral/Text Color", defval: "#A050FF", group: V },
  { id: "col_pend", type: "color", title: "Pending Pattern Color", defval: "#00C8FF", group: V },
  { id: "fill_transp", type: "int", title: "Fill Transparency", defval: 80, min: 50, max: 99, group: V },
  { id: "show_tgt", type: "bool", title: "Show Measured Targets", defval: true, group: V },
  { id: "stop_buffer", type: "float", title: "Stop Loss ATR Buffer", defval: 0.5, min: 0, step: 0.1, group: V },
  { id: "use_sl_pct_tgt", type: "bool", title: "SL as % of Target Dist", defval: true, group: V },
  { id: "sl_pct_tgt", type: "float", title: "SL % of Target Dist", defval: 25, min: 1, max: 100, step: 0.5, group: V },
  { id: "max_patterns", type: "int", title: "Max Patterns Displayed", defval: 1, min: 1, max: 50, group: V },
  { id: "extend_lines", type: "bool", title: "Extend Breakout Lines", defval: false, group: V },
  { id: "col_entry", type: "color", title: "Entry Line Color", defval: "#FFDC00", group: V },
  { id: "col_stop", type: "color", title: "Stop Line Color", defval: "#FF3282", group: V },
  { id: "col_target", type: "color", title: "Target Line Color", defval: "#00FFA0", group: V },
  { id: "dash_bg_color", type: "color", title: "Background Color", defval: "#0A0A12F2", group: D },
  { id: "dash_txt_color", type: "color", title: "Text Color", defval: "#DCDCEB", group: D },
  { id: "alert_en", type: "bool", title: "Enable Alerts", defval: true, group: "Alerts" },
  { id: "rr_dyn_en", type: "bool", title: "Dynamic R:R Multiplier", defval: false, group: "Risk" },
  { id: "rr_dyn_mult", type: "float", title: "R:R Multiplier", defval: 2, min: 0.1, step: 0.1, group: "Risk" },
  { id: "atr_norm_en", type: "bool", title: "Normalized ATR Display", defval: false, group: "Volatility" },
  { id: "lbl_scale_en", type: "bool", title: "Custom Label Scaling", defval: false, group: "UI/UX" },
  { id: "lbl_scale_sel", type: "string", title: "Label Size", defval: "Normal", options: ["Small", "Normal", "Large"], group: "UI/UX" }
];
var plotConfig = [];
var drawingKinds = ["line", "linefill", "label", "table"];
var metadata = {
  title: "Auto Pattern Detector Targets [MarkitTick]",
  shortTitle: "Auto Pattern Detector Targets [MarkitTick]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => b - a <= EPS;
var le = (a, b) => a - b <= EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var na = (x) => Number.isNaN(x);
var nz = (x) => Number.isNaN(x) ? 0 : x;
var NA_PIVOT = { p: NaN, i: NaN };
var FIELDS = [
  "fux1",
  "fuy1",
  "fux2",
  "fuy2",
  "flx1",
  "fly1",
  "flx2",
  "fly2",
  "lux1",
  "luy1",
  "lux2",
  "luy2",
  "llx1",
  "lly1",
  "llx2",
  "lly2"
];
function pattern(name, isBullish, entry, stop, target, start, breakout, coords = []) {
  const res = {
    detected: true,
    name,
    isBullish,
    entryPrice: entry,
    stopPrice: stop,
    targetPrice: target,
    start_idx: start,
    breakout_idx: breakout
  };
  FIELDS.forEach((f, k) => {
    res[f] = k < coords.length ? coords[k] : NaN;
  });
  return res;
}
var EMPTY = { ...pattern("", false, NaN, NaN, NaN, NaN, NaN), detected: false };
function project(x1, y1, x2, y2, tx) {
  return eq(x2, x1) ? y1 : y1 + (y2 - y1) / (x2 - x1) * (tx - x1);
}
function neckAtBreak(nlI, nlP, nrI, nrP, b) {
  if (na(nlI) && na(nrI))
    return NaN;
  if (na(nlI))
    return nrP;
  if (na(nrI))
    return nlP;
  return eq(nlI, nrI) ? nlP : project(nlI, nlP, nrI, nrP, b);
}
var isNear = (v1, v2, tol) => le(Math.abs(v1 - v2), (v1 + v2) / 2 * tol);
function blockBar(score) {
  const n = Math.min(Math.max(math.round(score), 0), 10);
  let s = "";
  for (let i = 1; i <= 10; i++)
    s += i <= n ? "\u2588" : "\u2591";
  return `${s} ${str.tostring(math.round(score / 10 * 100), "##0")}%`;
}
function blockColor(score) {
  return ge(score, 7) ? String(color.rgb(0, 255, 120)) : ge(score, 4) ? String(color.rgb(80, 255, 0)) : ge(score, 1.5) ? String(color.rgb(200, 200, 0)) : String(color.rgb(110, 110, 110));
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const symTol = cfg.sym_tol / 100;
  const lvlTol = cfg.lvl_tol / 100;
  const minSizePct = cfg.min_size_pct / 100;
  const breakPct = cfg.break_pct / 100;
  const slPctTgt = cfg.sl_pct_tgt / 100;
  const { lb_left: lbLeft, lb_right: lbRight, max_piv_hist: maxPiv, cooldown } = cfg;
  const mintick = mintickOf(chart);
  const pricescale = chart?.pricescale;
  const fmt = (x) => str.tostring(x, "mintick", mintick, pricescale);
  const slipCost = cfg.slippage_ticks * mintick;
  const tickerid = tickeridOf(chart);
  const prefix = tickerid.includes(":") ? tickerid.slice(0, tickerid.indexOf(":")) : "";
  const cleanTicker = `${prefix}:${tickerOf(chart)}`;
  const period = chartTimeframe(bars, chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const lblSize = cfg.lbl_scale_en ? cfg.lbl_scale_sel === "Small" ? "small" : cfg.lbl_scale_sel === "Large" ? "large" : "normal" : "small";
  const open = bars.map((b) => b.open);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const close = bars.map((b) => b.close);
  const volume = bars.map((b) => b.volume ?? NaN);
  const volLens = bars.map((_, i) => Math.max(1, Math.min(cfg.vol_len, i + 1)));
  const volSma = ta.sma(Series.fromArray(bars, volume), Series.fromArray(bars, volLens)).toArray().map((v) => v ?? NaN);
  const atr = ta.atr(bars, 14).toArray().map((v) => v ?? NaN);
  const poleHigh = callsite.highest();
  const poleLow = callsite.lowest();
  resetDrawings({ line: 500, label: 500, box: 500 });
  const dash = table.new("top_right", 2, 9, void 0, String(color.rgb(60, 60, 90, 10)), 1, String(color.rgb(50, 50, 70, 20)), 1);
  const alertCalls = [];
  const pivotHighs = [];
  const pivotLows = [];
  const patHistory = [];
  let dashPatName = "\u2014";
  let dashPatBull = false;
  let dashLastBar = 0;
  let dashEntry = NaN;
  let dashStop = NaN;
  let dashTarget = NaN;
  let frozenStart = NaN;
  for (let bi = 0; bi < n; bi++) {
    setDrawingBar(bi, bi === n - 1);
    const atrV = atr[bi];
    const dashPivTotal = pivotHighs.length + pivotLows.length;
    let dashCells = null;
    if (bi === n - 1) {
      const volRatio = gt(volSma[bi], 0) ? volume[bi] / volSma[bi] : 1;
      const volScore = Math.min(Math.max((volRatio - 1) / 4 * 10, 0), 10);
      const rrRaw = !na(dashEntry) && !na(dashStop) && !na(dashTarget) && gt(Math.abs(dashEntry - dashStop), 0) ? Math.abs(dashTarget - dashEntry) / Math.abs(dashEntry - dashStop) : 0;
      const rrScore = Math.min(rrRaw / 5 * 10, 10);
      const pivScore = Math.min(dashPivTotal / 20 * 10, 10);
      const biasCol = dashPatBull ? String(color.rgb(0, 255, 120)) : String(color.rgb(255, 60, 80));
      const atrStr = cfg.atr_norm_en ? `${str.tostring(math.round(atrV / mintick), "##0")} ticks` : fmt(atrV);
      const txt = cfg.dash_txt_color;
      const blue = String(color.rgb(140, 180, 255));
      dashCells = [
        ["  Pattern Detector", `${cleanTicker} \xB7 ${period}`, txt],
        ["  Pattern Bias", dashPatBull ? "\u25B2 Bull" : "\u25BC Bear", biasCol],
        ["  Active Pattern", dashPatName, biasCol],
        ["  ATR (14)", atrStr, String(color.rgb(200, 200, 60))],
        ["  Vol Spike", blockBar(volScore), blockColor(volScore)],
        ["  R:R Quality", blockBar(rrScore), blockColor(rrScore)],
        ["  Pivot Depth", blockBar(pivScore), blockColor(pivScore)],
        ["  Bars Since Brk", `\u23F3 ${bi - dashLastBar} Bars`, blue],
        ["  Pivot Count", `\u23F3 ${dashPivTotal} Pivots`, blue]
      ];
    }
    const H = (k) => bi - k >= 0 ? high[bi - k] : NaN;
    const L = (k) => bi - k >= 0 ? low[bi - k] : NaN;
    const isValidSize = (h, price) => gt(h, Math.max(price * minSizePct, atrV * cfg.min_atr_mult));
    const applyBuffer = (price, bull) => bull ? price - atrV * cfg.stop_buffer : price + atrV * cfg.stop_buffer;
    const slPat = (anchor, bull, entry, target) => {
      if (cfg.use_sl_pct_tgt && !na(entry) && !na(target)) {
        const dist = Math.abs(target - entry);
        return bull ? entry - dist * slPctTgt : entry + dist * slPctTgt;
      }
      return applyBuffer(anchor, bull);
    };
    const entryPrice = (b) => {
      const offs = bi - b;
      return offs >= 1 ? open[bi - offs] : NaN;
    };
    const breakIdx = (x1, y1, x2, y2, isUp) => {
      const scan = Math.max(cfg.min_brk_bar, lbRight) + 10;
      const m = eq(x2, x1) ? 0 : (y2 - y1) / (x2 - x1);
      for (let i = scan; i >= 1; i--) {
        if (bi - i < 0)
          continue;
        const j = bi - i;
        const proj = eq(x2, x1) ? y1 : y1 + m * (j - x1);
        const margin = cfg.use_atr_brk ? atr[j] * cfg.break_atr : proj * breakPct;
        const up = proj + margin;
        const down = proj - margin;
        const cv = cfg.req_close_brk ? close[j] : isUp ? high[j] : low[j];
        let broken = isUp ? gt(cv, up) : lt(cv, down);
        if (cfg.req_body_brk && broken && !cfg.show_ignore_conf) {
          broken = isUp ? gt(open[j], up) && gt(close[j], up) : lt(open[j], down) && lt(close[j], down);
        }
        if (broken) {
          let confirmed2 = true;
          if (cfg.brk_confirm_bars > 1 && !cfg.show_ignore_conf) {
            for (let k = 1; k <= cfg.brk_confirm_bars - 1; k++) {
              const ci = i - k;
              if (ci < 0) {
                confirmed2 = false;
                break;
              }
              const projK = eq(x2, x1) ? y1 : y1 + m * (bi - ci - x1);
              const marginK = cfg.use_atr_brk ? atr[bi - ci] * cfg.break_atr : projK * breakPct;
              if (isUp && le(close[bi - ci], projK + marginK)) {
                confirmed2 = false;
                break;
              } else if (!isUp && ge(close[bi - ci], projK - marginK)) {
                confirmed2 = false;
                break;
              }
            }
          }
          if (confirmed2)
            return bi - i;
        }
      }
      return NaN;
    };
    const validate = (b, entry, stop, target) => {
      if (cfg.show_ignore_conf)
        return true;
      let valid = true;
      if (cfg.req_vol && !na(b)) {
        const offs = bi - b;
        if (offs >= 0 && offs < bi) {
          const sma = volSma[bi - offs];
          if (!na(sma) && le(volume[bi - offs], sma * cfg.vol_mult))
            valid = false;
        }
      }
      if (valid && !na(entry)) {
        const cost = slipCost + entry * (cfg.commission_pct / 100) * 2;
        const risk = Math.abs(entry - stop);
        const reward = Math.max(0, Math.abs(target - entry) - cost);
        if (eq(risk, 0) || lt(reward / risk, cfg.min_rr))
          valid = false;
      }
      return valid;
    };
    const detectHS = () => {
      let res2 = EMPTY;
      const hasHs = pivotHighs.length >= 3 && pivotLows.length >= 2;
      const hasIhs = pivotLows.length >= 3 && pivotHighs.length >= 2;
      const rs = hasHs ? pivotHighs[0] : NA_PIVOT;
      const head = hasHs ? pivotHighs[1] : NA_PIVOT;
      const ls = hasHs ? pivotHighs[2] : NA_PIVOT;
      const neckR = hasHs ? pivotLows[0] : NA_PIVOT;
      const neckL = hasHs ? pivotLows[1] : NA_PIVOT;
      const rsI = hasIhs ? pivotLows[0] : NA_PIVOT;
      const headI = hasIhs ? pivotLows[1] : NA_PIVOT;
      const lsI = hasIhs ? pivotLows[2] : NA_PIVOT;
      const hNeckR = hasIhs ? pivotHighs[0] : NA_PIVOT;
      const hNeckL = hasIhs ? pivotHighs[1] : NA_PIVOT;
      const bHs = breakIdx(neckL.i, neckL.p, neckR.i, neckR.p, false);
      const bIhs = breakIdx(hNeckL.i, hNeckL.p, hNeckR.i, hNeckR.p, true);
      const epHs = entryPrice(bHs);
      const naHs = neckAtBreak(neckL.i, neckL.p, neckR.i, neckR.p, nz(bHs));
      const neckAvg = (nz(neckR.p) + nz(neckL.p)) / 2;
      const htHs = nz(head.p) - neckAvg;
      const tpHs = naHs - htHs;
      const spHs = slPat(rs.p, false, epHs, tpHs);
      const valHs = validate(bHs, epHs, spHs, tpHs);
      const epIhs = entryPrice(bIhs);
      const naIhs = neckAtBreak(hNeckL.i, hNeckL.p, hNeckR.i, hNeckR.p, nz(bIhs));
      const neckAvgInv = (nz(hNeckR.p) + nz(hNeckL.p)) / 2;
      const htIhs = neckAvgInv - nz(headI.p);
      const tpIhs = naIhs + htIhs;
      const spIhs = slPat(rsI.p, true, epIhs, tpIhs);
      const valIhs = validate(bIhs, epIhs, spIhs, tpIhs);
      if (hasHs) {
        if (gt(rs.i, neckR.i) && gt(neckR.i, head.i) && gt(head.i, neckL.i) && gt(neckL.i, ls.i)) {
          if (gt(head.p, rs.p) && gt(head.p, ls.p) && isNear(ls.p, rs.p, symTol)) {
            if (isValidSize(htHs, close[bi]) && !na(bHs) && !na(epHs) && valHs && cfg.show_hs_std) {
              res2 = pattern(
                "Head & Shoulders",
                false,
                epHs,
                spHs,
                tpHs,
                ls.i,
                bHs,
                [ls.i, head.p, bHs, naHs, neckL.i, neckL.p, bHs, naHs, NaN, NaN, NaN, NaN, neckL.i, neckL.p, bHs, naHs]
              );
            }
          }
        }
      }
      if (!res2.detected && hasIhs) {
        if (gt(rsI.i, hNeckR.i) && gt(hNeckR.i, headI.i) && gt(headI.i, hNeckL.i) && gt(hNeckL.i, lsI.i)) {
          if (lt(headI.p, rsI.p) && lt(headI.p, lsI.p) && isNear(lsI.p, rsI.p, symTol)) {
            if (isValidSize(htIhs, close[bi]) && !na(bIhs) && !na(epIhs) && valIhs && cfg.show_hs_inv) {
              res2 = pattern(
                "Inv Head & Shoulders",
                true,
                epIhs,
                spIhs,
                tpIhs,
                lsI.i,
                bIhs,
                [hNeckL.i, hNeckL.p, bIhs, naIhs, lsI.i, headI.p, bIhs, naIhs, hNeckL.i, hNeckL.p, bIhs, naIhs]
              );
            }
          }
        }
      }
      return res2;
    };
    const detectDouble = () => {
      let res2 = EMPTY;
      const hasDt = pivotHighs.length >= 2 && pivotLows.length >= 1;
      const hasDb = pivotLows.length >= 2 && pivotHighs.length >= 1;
      const p1 = hasDt ? pivotHighs[0] : NA_PIVOT;
      const p2 = hasDt ? pivotHighs[1] : NA_PIVOT;
      const mid = hasDt ? pivotLows[0] : NA_PIVOT;
      const p1b = hasDb ? pivotLows[0] : NA_PIVOT;
      const p2b = hasDb ? pivotLows[1] : NA_PIVOT;
      const midB = hasDb ? pivotHighs[0] : NA_PIVOT;
      const bDt = breakIdx(mid.i, mid.p, bi, mid.p, false);
      const bDb = breakIdx(midB.i, midB.p, bi, midB.p, true);
      const epDt = entryPrice(bDt);
      const avgTop = (nz(p1.p) + nz(p2.p)) / 2;
      const htDt = avgTop - nz(mid.p);
      const tpDt = nz(mid.p) - htDt;
      const spDt = slPat(Math.max(nz(p1.p), nz(p2.p)), false, epDt, tpDt);
      const valDt = validate(bDt, epDt, spDt, tpDt);
      const epDb = entryPrice(bDb);
      const avgBot = (nz(p1b.p) + nz(p2b.p)) / 2;
      const htDb = nz(midB.p) - avgBot;
      const tpDb = nz(midB.p) + htDb;
      const spDb = slPat(Math.min(nz(p1b.p), nz(p2b.p)), true, epDb, tpDb);
      const valDb = validate(bDb, epDb, spDb, tpDb);
      if (hasDt && gt(p1.i, mid.i) && gt(mid.i, p2.i) && isNear(p1.p, p2.p, lvlTol)) {
        if (isValidSize(htDt, close[bi]) && !na(bDt) && !na(epDt) && valDt && cfg.show_dt_top) {
          res2 = pattern(
            "Double Top",
            false,
            epDt,
            spDt,
            tpDt,
            p2.i,
            bDt,
            [p2.i, avgTop, bDt, avgTop, mid.i, mid.p, bDt, mid.p, NaN, NaN, NaN, NaN, mid.i, mid.p, bDt, mid.p]
          );
        }
      }
      if (!res2.detected && hasDb && gt(p1b.i, midB.i) && gt(midB.i, p2b.i) && isNear(p1b.p, p2b.p, lvlTol)) {
        if (isValidSize(htDb, close[bi]) && !na(bDb) && !na(epDb) && valDb && cfg.show_dt_bot) {
          res2 = pattern(
            "Double Bottom",
            true,
            epDb,
            spDb,
            tpDb,
            p2b.i,
            bDb,
            [midB.i, midB.p, bDb, midB.p, p2b.i, avgBot, bDb, avgBot, midB.i, midB.p, bDb, midB.p]
          );
        }
      }
      return res2;
    };
    const detectTriple = () => {
      let res2 = EMPTY;
      const hasTt = pivotHighs.length >= 3 && pivotLows.length >= 2;
      const hasTb = pivotLows.length >= 3 && pivotHighs.length >= 2;
      const h1 = hasTt ? pivotHighs[0] : NA_PIVOT;
      const h2 = hasTt ? pivotHighs[1] : NA_PIVOT;
      const h3 = hasTt ? pivotHighs[2] : NA_PIVOT;
      const l1t = hasTt ? pivotLows[0] : NA_PIVOT;
      const l2t = hasTt ? pivotLows[1] : NA_PIVOT;
      const l1b = hasTb ? pivotLows[0] : NA_PIVOT;
      const l2b = hasTb ? pivotLows[1] : NA_PIVOT;
      const l3b = hasTb ? pivotLows[2] : NA_PIVOT;
      const h1b = hasTb ? pivotHighs[0] : NA_PIVOT;
      const h2b = hasTb ? pivotHighs[1] : NA_PIVOT;
      const neckTt = Math.min(nz(l1t.p), nz(l2t.p));
      const topTt = Math.max(nz(h1.p), Math.max(nz(h2.p), nz(h3.p)));
      const htTt = topTt - neckTt;
      const neckTb = Math.max(nz(h1b.p), nz(h2b.p));
      const botTb = Math.min(nz(l1b.p), Math.min(nz(l2b.p), nz(l3b.p)));
      const htTb = neckTb - botTb;
      const bTt = breakIdx(l2t.i, l2t.p, l1t.i, l1t.p, false);
      const bTb = breakIdx(h2b.i, neckTb, h1b.i, neckTb, true);
      const naTt = neckAtBreak(l2t.i, l2t.p, l1t.i, l1t.p, nz(bTt));
      const naTb = neckAtBreak(h2b.i, neckTb, h1b.i, neckTb, nz(bTb));
      const epTt = entryPrice(bTt);
      const epTb = entryPrice(bTb);
      const tpTt = naTt - htTt;
      const tpTb = naTb + htTb;
      const spTt = slPat(topTt, false, epTt, tpTt);
      const spTb = slPat(botTb, true, epTb, tpTb);
      const valTt = validate(bTt, epTt, spTt, tpTt);
      const valTb = validate(bTb, epTb, spTb, tpTb);
      if (hasTt && gt(h1.i, l1t.i) && gt(l1t.i, h2.i) && gt(h2.i, l2t.i) && gt(l2t.i, h3.i)) {
        if (isNear(h1.p, h2.p, lvlTol) && isNear(h2.p, h3.p, lvlTol)) {
          if (isValidSize(htTt, close[bi]) && !na(bTt) && !na(epTt) && valTt && cfg.show_tt_top) {
            const avgTopTt = Math.max(h1.p, Math.max(h2.p, h3.p));
            res2 = pattern(
              "Triple Top",
              false,
              epTt,
              spTt,
              tpTt,
              h3.i,
              bTt,
              [h3.i, avgTopTt, bTt, avgTopTt, l2t.i, neckTt, bTt, naTt, NaN, NaN, NaN, NaN, l2t.i, neckTt, bTt, naTt]
            );
          }
        }
      }
      if (!res2.detected && hasTb && gt(l1b.i, h1b.i) && gt(h1b.i, l2b.i) && gt(l2b.i, h2b.i) && gt(h2b.i, l3b.i)) {
        if (isNear(l1b.p, l2b.p, lvlTol) && isNear(l2b.p, l3b.p, lvlTol)) {
          if (isValidSize(htTb, close[bi]) && !na(bTb) && !na(epTb) && valTb && cfg.show_tt_bot) {
            const avgBotTt = Math.min(l1b.p, Math.min(l2b.p, l3b.p));
            res2 = pattern(
              "Triple Bottom",
              true,
              epTb,
              spTb,
              tpTb,
              l3b.i,
              bTb,
              [h2b.i, neckTb, bTb, naTb, l3b.i, avgBotTt, bTb, avgBotTt, h2b.i, neckTb, bTb, naTb]
            );
          }
        }
      }
      return res2;
    };
    const detectCupHandle = () => {
      let res2 = EMPTY;
      const hasCup = pivotHighs.length >= 2 && pivotLows.length >= 2;
      const hRim = hasCup ? pivotHighs[0] : NA_PIVOT;
      const hLeft = hasCup ? pivotHighs[1] : NA_PIVOT;
      const lHandle = hasCup ? pivotLows[0] : NA_PIVOT;
      const lBot = hasCup ? pivotLows[1] : NA_PIVOT;
      const lRim = hasCup ? pivotLows[0] : NA_PIVOT;
      const lLeft = hasCup ? pivotLows[1] : NA_PIVOT;
      const hHandle = hasCup ? pivotHighs[0] : NA_PIVOT;
      const hTop = hasCup ? pivotHighs[1] : NA_PIVOT;
      const cupHStd = nz(hRim.p) - nz(lBot.p);
      const cupHInv = nz(hTop.p) - nz(lRim.p);
      const bCup = breakIdx(hRim.i, hRim.p, bi, hRim.p, true);
      const bInv = breakIdx(lRim.i, lRim.p, bi, lRim.p, false);
      const naCup = neckAtBreak(hLeft.i, hLeft.p, hRim.i, hRim.p, nz(bCup));
      const naInv = neckAtBreak(lLeft.i, lLeft.p, lRim.i, lRim.p, nz(bInv));
      const epCup = entryPrice(bCup);
      const epInv = entryPrice(bInv);
      const tpCup = naCup + cupHStd;
      const tpInv = naInv - cupHInv;
      const spCup = slPat(lHandle.p, true, epCup, tpCup);
      const spInv = slPat(hHandle.p, false, epInv, tpInv);
      const valCup = validate(bCup, epCup, spCup, tpCup);
      const valInv = validate(bInv, epInv, spInv, tpInv);
      if (hasCup && gt(lHandle.i, hRim.i) && gt(hRim.i, lBot.i) && gt(lBot.i, hLeft.i)) {
        if (isNear(hRim.p, hLeft.p, symTol) && gt(lHandle.p, lBot.p) && lt(lHandle.p, hRim.p)) {
          if (isValidSize(cupHStd, close[bi]) && !na(bCup) && !na(epCup) && valCup && cfg.show_cup_std) {
            res2 = pattern(
              "Cup & Handle",
              true,
              epCup,
              spCup,
              tpCup,
              hLeft.i,
              bCup,
              [hLeft.i, hLeft.p, bCup, naCup, hLeft.i, lBot.p, bCup, lHandle.p, hLeft.i, hRim.p, bCup, naCup]
            );
          }
        }
      }
      if (!res2.detected && hasCup && gt(hHandle.i, lRim.i) && gt(lRim.i, hTop.i) && gt(hTop.i, lLeft.i)) {
        if (isNear(lRim.p, lLeft.p, symTol) && lt(hHandle.p, hTop.p) && gt(hHandle.p, lRim.p)) {
          if (isValidSize(cupHInv, close[bi]) && !na(bInv) && !na(epInv) && valInv && cfg.show_cup_inv) {
            res2 = pattern(
              "Inv Cup & Handle",
              false,
              epInv,
              spInv,
              tpInv,
              lLeft.i,
              bInv,
              [lLeft.i, hTop.p, bInv, hHandle.p, lLeft.i, lLeft.p, bInv, naInv, NaN, NaN, NaN, NaN, lLeft.i, lRim.p, bInv, naInv]
            );
          }
        }
      }
      return res2;
    };
    const pairs = () => {
      const has = pivotHighs.length >= 2 && pivotLows.length >= 2;
      const h1 = has ? pivotHighs[0] : NA_PIVOT;
      const h2 = has ? pivotHighs[1] : NA_PIVOT;
      const l1 = has ? pivotLows[0] : NA_PIVOT;
      const l2 = has ? pivotLows[1] : NA_PIVOT;
      const slopeU = eq(h1.i, h2.i) ? 0 : (nz(h1.p) - nz(h2.p)) / Math.max(1, h1.i - h2.i);
      const slopeL = eq(l1.i, l2.i) ? 0 : (nz(l1.p) - nz(l2.p)) / Math.max(1, l1.i - l2.i);
      const up = (x) => project(h2.i, h2.p, h1.i, h1.p, x);
      const dn = (x) => project(l2.i, l2.p, l1.i, l1.p, x);
      return { has, h1, h2, l1, l2, slopeU, slopeL, up, dn };
    };
    const setLines = (res2, q, fromPivots) => {
      const sb = Math.min(q.h2.i, q.l2.i);
      const b = res2.breakout_idx;
      const ubs = q.up(b);
      const lbs = q.dn(b);
      const uss = q.up(sb);
      const lss = q.dn(sb);
      res2.fux1 = fromPivots ? q.h2.i : sb;
      res2.fuy1 = fromPivots ? q.h2.p : uss;
      res2.fux2 = b;
      res2.fuy2 = ubs;
      res2.flx1 = fromPivots ? q.l2.i : sb;
      res2.fly1 = fromPivots ? q.l2.p : lss;
      res2.flx2 = b;
      res2.fly2 = lbs;
      res2.lux1 = sb;
      res2.luy1 = uss;
      res2.lux2 = b;
      res2.luy2 = ubs;
      res2.llx1 = sb;
      res2.lly1 = lss;
      res2.llx2 = b;
      res2.lly2 = lbs;
    };
    const candH = H(lbLeft);
    const candL = L(lbLeft);
    let validH = true;
    let validL = true;
    for (let k = 1; k <= lbLeft * 2; k++) {
      if (k !== lbLeft && ge(H(k), candH))
        validH = false;
      if (k !== lbLeft && le(L(k), candL))
        validL = false;
    }
    const ph = validH ? candH : NaN;
    const pl = validL ? candL : NaN;
    if (!na(ph)) {
      pivotHighs.unshift({ p: ph, i: bi - lbRight });
      if (pivotHighs.length > maxPiv)
        pivotHighs.pop();
    }
    if (!na(pl)) {
      pivotLows.unshift({ p: pl, i: bi - lbRight });
      if (pivotLows.length > maxPiv)
        pivotLows.pop();
    }
    const hasPivots = pivotHighs.length >= 2 && pivotLows.length >= 2;
    const qf = pairs();
    const startBar = Math.min(nz(qf.h2.i), nz(qf.l2.i));
    const poleLen = Math.min(200, bi - startBar + 1);
    const poleMove = poleHigh(high[bi], poleLen, bi) - poleLow(low[bi], poleLen, bi);
    const detectFlagPennant = () => {
      let res2 = EMPTY;
      const q = qf;
      const parallel = isNear(q.slopeU, q.slopeL, 0.2);
      const bBull = breakIdx(q.h2.i, q.h2.p, q.h1.i, q.h1.p, true);
      const bBear = breakIdx(q.l2.i, q.l2.p, q.l1.i, q.l1.p, false);
      const ubBull = q.up(nz(bBull));
      const lbBull = q.dn(nz(bBull));
      const ubBear = q.up(nz(bBear));
      const lbBear = q.dn(nz(bBear));
      const epBull = entryPrice(bBull);
      const epBear = entryPrice(bBear);
      const tpBull = ubBull + poleMove;
      const tpBear = lbBear - poleMove;
      const spBull = slPat(lbBull, true, epBull, tpBull);
      const spBear = slPat(ubBear, false, epBear, tpBear);
      const valBull = validate(bBull, epBull, spBull, tpBull);
      const valBear = validate(bBear, epBear, spBear, tpBear);
      if (q.has && gt(poleMove, atrV * 3)) {
        if (lt(q.slopeU, 0) && lt(q.slopeL, 0)) {
          if (!na(bBull) && !na(epBull) && valBull && (parallel && cfg.show_flag_bull || !parallel && cfg.show_pennant_bull)) {
            res2 = pattern(parallel ? "Bullish Flag" : "Bullish Pennant", true, epBull, spBull, tpBull, q.h2.i, bBull);
          }
        } else if (gt(q.slopeU, 0) && gt(q.slopeL, 0)) {
          if (!na(bBear) && !na(epBear) && valBear && (parallel && cfg.show_flag_bear || !parallel && cfg.show_pennant_bear)) {
            res2 = pattern(parallel ? "Bearish Flag" : "Bearish Pennant", false, epBear, spBear, tpBear, q.h2.i, bBear);
          }
        }
      }
      if (res2.detected)
        setLines(res2, q, false);
      return res2;
    };
    const detectWedge = () => {
      let res2 = EMPTY;
      const q = pairs();
      const heightNow = q.up(bi) - q.dn(bi);
      const bFall = breakIdx(q.h2.i, q.h2.p, q.h1.i, q.h1.p, true);
      const bRise = breakIdx(q.l2.i, q.l2.p, q.l1.i, q.l1.p, false);
      const lbFall = q.dn(nz(bFall));
      const ubRise = q.up(nz(bRise));
      const epFall = entryPrice(bFall);
      const epRise = entryPrice(bRise);
      const tpFall = nz(q.h2.p);
      const tpRise = nz(q.l2.p);
      const spFall = slPat(lbFall, true, epFall, tpFall);
      const spRise = slPat(ubRise, false, epRise, tpRise);
      const valFall = validate(bFall, epFall, spFall, tpFall);
      const valRise = validate(bRise, epRise, spRise, tpRise);
      if (q.has && gt(heightNow, 0)) {
        if (lt(q.slopeU, 0) && lt(q.slopeL, 0) && lt(q.slopeL, q.slopeU)) {
          if (!na(bFall) && !na(epFall) && valFall && cfg.show_wedge_fall) {
            res2 = pattern("Falling Wedge", true, epFall, spFall, tpFall, q.h2.i, bFall);
          }
        } else if (gt(q.slopeU, 0) && gt(q.slopeL, 0) && gt(q.slopeL, q.slopeU)) {
          if (!na(bRise) && !na(epRise) && valRise && cfg.show_wedge_rise) {
            res2 = pattern("Rising Wedge", false, epRise, spRise, tpRise, q.h2.i, bRise);
          }
        }
      }
      if (res2.detected)
        setLines(res2, q, true);
      return res2;
    };
    const detectTriangles = () => {
      let res2 = EMPTY;
      const q = pairs();
      const startTri = Math.min(nz(q.h2.i), nz(q.l2.i));
      const baseHeight = Math.abs(q.up(startTri) - q.dn(startTri));
      const flatTol = close[bi] * 5e-4;
      const converging = gt(q.up(bi), q.dn(bi));
      const bBull = breakIdx(q.h2.i, q.h2.p, q.h1.i, q.h1.p, true);
      const bBear = breakIdx(q.l2.i, q.l2.p, q.l1.i, q.l1.p, false);
      const ubBull = q.up(nz(bBull));
      const lbBull = q.dn(nz(bBull));
      const ubBear = q.up(nz(bBear));
      const lbBear = q.dn(nz(bBear));
      const epBull = entryPrice(bBull);
      const epBear = entryPrice(bBear);
      const tpBull = ubBull + baseHeight;
      const tpBear = lbBear - baseHeight;
      const spBull = slPat(lbBull, true, epBull, tpBull);
      const spBear = slPat(ubBear, false, epBear, tpBear);
      const valBull = validate(bBull, epBull, spBull, tpBull);
      const valBear = validate(bBear, epBear, spBear, tpBear);
      if (q.has && converging && isValidSize(baseHeight, close[bi])) {
        if (lt(q.slopeU, 0) && gt(q.slopeL, 0) || lt(Math.abs(q.slopeU), flatTol) && gt(q.slopeL, 0)) {
          if (!na(bBull) && !na(epBull) && valBull && cfg.show_tri_gen) {
            const asc = lt(Math.abs(q.slopeU), flatTol);
            res2 = pattern(asc ? "Ascending Triangle" : "Symmetrical Triangle", true, epBull, spBull, tpBull, q.h2.i, bBull);
          }
        }
        if (!res2.detected && (lt(q.slopeU, 0) && gt(q.slopeL, 0) || lt(q.slopeU, 0) && lt(Math.abs(q.slopeL), flatTol))) {
          if (!na(bBear) && !na(epBear) && valBear && cfg.show_tri_gen) {
            const desc = lt(Math.abs(q.slopeL), flatTol);
            res2 = pattern(desc ? "Descending Triangle" : "Symmetrical Triangle", false, epBear, spBear, tpBear, q.h2.i, bBear);
          }
        }
      }
      if (res2.detected)
        setLines(res2, q, true);
      return res2;
    };
    const detectRectangles = () => {
      let res2 = EMPTY;
      const q = pairs();
      const flatTolR = atrV * 0.05;
      const isFlat = lt(Math.abs(q.slopeU), flatTolR) && lt(Math.abs(q.slopeL), flatTolR);
      const startRect = Math.min(nz(q.h2.i), nz(q.l2.i));
      const avgTop = (nz(q.h1.p) + nz(q.h2.p)) / 2;
      const avgBot = (nz(q.l1.p) + nz(q.l2.p)) / 2;
      const height = avgTop - avgBot;
      const bBull = breakIdx(startRect, avgTop, bi, avgTop, true);
      const bBear = breakIdx(startRect, avgBot, bi, avgBot, false);
      const epBull = entryPrice(bBull);
      const epBear = entryPrice(bBear);
      const tpBull = avgTop + height;
      const tpBear = avgBot - height;
      const spBull = slPat(avgBot, true, epBull, tpBull);
      const spBear = slPat(avgTop, false, epBear, tpBear);
      const valBull = validate(bBull, epBull, spBull, tpBull);
      const valBear = validate(bBear, epBear, spBear, tpBear);
      if (q.has && isFlat && isNear(q.slopeU, q.slopeL, 0.5) && isValidSize(height, close[bi])) {
        if (!na(bBull) && !na(epBull) && valBull && cfg.show_rect_gen) {
          res2 = pattern(
            "Rectangle",
            true,
            epBull,
            spBull,
            tpBull,
            q.h2.i,
            bBull,
            [startRect, avgTop, bBull, avgTop, startRect, avgBot, bBull, avgBot]
          );
        }
        if (!res2.detected && !na(bBear) && !na(epBear) && valBear && cfg.show_rect_gen) {
          res2 = pattern(
            "Rectangle",
            false,
            epBear,
            spBear,
            tpBear,
            q.h2.i,
            bBear,
            [startRect, avgTop, bBear, avgTop, startRect, avgBot, bBear, avgBot]
          );
        }
      }
      if (res2.detected) {
        const sb = Math.min(q.h2.i, q.l2.i);
        const b = res2.breakout_idx;
        res2.lux1 = sb;
        res2.luy1 = avgTop;
        res2.lux2 = b;
        res2.luy2 = avgTop;
        res2.llx1 = sb;
        res2.lly1 = avgBot;
        res2.llx2 = b;
        res2.lly2 = avgBot;
      }
      return res2;
    };
    let res = EMPTY;
    if (bi > 600 && hasPivots) {
      const rDbl = detectDouble();
      const rTri = detectTriple();
      const rHs = detectHS();
      const rFp = detectFlagPennant();
      const rWdg = detectWedge();
      const rTrng = detectTriangles();
      const rRect = detectRectangles();
      const rCup = detectCupHandle();
      if ((cfg.show_dt_top || cfg.show_dt_bot) && !res.detected && rDbl.detected)
        res = rDbl;
      if ((cfg.show_tt_top || cfg.show_tt_bot) && !res.detected && rTri.detected)
        res = rTri;
      if ((cfg.show_hs_std || cfg.show_hs_inv) && !res.detected && rHs.detected)
        res = rHs;
      if ((cfg.show_flag_bull || cfg.show_flag_bear || cfg.show_pennant_bull || cfg.show_pennant_bear) && !res.detected && rFp.detected)
        res = rFp;
      if ((cfg.show_wedge_rise || cfg.show_wedge_fall) && !res.detected && rWdg.detected)
        res = rWdg;
      if (cfg.show_tri_gen && !res.detected && rTrng.detected)
        res = rTrng;
      if (cfg.show_rect_gen && !res.detected && rRect.detected)
        res = rRect;
      if ((cfg.show_cup_std || cfg.show_cup_inv) && !res.detected && rCup.detected)
        res = rCup;
    }
    const confirmed = bi < n - 1 || lastConfirmed;
    const isNew = res.detected && confirmed && (na(frozenStart) || gt(Math.abs(res.start_idx - frozenStart), cooldown));
    if (isNew && cfg.rr_dyn_en && !na(res.entryPrice) && !na(res.stopPrice)) {
      const risk = Math.abs(res.entryPrice - res.stopPrice);
      res.targetPrice = res.isBullish ? res.entryPrice + risk * cfg.rr_dyn_mult : res.entryPrice - risk * cfg.rr_dyn_mult;
    }
    if (isNew) {
      const cur = { lns: [], lbls: [] };
      frozenStart = res.start_idx;
      dashPatName = res.name;
      dashPatBull = res.isBullish;
      dashLastBar = bi;
      dashEntry = res.entryPrice;
      dashStop = res.stopPrice;
      dashTarget = res.targetPrice;
      const col = res.isBullish ? cfg.col_bull : cfg.col_bear;
      const txt = res.name;
      if (!na(res.fux1) && !na(res.fuy1) && !na(res.fux2) && !na(res.fuy2)) {
        const top = line.new(res.fux1, res.fuy1, res.fux2, res.fuy2, "bar_index", void 0, String(color.new(col, 100)), void 0, 1);
        const bot = line.new(res.flx1, res.fly1, res.flx2, res.fly2, "bar_index", void 0, String(color.new(col, 100)), void 0, 1);
        linefill.new(top, bot, String(color.new(col, cfg.fill_transp)));
        cur.lns.push(top, bot);
      }
      const ext = cfg.extend_lines ? "right" : void 0;
      if (!na(res.lux1))
        cur.lns.push(line.new(res.lux1, res.luy1, res.lux2, res.luy2, "bar_index", ext, col, void 0, 2));
      if (!na(res.llx1))
        cur.lns.push(line.new(res.llx1, res.lly1, res.llx2, res.lly2, "bar_index", ext, col, void 0, 2));
      if (!na(res.start_idx) && !na(res.breakout_idx)) {
        const cx = (res.start_idx + res.breakout_idx) / 2;
        const uy = !na(res.lux1) ? project(res.lux1, res.luy1, res.lux2, res.luy2, cx) : !na(res.fux1) ? project(res.fux1, res.fuy1, res.fux2, res.fuy2, cx) : NaN;
        const ly = !na(res.llx1) ? project(res.llx1, res.lly1, res.llx2, res.lly2, cx) : !na(res.flx1) ? project(res.flx1, res.fly1, res.flx2, res.fly2, cx) : NaN;
        const cy = !na(uy) && !na(ly) ? (uy + ly) / 2 : !na(uy) ? uy : ly;
        if (!na(cy)) {
          cur.lbls.push(label.new(cx, cy, txt, "bar_index", "price", String(color.rgb(0, 0, 0, 0)), "label_center", "#FFFFFF", lblSize));
        }
      }
      if (cfg.alert_en && !na(res.entryPrice) && !na(res.targetPrice) && !na(res.stopPrice)) {
        const json = "{" + str.format(
          '"ticker":"{0}","pattern":"{1}","bias":"{2}","entry":{3},"tp":{4},"sl":{5}',
          tickerid,
          txt,
          res.isBullish ? "bull" : "bear",
          fmt(res.entryPrice),
          fmt(res.targetPrice),
          fmt(res.stopPrice)
        ) + "}";
        alertCalls.push({ time: bars[bi].time, message: json, freq: "once_per_bar_close" });
      }
      if (cfg.show_tgt && !na(res.breakout_idx) && !na(res.entryPrice) && !na(res.stopPrice) && !na(res.targetPrice)) {
        const offs = bi - res.breakout_idx;
        if (offs >= 1) {
          const x1 = res.breakout_idx;
          const x2 = x1 + 50;
          const lx = x2 + 1;
          const ep = res.entryPrice;
          const cost = slipCost + ep * (cfg.commission_pct / 100) * 2;
          const risk = Math.abs(ep - res.stopPrice);
          const reward = Math.max(0, Math.abs(res.targetPrice - ep) - cost);
          const rr = eq(risk, 0) ? 0 : reward / risk;
          const rrStr = str.tostring(rr, "#.##");
          cur.lns.push(
            line.new(x1, ep, x2, ep, "bar_index", void 0, cfg.col_entry, "dashed", 1),
            line.new(x1, res.stopPrice, x2, res.stopPrice, "bar_index", void 0, cfg.col_stop, "dashed", 1),
            line.new(x1, res.targetPrice, x2, res.targetPrice, "bar_index", void 0, cfg.col_target, "dashed", 1)
          );
          cur.lbls.push(
            label.new(lx, ep, `\u25B6 [${txt}] Entry  ${fmt(ep)}`, "bar_index", "price", String(color.new(cfg.col_entry, 70)), "label_left", cfg.col_entry, lblSize),
            label.new(lx, res.stopPrice, `\u25B6 [${txt}] Stop   ${fmt(res.stopPrice)}`, "bar_index", "price", String(color.new(cfg.col_stop, 70)), "label_left", cfg.col_stop, lblSize),
            label.new(lx, res.targetPrice, `\u25B6 [${txt}] Target ${fmt(res.targetPrice)}   R:R ${rrStr}`, "bar_index", "price", String(color.new(cfg.col_target, 70)), "label_left", cfg.col_target, lblSize)
          );
        }
      }
      patHistory.push(cur);
      while (patHistory.length > cfg.max_patterns) {
        const old = patHistory.shift();
        for (const l of old.lns)
          line.delete(l);
        for (const l of old.lbls)
          label.delete(l);
      }
    }
    if (dashCells) {
      const hdrBg = String(color.rgb(30, 30, 45, 10));
      const altBg = String(color.rgb(20, 20, 25, 10));
      dashCells.forEach(([left, right, rightCol], row) => {
        const bg = row === 0 ? hdrBg : row % 2 === 1 ? altBg : cfg.dash_bg_color;
        table.cell(dash, 0, row, left, void 0, void 0, cfg.dash_txt_color, "left", void 0, "small", bg, void 0, "monospace");
        table.cell(dash, 1, row, right, void 0, void 0, rightCol, "right", void 0, "small", bg, void 0, "monospace");
      });
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s"),
    alertCalls
  };
}
var AutoPatternDetectorTargets = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  hasAlertFunction
};
export {
  AutoPatternDetectorTargets,
  calculate,
  defaultInputs,
  drawingKinds,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
