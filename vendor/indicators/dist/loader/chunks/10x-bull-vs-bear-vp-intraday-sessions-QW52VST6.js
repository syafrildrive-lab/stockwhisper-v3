import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/10x-bull-vs-bear-vp-intraday-sessions.ts
import {
  array,
  math,
  str,
  color,
  time,
  taCore,
  line,
  label,
  box,
  polyline,
  linefill,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  barInterval
} from "oakscriptjs";
var UP = "#14D990";
var DN = "#F24968";
var defaultInputs = {
  showT1: true,
  t1: "Range 1",
  showT2: true,
  t2: "Range 2",
  showT3: true,
  t3: "Range 3 ",
  showT4: true,
  t4: "Range 4",
  showT5: false,
  t5: "Range 5",
  showT6: false,
  t6: "Range 6",
  showT7: false,
  t7: "Range 7 ",
  showT8: false,
  t8: "Range 8",
  showT9: false,
  t9: "Range 9",
  T1T: "0000-0600",
  T2T: "0600-1200",
  T3T: "1200-1800",
  T4T: "1800-0000",
  T5T: "0000-0600",
  T6T: "0600-1200",
  T7T: "1200-1800",
  T8T: "1800-0000",
  T9T: "0000-0600",
  showLI: true,
  LIT: "1D",
  upColT1: UP,
  dnColT1: DN,
  upColT2: UP,
  dnColT2: DN,
  upColT3: UP,
  dnColT3: DN,
  upColT4: UP,
  dnColT4: DN,
  upColT5: UP,
  dnColT5: DN,
  upColT6: UP,
  dnColT6: DN,
  upColT7: UP,
  dnColT7: DN,
  upColT8: UP,
  dnColT8: DN,
  upColT9: UP,
  dnColT9: DN,
  upColLI: "#00E676",
  dnColLI: "#FF5252",
  boxed: true,
  ROWS: 100,
  factor: 4,
  same: "Same Side",
  showdel: false,
  deltaRows: 20,
  deltaSz: "Tiny",
  poc: false,
  delet: false,
  poctype: "Regular POC",
  show: 10,
  wid: 2,
  generalPOCcol: "#FFEB3B",
  transp3: 25,
  valines: false,
  vacol: "#FFFFFF",
  cumu: 70,
  vashow: 20,
  deletva: false,
  transp: 90,
  transp2: 0,
  transpv: 95,
  transpv2: 70
};
var G_SHOW = "Profiles to Show";
var sessionInputs = () => {
  const d = defaultInputs;
  const out = [];
  for (let k = 1; k <= 9; k++) {
    out.push(
      { id: `showT${k}`, type: "bool", title: "", defval: d[`showT${k}`], group: G_SHOW, inline: `T${k}` },
      { id: `t${k}`, type: "string", title: "", defval: d[`t${k}`], group: G_SHOW, inline: `T${k}` }
    );
  }
  for (let k = 1; k <= 9; k++) {
    out.push({ id: `T${k}T`, type: "session", title: "", defval: d[`T${k}T`], group: G_SHOW, inline: `T${k}` });
  }
  out.push(
    { id: "showLI", type: "bool", title: "Live", defval: true, group: G_SHOW, inline: "LI" },
    { id: "LIT", type: "timeframe", title: "", defval: "1D", group: G_SHOW, inline: "LI" }
  );
  for (let k = 1; k <= 9; k++) {
    out.push(
      { id: `upColT${k}`, type: "color", title: "", defval: UP, group: G_SHOW, inline: `T${k}` },
      { id: `dnColT${k}`, type: "color", title: "", defval: DN, group: G_SHOW, inline: `T${k}` }
    );
  }
  out.push(
    { id: "upColLI", type: "color", title: "", defval: "#00E676", group: G_SHOW, inline: "LI" },
    { id: "dnColLI", type: "color", title: "", defval: "#FF5252", group: G_SHOW, inline: "LI" }
  );
  return out;
};
var inputConfig = [
  ...sessionInputs(),
  { id: "boxed", type: "bool", title: "Boxed Sessions", defval: true },
  { id: "ROWS", type: "int", title: "Profile Rows", defval: 100, min: 10, max: 2e3, step: 10, group: "Profile Settings" },
  { id: "factor", type: "float", title: "Scaling Factor", defval: 4, min: 1.1, step: 0.1, group: "Profile Settings" },
  { id: "same", type: "string", title: "VP Plot Type", defval: "Same Side", options: ["Middle", "Same Side"], group: "Profile Settings" },
  { id: "showdel", type: "bool", title: "Show Delta", defval: false, group: "Delta Settings" },
  { id: "deltaRows", type: "int", title: "Delta Rows", defval: 20, min: 5, group: "Delta Settings" },
  { id: "deltaSz", type: "string", title: "Delta Text Size", defval: "Tiny", options: ["Tiny", "Small", "Normal", "Large", "Huge"], group: "Delta Settings" },
  { id: "poc", type: "bool", title: "Show POC", defval: false, group: "POC Settings", inline: "1" },
  { id: "delet", type: "bool", title: "Delete Violated POCs", defval: false, group: "POC Settings", inline: "1" },
  { id: "poctype", type: "string", title: "POC Type", defval: "Regular POC", options: ["Bull & Bear POC", "Regular POC"], group: "POC Settings" },
  { id: "show", type: "int", title: "POCs To Show", defval: 10, min: 1, max: 500, group: "POC Settings" },
  { id: "wid", type: "int", title: "POC Width", defval: 2, group: "POC Settings" },
  { id: "generalPOCcol", type: "color", title: "Normal POC Col", defval: "#FFEB3B", group: "POC Settings" },
  { id: "transp3", type: "int", title: "POC Line Transparency", defval: 25, min: 0, max: 100, group: "POC Settings" },
  { id: "valines", type: "bool", title: "Show VA Lines", defval: false, group: "VA Settings", inline: "VA" },
  { id: "vacol", type: "color", title: "", defval: "#FFFFFF", group: "VA Settings", inline: "VA" },
  { id: "cumu", type: "float", title: "Value Area %", defval: 70, min: 5, max: 95, group: "VA Settings" },
  { id: "vashow", type: "int", title: "VA Lines To Show", defval: 20, min: 1, max: 500, group: "VA Settings" },
  { id: "deletva", type: "bool", title: "Delete Violated VA Lines", defval: false, group: "VA Settings" },
  { id: "transp", type: "int", title: "VA Pofile Fill Transparency", defval: 90, min: 0, max: 100, group: "VA Settings" },
  { id: "transp2", type: "int", title: "VA Pofile Line Transparency", defval: 0, min: 0, max: 100, group: "VA Settings" },
  { id: "transpv", type: "int", title: "NON VA Fill Transparency", defval: 95, min: 0, max: 100, group: "NON VA Settings" },
  { id: "transpv2", type: "int", title: "NON VA Line Transparency", defval: 70, min: 0, max: 100, group: "NON VA Settings" }
];
var plotConfig = [];
var metadata = {
  title: "Bull Vs. Bear Market Intraday Sessions [Kioseff Trading]",
  shortTitle: "Bull Vs. Bear Market Intraday Sessions [Kioseff Trading]",
  overlay: true
};
var LIMITS = { line: 500, label: 500, box: 500, polyline: 100 };
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (v, r = 0) => Number.isNaN(v) ? r : v;
var min2 = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
var max2 = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
var avg2 = (a, b) => (a + b) / 2;
function forTo(from, to, body) {
  if (Number.isNaN(from) || Number.isNaN(to))
    return;
  if (from <= to) {
    for (let i = from; i <= to; i++)
      if (body(i) === false)
        return;
  } else {
    for (let i = from; i >= to; i--)
      if (body(i) === false)
        return;
  }
}
var INV255 = 1 / 255;
function hslimit(h, s, v, a) {
  return [(h % 360 + 360) % 360, Math.max(0, Math.min(1, s)), Math.max(0, Math.min(1, v)), Math.max(0, Math.min(1, a))];
}
function rgbhsv(col) {
  const r = color.r(col) * INV255;
  const g = color.g(col) * INV255;
  const b = color.b(col) * INV255;
  const t = color.t(col);
  const minV = Math.min(r, Math.min(g, b));
  const maxV = Math.max(r, Math.max(g, b));
  const value = maxV;
  const chroma = maxV - minV;
  const saturation = eq(value, 0) ? 0 : chroma / value;
  const hue = eq(chroma, 0) ? 0 : eq(value, r) ? 60 * (0 + (g - b) / chroma) : eq(value, g) ? 60 * (2 + (b - r) / chroma) : 60 * (4 + (r - g) / chroma);
  return hslimit(hue, saturation, value, 1 - t / 100);
}
function percentOfDistance(signal, startVal, endVal) {
  const mx = Math.max(startVal, endVal);
  const mn = Math.min(startVal, endVal);
  const s = Math.max(mn, Math.min(mx, signal));
  const num = Math.abs(s - startVal);
  const den = Math.abs(endVal - startVal);
  return eq(num, 0) || eq(den, 0) ? 0 : num / den;
}
function hsv(h0, s0, v0, a0) {
  const [hue, saturation, value, alpha] = hslimit(h0, s0, v0, a0);
  const h = hue / 60;
  const chroma = value * saturation;
  const secondary = chroma * (1 - Math.abs(h % 2 - 1));
  const m = value - chroma;
  let red = 0;
  let green = 0;
  let blue = 0;
  if (eq(saturation, 0)) {
    red = value;
    green = value;
    blue = value;
  } else {
    switch (Math.floor(h)) {
      case 0:
        red = chroma;
        green = secondary;
        blue = 0;
        break;
      case 1:
        red = secondary;
        green = chroma;
        blue = 0;
        break;
      case 2:
        red = 0;
        green = chroma;
        blue = secondary;
        break;
      case 3:
        red = 0;
        green = secondary;
        blue = chroma;
        break;
      case 4:
        red = secondary;
        green = 0;
        blue = chroma;
        break;
      case 5:
        red = chroma;
        green = 0;
        blue = secondary;
        break;
      default:
        break;
    }
  }
  const transparency = 100 - math.round(alpha * 100);
  return transparency < 100 ? color.rgb((m + red) * 255, (m + green) * 255, (m + blue) * 255, transparency) : "transparent";
}
function hsvGradient(signal, startVal, endVal, startCol, endCol) {
  const [h1, s1, v1, a1] = rgbhsv(startCol);
  const [h2, s2, v2, a2] = rgbhsv(endCol);
  const position = percentOfDistance(signal, startVal, endVal);
  let h = 0;
  let s = 0;
  let v = 0;
  let a = 0;
  if (!eq(startVal, endVal)) {
    h = h1 + 360 + position * ((h2 - h1 + 540) % 360 - 180);
    s = s1 + (s2 - s1) * position;
    v = v1 + (v2 - v1) * position;
    a = a1 + (a2 - a1) * position;
  }
  return hsv(h, s, v, a);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const c = cfg;
  const n = bars.length;
  const last = n - 1;
  const ROWS = Math.trunc(cfg.ROWS);
  const deltaRows = Math.trunc(cfg.deltaRows);
  const sameSide = cfg.same === "Same Side";
  const middle = cfg.same === "Middle";
  const mintick = mintickOf(chart);
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const barMs = barInterval(bars) * (toMs === 1 ? 1 : 1e3);
  const showPocs = cfg.poctype === "Regular POC" ? cfg.show + 1 : cfg.show * 2;
  const dsz = { Tiny: "tiny", Small: "small", Normal: "normal", Large: "large", Huge: "huge" }[cfg.deltaSz];
  const atr = taCore.atr(14, bars.map((b) => b.high), bars.map((b) => b.low), bars.map((b) => b.close));
  const liveChange = cfg.showLI ? periodChanges(bars, cfg.LIT, chart) : [];
  resetDrawings(LIMITS);
  const pocs = [];
  const valine = [];
  const retAt = (N, k) => Math.trunc(math.sign(bars[N - k].close - bars[N - k].open));
  const volAt = (N, k) => bars[N - k].volume ?? NaN;
  const hlSlice = (N, row, from, to) => {
    const col = Array.from({ length: N + 1 }, (_v, k) => row === 0 ? bars[N - k].high : bars[N - k].low);
    return array.slice(col, from, to);
  };
  const flushLines = (arr) => {
    while (arr.length > 0)
      line.delete(arr.pop());
  };
  const levelsOf = (gety, gety2) => {
    const step = (gety2 - gety) / (ROWS - 1);
    return Array.from({ length: ROWS }, (_v, i) => gety + step * i);
  };
  const addBar = (N, k, idrow, up, dn) => {
    const l1 = array.binary_search_leftmost(idrow, bars[N - k].high);
    const l2 = array.binary_search_leftmost(idrow, bars[N - k].low);
    const div = Math.abs(l1 - l2) + 1;
    forTo(l1, l2, (x) => {
      const r = retAt(N, k);
      if (r === 1)
        up[x] = up[x] + volAt(N, k) / div;
      else if (r === -1)
        dn[x] = dn[x] + volAt(N, k) / div;
    });
  };
  const newDeltaState = () => ({ lastLabels: [], liveLab: [] });
  const calcDelta = (N, st, idrow, up, dn, getY, getY2, mid, upCol, dnCol) => {
    if (!cfg.showdel)
      return;
    const dbLabels = [];
    const mapped = /* @__PURE__ */ new Map();
    if (st.lastLabels.length > 0) {
      forTo(st.lastLabels.length - 1, 0, (i) => {
        label.delete(array.remove(st.lastLabels, i));
      });
    }
    if (st.liveLab.length > 0)
      label.delete(array.remove(st.liveLab, 0));
    const lo = min2(getY, getY2);
    const newSlice = (max2(getY, getY2) - lo) / deltaRows;
    const idx = N === last ? st.lastLabels : dbLabels;
    forTo(0, deltaRows - 1, (i) => {
      mapped.set(i, 0);
      const btm = lo + newSlice * i;
      const top = lo + newSlice * (i + 1);
      idx.push(label.new(
        chartPoint.from_index(mid, avg2(top, btm)),
        "",
        "bar_index",
        "price",
        "#00000000",
        "none",
        "#FFFFFF",
        dsz
      ));
      const topCol = array.binary_search_leftmost(idrow, top);
      const btmCol = array.binary_search_leftmost(idrow, btm);
      forTo(btmCol, topCol, (x) => {
        mapped.set(i, mapped.get(i) + up[x] - dn[x]);
      });
    });
    const valArr = [...mapped.values()];
    array.sort(valArr, "ascending");
    let pos = null;
    let neg = null;
    if (gt(array.last(valArr), 0))
      pos = array.slice(valArr, array.binary_search_rightmost(valArr, 0), valArr.length);
    if (gt(0, array.first(valArr)))
      neg = array.slice(valArr, 0, array.binary_search_leftmost(valArr, 0));
    const minOf = (a) => a ? array.min(a) : NaN;
    const maxOf = (a) => a ? array.max(a) : NaN;
    forTo(0, deltaRows - 1, (i) => {
      const v = mapped.get(i);
      const sign = math.sign(v);
      const col = sign === 1 ? color.from_gradient(v, minOf(pos), maxOf(pos), String(color.new(upCol, 50)), String(color.new(upCol, 10))) : sign === -1 ? color.from_gradient(v, maxOf(neg), minOf(neg), String(color.new(dnCol, 10)), String(color.new(dnCol, 50))) : String(color.new("#FFFFFF", 75));
      const lb = array.get(idx, i);
      label.set_textcolor(lb, col);
      label.set_text(lb, str.tostring(v, "volume"));
    });
    const diff = array.sum(up) - array.sum(dn);
    const sumSign = math.sign(diff);
    const sumCol = sumSign === 1 ? upCol : sumSign === -1 ? dnCol : "#FFFFFF";
    const y = max2(getY, getY2) + atr[N] * 4;
    if (N < last) {
      label.new(
        chartPoint.from_index(mid, y),
        str.tostring(diff, "volume"),
        "bar_index",
        "price",
        "#00000000",
        void 0,
        sumCol
      );
    }
    if (N === last) {
      st.liveLab.push(label.new(
        chartPoint.from_index(mid, y),
        str.tostring(diff, "volume"),
        "bar_index",
        "price",
        "#00000000",
        void 0,
        sumCol
      ));
    }
  };
  const drawPOC = (N, ids, startIndex, upCol, dnCol, idrow, up, dn, remove, cond1 = false, enterStart = NaN) => {
    const avg = math.round(avg2(N, startIndex));
    if (remove)
      flushLines(ids);
    if (!cfg.poc)
      return;
    const [start, end] = !cond1 ? middle ? [avg, N] : [Math.max(startIndex, N - 999), N] : [max2(enterStart, N - 999), N + 40];
    if (cfg.poctype === "Bull & Bear POC") {
      for (let i = 0; i <= 1; i++) {
        const [arr, col] = i === 0 ? [up, upCol] : [dn, dnCol];
        const at = array.indexof(arr, array.max(arr));
        const y = avg2(array.get(idrow, at), array.get(idrow, Math.min(at + 1, arr.length - 1)));
        ids.push(line.new(start, y, end, y, "bar_index", "none", String(color.new(col, cfg.transp3)), "solid", cfg.wid));
      }
    } else {
      forTo(0, up.length - 1, (i) => {
        up[i] = up[i] + dn[i];
      });
      const at = array.indexof(up, array.max(up));
      const y = avg2(array.get(idrow, at), array.get(idrow, Math.min(at + 1, idrow.length - 1)));
      ids.push(line.new(start, y, end, y, "bar_index", "none", String(color.new(cfg.generalPOCcol, cfg.transp3)), "solid", cfg.wid));
    }
  };
  const findValue = (N, det, up, dn, start, idrow, lines, remove, manual) => {
    const copyArr = up.map((v, i) => v + dn[i]);
    const highest = array.indexof(copyArr, array.max(copyArr));
    const total = array.sum(up);
    forTo(1, up.length - 1, (i) => {
      const slice = array.slice(up, Math.max(highest - i, 0), Math.min(highest + i + 1, up.length));
      if (ge(array.sum(slice) / total, cfg.cumu / 100)) {
        det[0] = Math.max(highest - i, 0);
        det[1] = Math.min(highest + i, up.length - 1);
        return false;
      }
      return true;
    });
    if (cfg.valines) {
      if (remove)
        flushLines(lines);
      const end = remove ? manual : N;
      const y1 = array.get(idrow, Math.trunc(det[0]));
      const y2 = array.get(idrow, Math.trunc(Math.min(det[1] + 1, idrow.length - 1)));
      lines.push(line.new(chartPoint.from_index(start, y1), chartPoint.from_index(end, y1), "bar_index", "none", cfg.vacol));
      lines.push(line.new(chartPoint.from_index(start, y2), chartPoint.from_index(end, y2), "bar_index", "none", cfg.vacol));
    }
  };
  const drawProfile = (N, up, dn, newRange, idrow, startIndex, subtract, live, lines, remove, manual, upCol, dnCol, cond, polys) => {
    const oldMin = min2(array.min(up), array.min(dn));
    const oldMax = max2(array.max(up), array.max(dn));
    const finalPoints = new Array(6).fill(NaN);
    const rows = { main: [[], []], dn: [[], []], up: [[], []] };
    const avg = math.round(avg2(N, startIndex));
    const det = [-1, 9e9];
    findValue(N, det, up, dn, sameSide ? startIndex : avg, idrow, lines, remove, manual);
    const addPoints = (m, newXUp, newXDn, i) => {
      const adjDn = sameSide ? newXUp + (newXDn - (startIndex + 1)) : newXDn;
      const y0 = idrow[i];
      const y1 = nz(idrow[i + 1]);
      m[0].push({ index: math.round(newXUp), price: y0 }, { index: math.round(newXUp), price: y1 });
      m[1].push({ index: math.round(adjDn), price: y0 }, { index: math.round(adjDn), price: y1 });
      const newAvgU = middle ? avg - subtract : startIndex + subtract;
      m[0].push({ index: newAvgU, price: y1 });
      m[1].push({ index: math.round(newXUp), price: y1 });
    };
    forTo(0, up.length - 2, (i) => {
      const calcUp = 1 + (up[i] - oldMin) / (oldMax - oldMin) * (newRange - 1);
      const calcDn = 1 + (dn[i] - oldMin) / (oldMax - oldMin) * (newRange - 1);
      const newSwitchUp = middle ? avg - calcUp : live ? startIndex - calcUp : startIndex + calcUp;
      const newXUp = middle ? min2(newSwitchUp, avg - 1) : live ? min2(startIndex - 1, newSwitchUp) : max2(newSwitchUp, startIndex + 1);
      const newSwitchDn = sameSide ? live ? startIndex - calcDn : startIndex + calcDn : avg + calcDn;
      const newXDn = sameSide ? live ? min2(newSwitchDn, startIndex - 1) : max2(newSwitchDn, startIndex + 1) : max2(newSwitchDn, avg + 1);
      if (i < det[0]) {
        addPoints(rows.dn, newXUp, newXDn, i);
        finalPoints[0] = min2(nz(finalPoints[0], 9e9), idrow[i]);
        finalPoints[1] = max2(nz(finalPoints[1], -1), idrow[i + 1]);
      } else if (i > det[1]) {
        addPoints(rows.up, newXUp, newXDn, i);
        finalPoints[2] = min2(nz(finalPoints[2], 9e9), idrow[i]);
        finalPoints[3] = max2(nz(finalPoints[3], -1), idrow[i + 1]);
      } else {
        addPoints(rows.main, newXUp, newXDn, i);
        finalPoints[4] = min2(nz(finalPoints[4], 9e9), idrow[i]);
        finalPoints[5] = max2(nz(finalPoints[5], -1), idrow[i + 1]);
      }
    });
    const finx = !middle ? cond ? N + 200 : startIndex : cond ? N + 100 : math.round(avg2(N, startIndex));
    const wrap = (m, lo, hi) => {
      for (const r of m) {
        r.unshift({ index: finx, price: lo });
        r.push({ index: finx, price: hi });
      }
    };
    const poly = (pts, fill, lineCol) => {
      const p = pts.map((q) => chartPoint.from_index(q.index, q.price));
      polys.push(polyline.new(p, false, false, "bar_index", lineCol, fill));
    };
    wrap(rows.main, finalPoints[4], finalPoints[5]);
    if (rows.dn[0].length > 0) {
      wrap(rows.dn, finalPoints[0], finalPoints[1]);
      poly(rows.dn[1], String(color.new(dnCol, cfg.transpv)), String(color.new(dnCol, cfg.transpv2)));
      poly(rows.dn[0], String(color.new(upCol, cfg.transpv)), String(color.new(upCol, cfg.transpv2)));
    }
    if (rows.up[0].length > 0) {
      wrap(rows.up, finalPoints[2], finalPoints[3]);
      poly(rows.up[1], String(color.new(dnCol, cfg.transpv)), String(color.new(dnCol, cfg.transpv2)));
      poly(rows.up[0], String(color.new(upCol, cfg.transpv)), String(color.new(upCol, cfg.transpv2)));
    }
    poly(rows.main[1], String(color.new(dnCol, cfg.transp)), String(color.new(dnCol, cfg.transp2)));
    poly(rows.main[0], String(color.new(upCol, cfg.transp)), String(color.new(upCol, cfg.transp2)));
  };
  const order = [1, 2, 4, 3, 5, 6, 7, 8, 9];
  const matrixOf = { 1: "T1", 2: "T2", 3: "T3", 4: "T4", 5: "T5", 6: "T6", 7: "T4", 8: "T3", 9: "T9" };
  const sites = order.map((k) => {
    const session = c[`T${k}T`];
    const up = c[`upColT${k}`];
    const dn = c[`dnColT${k}`];
    return {
      k,
      matrix: matrixOf[k],
      session,
      on: c[`showT${k}`],
      up,
      dn,
      name: c[`t${k}`],
      labelCol: hsvGradient(0, -1, 1, up, dn),
      // timeTrue(): math.sign(time("1", session, "UTC")), 1 in the session and na outside
      tim: bars.map((b) => time.inSession(b.time * toMs, session, "UTC", barMs)),
      startIndex: 0,
      delta: newDeltaState()
    };
  });
  let timArr0 = NaN;
  const tBack = [];
  const pocsLive = [];
  const valineLive = [];
  const livePoly = [];
  const liveDelta = newDeltaState();
  const keyLevelsUpdate = (N, ids, showtyp, deletyp) => {
    const b = bars[N];
    if (ids.length > 0) {
      for (let i = 0; i <= ids.length - 1; i++) {
        const l = ids[i];
        const y1 = line.get_y1(l);
        if (gt(y1, b.high) || gt(b.low, y1)) {
          if (eq(line.get_x2(l), N - 1))
            line.set_x2(l, N);
        } else if (deletyp) {
          line.delete(l);
        }
        if (deletyp) {
          const x2 = line.get_x2(l);
          if (!Number.isNaN(x2) && !eq(x2, N))
            line.delete(l);
        }
      }
    }
    if (N === last && ids.length > showtyp) {
      forTo(0, Math.max(ids.length - showtyp - 1, 0), (i) => {
        line.delete(ids[i]);
      });
    }
  };
  for (let N = 0; N < n; N++) {
    setDrawingBar(N, N === last);
    const tLevels = /* @__PURE__ */ new Map();
    const matrix = (name) => {
      let m = tLevels.get(name);
      if (!m) {
        m = [new Array(ROWS).fill(0), new Array(ROWS).fill(0), new Array(ROWS).fill(0)];
        tLevels.set(name, m);
      }
      return m;
    };
    for (const s of sites) {
      if (!s.on)
        continue;
      const tim = s.tim[N];
      const tim1 = N > 0 ? s.tim[N - 1] : false;
      const change = !tim && tim1;
      if (tim && !tim1)
        s.startIndex = N;
      const startIndex = s.startIndex;
      const diff = N - startIndex;
      if (N === last || !change)
        continue;
      const highsArr = hlSlice(N, 0, 1, diff);
      const lowsArr = hlSlice(N, 1, 1, diff);
      const gety = array.min(lowsArr);
      const gety2 = array.max(highsArr);
      if (cfg.boxed) {
        box.new(startIndex, gety2, N - 1, gety, "#FFFFFF", 1, "dashed", "none", "bar_index", String(color.new("#2962FF", 95)));
        label.new(
          math.round(avg2(startIndex, N - 1)),
          gety2,
          s.name,
          "bar_index",
          "price",
          "#00000000",
          "label_down",
          s.labelCol,
          "small"
        );
      }
      const m = matrix(s.matrix);
      m[0] = levelsOf(gety, gety2);
      const idrow = [...m[0]];
      forTo(1, diff, (k) => addBar(N, k, idrow, m[1], m[2]));
      const newRange = Math.floor((N - startIndex) / cfg.factor);
      const up = [...m[1]];
      const dn = [...m[2]];
      drawProfile(N, up, dn, newRange, idrow, startIndex, 1, false, valine, false, NaN, s.up, s.dn, false, []);
      calcDelta(N, s.delta, idrow, up, dn, gety, gety2, math.round(avg2(N, startIndex)), s.up, s.dn);
      drawPOC(N, pocs, startIndex, s.up, s.dn, idrow, up, dn, false);
    }
    if (cfg.showLI) {
      const b = bars[N];
      const t = b.time * toMs;
      if (liveChange[N]) {
        timArr0 = last - N - 1;
        flushLines(tBack);
        tBack.push(line.new(t, b.high + mintick, t, b.low, "bar_time", "both", "#00000000"));
      }
      if (N === last) {
        timArr0 = timArr0 + 1;
        if (tBack.length > 1)
          line.delete(tBack.pop());
        tBack.push(line.new(t, b.high + mintick, t, b.low, "bar_time", "both", "#00000000"));
        for (const f of linefill.all())
          linefill.delete(f);
        linefill.new(array.first(tBack), array.last(tBack), String(color.new("#6929F2", 95)));
        while (livePoly.length > 0)
          polyline.delete(livePoly.shift());
        const startIndex = timArr0;
        const highs = hlSlice(N, 0, 0, startIndex + 1);
        const lows = hlSlice(N, 1, 0, startIndex + 1);
        const lo = array.min(lows);
        const hi = array.max(highs);
        const levelsArr = levelsOf(lo, hi);
        const up = new Array(ROWS).fill(0);
        const dn = new Array(ROWS).fill(0);
        forTo(0, startIndex, (k) => addBar(N, k, levelsArr, up, dn));
        drawProfile(
          N,
          up,
          dn,
          80,
          levelsArr,
          N + 200,
          0,
          true,
          valineLive,
          true,
          N - startIndex,
          cfg.upColLI,
          cfg.dnColLI,
          true,
          livePoly
        );
        calcDelta(N, liveDelta, levelsArr, up, dn, lo, hi, N + 225, cfg.upColLI, cfg.dnColLI);
        drawPOC(N, pocsLive, startIndex, cfg.upColLI, cfg.dnColLI, levelsArr, up, dn, true, true, N - timArr0);
      }
    }
    keyLevelsUpdate(N, pocs, showPocs, cfg.delet);
    keyLevelsUpdate(N, valine, cfg.vashow, cfg.deletva);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars, toMs === 1 ? "ms" : "s")
  };
}
var TenXBullVsBearVpIntradaySessions = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TenXBullVsBearVpIntradaySessions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
