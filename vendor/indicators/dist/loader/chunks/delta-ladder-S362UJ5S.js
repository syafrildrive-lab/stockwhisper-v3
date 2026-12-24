import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  backgroundColorOf,
  symbolBarsOf,
  tickeridOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/delta-ladder.ts
import {
  str,
  color,
  matrix,
  timeframe,
  time as pineTime,
  box,
  label,
  line,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  classix: "Classic",
  userTF: "1",
  barDiv: 10,
  showDelt: true,
  total: false,
  boxMerge: false,
  hide: false,
  assume: false,
  lastBar: false,
  blackBox: false,
  textSize: "Auto",
  textSize2: "Tiny",
  fnt: "Default",
  c: "#26c6da",
  c1: "#FF5252",
  c2: "rgba(148, 139, 57, 1)",
  c3: "#26c6da",
  c4: "#FF5252"
};
var SIZES = ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"];
var ASSUME_TIP = "When This Setting Is Selected, the Script Will Not Record \u201C0\u201D Buy Volume or \u201C0\u201D Sell Volume at a Level Where Green Bars \n                                         Formed and No Red Bars Formed, or Where Only Red Bars Formed and No Green Bars Formed. If a Level Were Recorded With All \u201CBuy Volume\u201D - \n                                         The Script Will Assume 40% Of the Buy Volume Was Sell Volume. Vice Versa for a Level Where Only \u201CSell Volume\u201D Was Recorded \n                                         - The Script Will Assume 40% Of the \u201CSell Volume\u201D Was \u201CBuy Volume\u201D. This Assumption May or May Not Help the Indicator \n                                         Better Replicate Volume Delta Indicators on Other Charting Platforms. \n                                         If You Do Not Want to Adhere to This Assumption - Simply Deselect This Setting";
var inputConfig = [
  { id: "classix", type: "string", title: "Data Display Method", defval: "Classic", options: ["Classic", "Pure Ladder", "On Bar"] },
  { id: "userTF", type: "timeframe", title: "Lower TF For Delta Calculation", defval: "1" },
  { id: "barDiv", type: "int", title: "Divide Bars Into How Many Rows ?", defval: 10, min: 4, max: 499, group: "Rows Per Bar" },
  { id: "showDelt", type: "bool", title: "Show Delta Values", defval: true, group: "Aesthetics 1", inline: "1" },
  { id: "total", type: "bool", title: "Delta Total Above Bar", defval: false, group: "Aesthetics 1", inline: "1" },
  { id: "boxMerge", type: "bool", title: "Merge Delta Boxes", defval: false, group: "Aesthetics 1", inline: "2" },
  { id: "hide", type: "bool", title: "Hide Total Delta Labels", defval: false, group: "Aesthetics 1", inline: "2" },
  { id: "assume", type: "bool", title: "Use Volume Assumption", defval: false, group: "Volume Assumption", tooltip: ASSUME_TIP },
  { id: "lastBar", type: "bool", title: "Last Bar Calculation Only", defval: false, group: "Calculate on Last Bar Only" },
  { id: "blackBox", type: "bool", title: "Black Background", defval: false, group: "Aesthetics 2 " },
  { id: "textSize", type: "string", title: "Delta Box Text Size", defval: "Auto", options: SIZES, group: "Aesthetics 2 " },
  { id: "textSize2", type: "string", title: "Total Delta Text Size", defval: "Tiny", options: SIZES, group: "Aesthetics 2 " },
  { id: "fnt", type: "string", title: "Font Type", defval: "Default", options: ["Default", "Monospace"], group: "Aesthetics 2 " },
  { id: "c", type: "color", title: 'Delta "Up" Color', defval: "#26c6da", group: "Colors", inline: "2" },
  { id: "c1", type: "color", title: 'Delta "Down" Color', defval: "#FF5252", group: "Colors", inline: "3" },
  { id: "c2", type: "color", title: 'General "POC" Color', defval: "rgba(148, 139, 57, 1)", group: "Colors", inline: "3" },
  { id: "c3", type: "color", title: 'Candle "Up" Color', defval: "#26c6da", group: "Colors", inline: "2" },
  { id: "c4", type: "color", title: 'Candle "Down" Color', defval: "#FF5252", group: "Colors", inline: "4" }
];
var plotConfig = [];
var barColorConfig = [{ id: "bgcolor0", kind: "bgcolor", title: "Background Color" }];
var drawingKinds = ["line", "label", "box"];
var metadata = {
  title: "Delta Ladder [Kioseff Trading]",
  shortTitle: "Delta Ladder [Kioseff Trading]",
  overlay: true
};
var MAX_OBJECTS = 500;
var CALC_BARS = 1e3;
var BG_OFFSET = 20;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function pineRange(a, b) {
  const out = [];
  if (isNaN(a) || isNaN(b))
    return out;
  if (a <= b)
    for (let i = a; i <= b; i++)
      out.push(i);
  else
    for (let i = a; i >= b; i--)
      out.push(i);
  return out;
}
function lowerTimeframeRequested(ltf, chartTf) {
  return ltf !== "" && timeframe.in_seconds(ltf) !== timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = chartTimeframe([], chart);
  if (tf === "" || !lowerTimeframeRequested(cfg.userTF, tf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: cfg.userTF }];
}
var sizeOf = (s) => s.toLowerCase();
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const barDiv = Math.trunc(cfg.barDiv);
  const { c, c1, c2, c3, c4 } = cfg;
  const classix = cfg.classix;
  const fonT = cfg.fnt === "Monospace" ? "monospace" : "default";
  const sz = sizeOf(cfg.textSize);
  const sz2 = sizeOf(cfg.textSize2);
  const bg = backgroundColorOf(chart);
  const tz = timezoneOf(chart);
  const interval = barInterval(bars);
  const toMs = chart?.timeUnit === "ms" || n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const start = Math.max(0, n - CALC_BARS);
  const empty = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: [],
    labels: [],
    lines: [],
    bgColors: []
  };
  if (n === 0)
    return empty;
  const bgColors = [];
  if (cfg.blackBox) {
    for (let i = start; i < n; i++)
      bgColors.push({ id: "bgcolor0", time: barTime(bars, i + BG_OFFSET, interval), color: "#000000" });
  }
  const chartTf = chartTimeframe(bars, chart) || "1D";
  if (cfg.userTF !== "" && timeframe.in_seconds(cfg.userTF) > timeframe.in_seconds(chartTf)) {
    throw new Error(`The lower timeframe "${cfg.userTF}" is above the chart timeframe "${chartTf}"`);
  }
  let ltfBars;
  let range;
  if (lowerTimeframeRequested(cfg.userTF, chartTf)) {
    [ltfBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: cfg.userTF }], chart);
    const ranges = securityLowerTf(
      bars,
      ltfBars,
      cfg.userTF,
      otherSymbolChart(bars, chart),
      { other: { timezone: chart?.timezone, session: chart?.session } }
    );
    range = (i) => ranges[i];
  } else {
    ltfBars = bars;
    range = (i) => [i, i + 1];
  }
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  const last = n - 1;
  const R = Math.round(500 / barDiv);
  let firstBar = Math.round(1e8);
  const matrixPlace = [];
  const matrixLevels = [];
  const hi = (k) => last - k >= 0 ? bars[last - k].high : NaN;
  const lo = (k) => last - k >= 0 ? bars[last - k].low : NaN;
  const op = (k) => last - k >= 0 ? bars[last - k].open : NaN;
  const cl = (k) => last - k >= 0 ? bars[last - k].close : NaN;
  for (let i = start; i < n; i++) {
    setDrawingBar(i, i === last);
    const b = bars[i];
    const [from, to] = range(i);
    const size = to - from;
    if (i === last - R && last - i <= R)
      firstBar = i;
    const div = (b.high - b.low) / barDiv;
    const levelsCount = [];
    const lettersBoxClassic = [];
    if (size > 0 && i >= firstBar) {
      for (let x = 0; x <= barDiv - 1; x++)
        levelsCount.push(b.low + x * div);
      levelsCount.sort((p, q) => p - q);
      for (const lv of levelsCount) {
        lettersBoxClassic.push(box.new(
          i,
          lv + div,
          i + 1,
          lv,
          "transparent",
          1,
          "solid",
          "none",
          "bar_index",
          String(color.new(color.white, 100)),
          "",
          sz,
          cfg.showDelt ? color.white : "#ffffff00",
          "center",
          void 0,
          void 0,
          fonT
        ));
      }
    }
    const L = levelsCount.length;
    const volCount = Array.from({ length: L }, () => [0, 0]);
    if (L > 1) {
      const sign = (k) => {
        const prev = k > 0 ? ltfBars[k - 1].close : NaN;
        return Math.sign(ltfBars[k].close - prev);
      };
      const boxTrack2 = new Array(size).fill(0);
      for (let nx = 0; nx < size; nx++) {
        const lb = ltfBars[from + nx];
        for (let x = 0; x < L; x++) {
          if (le(levelsCount[x], lb.high) && ge(levelsCount[x], lb.low))
            boxTrack2[nx] += 1;
        }
      }
      if (boxTrack2.reduce((s, v) => s + v, 0) > 0) {
        for (let x = 0; x < L; x++) {
          for (let nx = 0; nx < size; nx++) {
            const lb = ltfBars[from + nx];
            if (boxTrack2[nx] !== 0 && le(levelsCount[x], lb.high) && ge(levelsCount[x], lb.low)) {
              const s = sign(from + nx);
              if (s === 1)
                volCount[x][0] += (lb.volume ?? NaN) / boxTrack2[nx];
              else if (s === -1)
                volCount[x][1] += (lb.volume ?? NaN) / boxTrack2[nx];
            }
          }
        }
      }
      for (let r = 1; r < L; r++) {
        for (let x = 0; x < size; x++) {
          const lb = ltfBars[from + x];
          if (lt(lb.high, levelsCount[r]) && gt(lb.low, levelsCount[r - 1])) {
            const s = sign(from + x);
            if (s === 1)
              volCount[r - 1][0] += lb.volume ?? NaN;
            else if (s === -1)
              volCount[r - 1][1] += lb.volume ?? NaN;
          }
        }
      }
      for (let x = 0; x < size; x++) {
        const lb = ltfBars[from + x];
        if (gt(lb.low, levelsCount[L - 1])) {
          const s = sign(from + x);
          if (s === 1)
            volCount[L - 1][0] += lb.volume ?? NaN;
          else if (s === -1)
            volCount[L - 1][1] += lb.volume ?? NaN;
        }
      }
    }
    if (lettersBoxClassic.length > 1 && cfg.assume) {
      for (let r = 0; r < lettersBoxClassic.length; r++) {
        const [up, dn] = volCount[r];
        if (eq(up, 0) && gt(dn, 0)) {
          volCount[r] = [dn * 0.4, dn * 0.6];
        } else if (gt(up, 0) && eq(dn, 0)) {
          volCount[r] = [up * 0.6, up * 0.4];
        }
      }
    }
    if (L > 0) {
      const place = new Array(barDiv).fill(NaN);
      const lvls = new Array(barDiv).fill(NaN);
      for (let r = 0; r < L; r++) {
        place[r] = volCount[r][0] - volCount[r][1];
        lvls[r] = levelsCount[r];
      }
      matrixPlace.push(place);
      matrixLevels.push(lvls);
    }
    for (const bx of lettersBoxClassic)
      box.delete(bx);
    if (i !== last)
      continue;
    if (cfg.lastBar)
      for (const bx of box.all())
        box.delete(bx);
    const pure = classix === "Pure Ladder";
    const n1 = pure ? 1 : 13;
    const n2 = pure ? 1 : 5;
    const nLevel = [pure ? i : i + n1];
    const nLevel2 = [pure ? i : i + n2, i - n2];
    nLevel.push(i - n1);
    for (const k of pineRange(2, R)) {
      nLevel.push(nLevel[k - 1] - n1);
      nLevel2.push(nLevel[k - 1] - n2);
    }
    const rowsPlace = matrixPlace.length;
    const matrixFin = [];
    const matrixLevelsFin = [];
    for (const k of pineRange(Math.max(rowsPlace - 1, 0), Math.max(rowsPlace - R, 0))) {
      if (k >= rowsPlace)
        throw new Error(`Error on bar ${i}: Row index ${k} is out of bounds, the number of rows is ${rowsPlace}.`);
      matrixFin.push([...matrixPlace[k]]);
      matrixLevelsFin.push([...matrixLevels[k]]);
    }
    const rows = matrixFin.length;
    const finBox = [];
    const finBoxFloat = [];
    const finBoxFloat2 = new Array(rows).fill(0);
    const MAX = matrix.new_matrix(rows, barDiv, NaN);
    const MIN = matrix.new_matrix(rows, barDiv, NaN);
    for (let r = rows - 1; r >= 0; r--) {
      for (let x = barDiv - 1; x >= 0; x--) {
        const v = matrixFin[r][x];
        const s = Math.sign(v);
        let txt = "";
        if (s === 0 || s === 1) {
          txt = "+";
          matrix.set(MAX, r, x, v);
        } else {
          matrix.set(MIN, r, x, v);
        }
        const calc = (hi(r) - lo(r)) / barDiv;
        const x3 = ge(v, 0);
        let x1 = 0;
        let x2 = 0;
        if (classix === "Classic") {
          if (r === 0) {
            x1 = x3 ? 4 : 2;
            x2 = x3 ? 10 : 8;
          } else {
            x1 = x3 ? 10 : 8;
            x2 = x3 ? 4 : 2;
          }
        } else if (classix === "On Bar") {
          if (r === 0) {
            x1 = x3 ? 0 : -5;
            x2 = x3 ? 5 : 0;
          } else {
            x1 = x3 ? 5 : 0;
            x2 = x3 ? 0 : -5;
          }
        } else {
          x1 = 0;
          x2 = 1;
        }
        finBox.push(box.new(
          nLevel[r] + x1,
          matrixLevelsFin[r][x] + calc,
          nLevel2[r] + x2,
          matrixLevelsFin[r][x],
          cfg.boxMerge ? "transparent" : bg,
          1,
          "solid",
          "none",
          "bar_index",
          "#FFEB3B",
          txt + str.tostring(v, "###,###.00"),
          sz,
          cfg.showDelt ? color.white : "#ffffff00"
        ));
        finBoxFloat.push(v);
        finBoxFloat2[r] = finBoxFloat2[r] + v;
      }
    }
    let x7 = Math.round(1e8);
    const value = [];
    const nz = (v) => isNaN(v) ? 0 : v;
    for (let r = rows - 1; r >= 0; r--) {
      const subUp = matrix.submatrix(MAX, r, r + 1, 0, barDiv);
      const subDn = matrix.submatrix(MIN, r, r + 1, 0, barDiv);
      const row = [nz(matrix.max(subUp)), nz(matrix.min(subUp)), nz(matrix.min(subDn)), nz(matrix.max(subDn))];
      for (let x = 0; x < barDiv; x++) {
        value.push(row);
        x7 = Math.round(Math.min(x7, matrixLevelsFin[r][x] * 0.995));
      }
    }
    let iTrack = 0;
    for (let k = 0; k < finBox.length; k++) {
      const v = finBoxFloat[k];
      const [v0, v1, v2, v3] = value[k];
      if (ge(v, 0)) {
        box.set_bgcolor(finBox[k], ne(v0, v1) ? color.from_gradient(v, v1, v0, color.new(c, 90), color.new(c, 10)) : String(color.new(c, 10)));
        if (ge(v0, Math.abs(v2)) && ne(iTrack, v) && eq(v, v0)) {
          box.set_border_color(finBox[k], c2);
          iTrack = v;
        }
      } else {
        box.set_bgcolor(finBox[k], ne(v2, v3) ? color.from_gradient(v, v2, v3, color.new(c1, 10), color.new(c1, 90)) : String(color.new(c1, 10)));
        if (ge(Math.abs(v2), v0) && ne(iTrack, v) && eq(v, v2)) {
          box.set_border_color(finBox[k], c2);
          iTrack = v;
        }
      }
    }
    const finalBox = [];
    if (!cfg.hide) {
      const intraday = timeframe.info(chartTf).isintraday;
      const tNow = b.time * toMs;
      for (let r = rows - 1; r >= 0; r--) {
        const tr = last - r >= 0 ? bars[last - r].time * toMs : NaN;
        const preemptive = intraday ? ` ${str.tostring(pineTime.hour(tr, tz))}:${str.tostring(pineTime.minute(tr, tz))}` : "";
        const s = Math.sign(finBoxFloat2[r]);
        const plus = s === 0 || s === 1;
        finalBox.push(label.new(
          nLevel[r],
          !cfg.total ? x7 : hi(r) * 1.005,
          `                            ${plus ? "+" : ""}${str.tostring(finBoxFloat2[r], "###,###.00")}
                          (${str.tostring(pineTime.month(tNow, tz))}/${str.tostring(pineTime.dayofmonth(tNow, tz))})` + preemptive,
          "bar_index",
          "price",
          "#ffffff00",
          "label_center",
          plus ? c : c1,
          sz2,
          "center",
          void 0,
          fonT
        ));
      }
    }
    const priceBox = [];
    const priceLine = Array.from({ length: R }, () => [null, null]);
    if (!pure) {
      const candleBox = (left, top, right, bottom, up) => box.new(
        left,
        top,
        right,
        bottom,
        up ? c3 : c4,
        2,
        "solid",
        "none",
        "bar_index",
        String(color.new(up ? c3 : c4, 97))
      );
      priceBox.push(candleBox(i + 5, Math.max(cl(0), op(0)), i + 13, Math.min(cl(0), op(0)), gt(cl(0), op(0))));
      priceBox.push(candleBox(i - 13, Math.max(cl(1), op(1)), i - 5, Math.min(cl(1), op(1)), gt(cl(1), op(1))));
      for (const k of pineRange(2, R)) {
        const left = box.get_left(priceBox[k - 1]);
        priceBox.push(candleBox(left - 13, cl(k), left - 5, op(k), gt(cl(k), op(k))));
      }
      for (let k = 0; k < R; k++) {
        const x = Math.round((box.get_left(priceBox[k]) + box.get_right(priceBox[k])) / 2);
        const col = gt(cl(k), op(k)) ? c3 : c4;
        priceLine[k] = [
          line.new(x, hi(k), x, Math.max(op(k), cl(k)), "bar_index", "none", col, "solid", 2),
          line.new(x, lo(k), x, Math.min(op(k), cl(k)), "bar_index", "none", col, "solid", 2)
        ];
      }
    }
    if (cfg.lastBar) {
      if (finBox.length > barDiv)
        for (const bx of finBox.splice(0, finBox.length - barDiv))
          box.delete(bx);
      if (priceBox.length > 1)
        for (const bx of priceBox.splice(1))
          box.delete(bx);
      for (let k = 1; k < priceLine.length; k++) {
        for (const ln of priceLine[k])
          if (ln)
            line.delete(ln);
      }
      if (finalBox.length > 1)
        for (const lb of finalBox.splice(0, finalBox.length - 1))
          label.delete(lb);
      if (pure) {
        for (const bx of finBox) {
          box.set_left(bx, i + 1);
          box.set_left(bx, i + 2);
        }
      }
    }
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars, toMs === 1 ? "ms" : "s");
  resetDrawings();
  return {
    ...empty,
    boxes: drawn.boxes ?? [],
    labels: drawn.labels ?? [],
    lines: drawn.lines ?? [],
    bgColors
  };
}
var DeltaLadder = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig,
  drawingKinds,
  requiredSymbols
};
export {
  DeltaLadder,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
