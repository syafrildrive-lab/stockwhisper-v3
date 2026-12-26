import {
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/support-resistance-classification.ts
import {
  taCore,
  str,
  color,
  timeframe,
  box,
  label,
  line,
  mapToChart,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  fade: 5,
  opt: "line",
  colU: "#00E676",
  colD: "#FF5252",
  left: 10,
  right: 1,
  showPP: false,
  chc1: "SMA",
  len1: 50,
  mlt1: 2,
  res1: "D",
  chc2: "SMA",
  len2: 100,
  mlt2: 2,
  res2: "D",
  chc3: "SMA",
  len3: 20,
  mlt3: 2,
  res3: "W",
  chc4: "Previous High",
  len4: 20,
  mlt4: 2,
  res4: "W",
  chc5: "Previous Low",
  len5: 20,
  mlt5: 2,
  res5: "W",
  chc6: "Upper",
  len6: 20,
  mlt6: 2,
  res6: "D",
  chc7: "Lower",
  len7: 20,
  mlt7: 2,
  res7: "D",
  chc8: "Swings",
  len8: 20,
  mlt8: 2,
  res8: "D",
  chc9: "Fibonacci",
  len9: 20,
  mlt9: 2,
  res9: "W",
  pick1: false,
  choice1: 1,
  pick2: false,
  choice2: 3,
  pick3: false,
  choice3: 5,
  pick4: false,
  choice4: 7,
  pick5: false,
  choice5: 9
};
var SET_GROUP = "SET (N\xB0 \u2013 Type \u2013 Length \u2013 Mult \u2013 HTF)";
var SET_OPTIONS = ["NONE", "SMA", "Upper", "Lower", "Previous High", "Previous Low", "Swings", "Fibonacci"];
var setInputs = () => {
  const out = [];
  for (let e = 1; e <= 9; e++) {
    const d = defaultInputs;
    const inline = String(e);
    out.push(
      { id: `chc${e}`, type: "string", title: String(e), defval: d[`chc${e}`], options: SET_OPTIONS, group: SET_GROUP, inline },
      { id: `len${e}`, type: "int", title: "", defval: d[`len${e}`], group: SET_GROUP, inline },
      { id: `mlt${e}`, type: "float", title: "", defval: d[`mlt${e}`], group: SET_GROUP, inline },
      { id: `res${e}`, type: "timeframe", title: "", defval: d[`res${e}`], group: SET_GROUP, inline }
    );
  }
  return out;
};
var pickInputs = () => {
  const out = [];
  const names = ["A", "B", "C", "D", "E"];
  for (let k = 1; k <= 5; k++) {
    const d = defaultInputs;
    const inline = String(k);
    out.push(
      { id: `pick${k}`, type: "bool", title: names[k - 1], defval: false, group: "show values", inline },
      { id: `choice${k}`, type: "int", title: "", defval: d[`choice${k}`], min: 1, max: 9, group: "show values", inline }
    );
  }
  return out;
};
var inputConfig = [
  { id: "fade", type: "int", title: "fade", defval: 5, tooltip: "After x breaks\nthe line is invisible" },
  { id: "opt", type: "string", title: "value", defval: "line", options: ["value", "line"] },
  { id: "colU", type: "color", title: "              ", defval: "#00E676", inline: "c" },
  { id: "colD", type: "color", title: "", defval: "#FF5252", inline: "c" },
  { id: "left", type: "int", title: "left", defval: 10, min: 1, max: 20, group: "Swings settings" },
  { id: "right", type: "int", title: "right", defval: 1, min: 1, max: 10, group: "Swings settings" },
  { id: "showPP", type: "bool", title: "show", defval: false, group: "Swings settings" },
  ...setInputs(),
  ...pickInputs()
];
var PLOT_GROUPS = [
  { name: "A", color: "#2962FF", style: "line" },
  { name: "B", color: "#FFEB3B", style: "line" },
  { name: "C", color: "#9C27B0", style: "line" },
  { name: "D", color: "#FF9800", style: "line" },
  { name: "E", color: "#FFFFFF", style: "circles" }
];
var plotConfig = PLOT_GROUPS.flatMap((g, k) => Array.from({ length: 11 }, (_v, j) => ({
  id: `plot${k * 11 + j}`,
  title: g.name,
  color: g.color,
  lineWidth: 1,
  style: g.style,
  display: "pane"
})));
var metadata = {
  title: "Support Resistance Classification (VR) [LuxAlgo]",
  shortTitle: "LuxAlgo - Support Resistance Classification (VR)",
  overlay: true
};
var usesVisibleRange = true;
var MAX_LINES = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var PIVOT_NAMES = ["P", "R1", "S1", "R2", "S2", "R3", "S3", "R4", "S4", "R5", "S5"];
function forTo(from, to, body) {
  if (Number.isNaN(from) || Number.isNaN(to))
    return;
  if (from <= to)
    for (let i = from; i <= to; i++)
      body(i);
  else
    for (let i = from; i >= to; i--)
      body(i);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const c = cfg;
  const n = bars.length;
  const lastBarIndex = n - 1;
  const fade = cfg.fade;
  const fromR = cfg.opt === "value";
  const leftLen = Math.trunc(cfg.left);
  const rightLen = Math.trunc(cfg.right);
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const { leftTime, rightTime } = visibleRangeOf(bars, chart);
  const timeOf = (i) => bars[i].time * toMs;
  const close = bars.map((b) => b.close);
  const closeAt = (i, k) => i - k >= 0 && i - k < n ? close[i - k] : NaN;
  const chartTf = n > 1 || chart?.timeframe ? chartTimeframe(bars, chart) : "";
  const chartSec = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const secondsOf = (res) => res.trim() === "" ? chartSec : timeframe.in_seconds(res);
  const bsOf = (b, chc, len, mlt) => {
    const cl = b.map((x) => x.close);
    switch (chc) {
      case "SMA":
        return taCore.sma(cl, len);
      case "Swings":
        return b.map(() => NaN);
      case "Previous High":
        return b.map((x) => x.high);
      case "Previous Low":
        return b.map((x) => x.low);
      default: {
        const [, u, l] = taCore.bb(cl, len, mlt);
        return chc === "Upper" ? u : chc === "Lower" ? l : b.map(() => NaN);
      }
    }
  };
  const sets = [];
  for (let e = 1; e <= 9; e++) {
    const chc = c[`chc${e}`];
    const len = Math.trunc(c[`len${e}`]);
    const mlt = c[`mlt${e}`];
    const res = c[`res${e}`];
    const act = chc !== "NONE";
    const resSec = secondsOf(res);
    const htf = resSec >= chartSec;
    const pp = chc === "Fibonacci";
    let sBs = bars.map(() => NaN);
    if (htf && act) {
      if (res.trim() === "" || resSec === chartSec) {
        const bs = bsOf(bars, chc, len, mlt);
        sBs = bs.map((_v, i) => i > 0 ? bs[i - 1] : NaN);
      } else {
        const { htf: hb, group, latest } = higherTimeframeBars(bars, res, chart);
        const bs = bsOf(hb, chc, len, mlt);
        sBs = mapToChart(bs.map((_v, g) => g > 0 ? bs[g - 1] : NaN), group, latest, true, false);
      }
    }
    let tfChange = [];
    let bsChange = [];
    let levels = null;
    if (act && htf && chc !== "Swings") {
      tfChange = periodChanges(bars, res, chart);
      bsChange = taCore.barssince(tfChange);
      if (pp) {
        levels = taCore.pivot_point_levels(
          chc,
          tfChange,
          false,
          bars.map((b) => b.high),
          bars.map((b) => b.low),
          close
        );
      }
    }
    sets.push({
      e,
      chc,
      len,
      res,
      act,
      htf,
      pp,
      hl: chc === "Previous High" || chc === "Previous Low",
      sBs,
      tfChange,
      bsChange,
      levels,
      arrPP: new Array(11).fill(0)
    });
  }
  const ph = taCore.pivothigh(bars.map((b) => b.high), leftLen, rightLen);
  const pl = taCore.pivotlow(bars.map((b) => b.low), leftLen, rightLen);
  const truthy = (v) => !Number.isNaN(v) && v !== 0;
  resetDrawings({ line: MAX_LINES });
  const topBox = varDrawing();
  const btmBox = varDrawing();
  const pivH = [];
  const pivL = [];
  let highest = NaN;
  let lowest = NaN;
  let sBix = NaN;
  const plotValues = Array.from({ length: 55 }, () => new Array(n).fill(NaN));
  const picks = [1, 2, 3, 4, 5].map((k) => ({ pick: c[`pick${k}`], choice: Math.trunc(c[`choice${k}`]) }));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === lastBarIndex);
    const b = bars[i];
    const time = timeOf(i);
    if (i === 0) {
      topBox.value = box.new(NaN, NaN, NaN, NaN, "transparent", 1, "solid", "left", "bar_index", String(color.new("#FF5252", 90)));
      btmBox.value = box.new(NaN, NaN, NaN, NaN, "transparent", 1, "solid", "left", "bar_index", String(color.new("#00E676", 90)));
    }
    if (time === leftTime) {
      highest = b.high;
      lowest = b.high;
      sBix = i;
      pivH.unshift({ b: i, p: b.high });
      pivL.unshift({ b: i, p: b.high });
    }
    if (time > leftTime) {
      if (gt(b.high, highest))
        highest = b.high;
      if (gt(lowest, b.low))
        lowest = b.low;
      if (time <= rightTime) {
        if (truthy(ph[i])) {
          forTo(pivH.length - 1, 0, (k) => {
            if (ge(ph[i], pivH[k].p))
              pivH.splice(k, 1);
          });
          pivH.unshift({ b: i - rightLen, p: ph[i] });
        }
        if (truthy(pl[i])) {
          forTo(pivL.length - 1, 0, (k) => {
            if (ge(pivL[k].p, pl[i]))
              pivL.splice(k, 1);
          });
          pivL.unshift({ b: i - rightLen, p: pl[i] });
        }
      }
    }
    const isRight = time === rightTime;
    const lab = [];
    const aGrade = [];
    const inRange = (p) => ge(highest, p) && ge(p, lowest);
    const gradeOf = (breaks) => Math.min(100, Math.round(100 / fade * breaks));
    const countBreaks = (above, count, level) => {
      let pos = 1;
      let breaks = 0;
      forTo(0, count, (d) => {
        const v = level(d);
        const cl = closeAt(i, d);
        if (pos === 1 && (above ? gt(cl, v) : gt(v, cl))) {
          breaks += 1;
          pos = 0;
        }
        if (pos === 0 && (above ? gt(v, cl) : gt(cl, v)))
          pos = 1;
      });
      return breaks;
    };
    const draw = (e, p, col2, text, tooltip, grade) => {
      line.new(i - 1, p, i + 8, p, "bar_index", "left", col2);
      const lb = label.new(
        i + 8 + e * 5,
        p,
        text,
        "bar_index",
        "price",
        "transparent",
        "label_left",
        col2,
        "small",
        void 0,
        tooltip
      );
      lab.unshift({ lb, gr: grade });
      aGrade.unshift(grade);
    };
    for (const s of sets) {
      if (!s.act)
        continue;
      const chartRes = s.res === "";
      const shown = chartRes ? "chart" : s.res;
      const text = (chartRes ? "" : "(") + s.res + (chartRes ? "" : ")");
      if (s.pp && s.htf) {
        if (s.tfChange[i])
          for (let k = 0; k < 11; k++)
            s.arrPP[k] = s.levels[k][i];
        if (isRight) {
          for (let k = 0; k < 11; k++) {
            const p = s.arrPP[k];
            if (!inRange(p))
              continue;
            const count = fromR ? Math.min(lastBarIndex - sBix, s.bsChange[i]) : lastBarIndex - sBix;
            const breaks = countBreaks(gt(p, b.close), count, () => p);
            const grade = gradeOf(breaks);
            const col2 = String(color.new(gt(b.close, p) ? cfg.colU : cfg.colD, grade));
            draw(s.e, p, col2, text, str.format("N\xB0{0} \u2013 HTF: {1} \n{2} ({3})", s.e, shown, PIVOT_NAMES[k], "Fib."), grade);
          }
        }
      } else if (s.chc !== "Swings" && s.htf) {
        const val = s.sBs[i];
        const count = s.hl && fromR ? Math.min(lastBarIndex - sBix, s.bsChange[i]) : lastBarIndex - sBix;
        if (isRight && ge(highest, val) && ge(val, lowest)) {
          const level = (d) => s.hl ? val : fromR ? i - d >= 0 ? s.sBs[i - d] : NaN : val;
          const breaks = countBreaks(gt(val, b.close), count, level);
          const grade = gradeOf(breaks);
          const col2 = String(color.new(gt(b.close, val) ? cfg.colU : cfg.colD, grade));
          const tooltip = str.format("N\xB0{0} \u2013 HTF: {1} \n{2}", s.e, shown, s.chc) + (s.hl ? "" : ", len " + str.tostring(s.len));
          draw(s.e, val, col2, text, tooltip, grade);
        }
      } else if (s.chc === "Swings" && isRight) {
        for (const [list, above, base] of [[pivH, true, cfg.colD], [pivL, false, cfg.colU]]) {
          if (list.length === 0)
            throw new Error("Index 0 is out of bounds, array size is 0");
          for (const p of list) {
            if (!inRange(p.p))
              continue;
            const breaks = countBreaks(above, lastBarIndex - sBix, () => p.p);
            const grade = gradeOf(breaks);
            const col2 = String(color.new(base, grade));
            draw(s.e, p.p, col2, "", "N\xB0" + str.tostring(s.e) + " Swings", grade);
          }
        }
      }
    }
    if (isRight) {
      box.set_lefttop(topBox.value, i - 1, highest);
      box.set_rightbottom(topBox.value, i + 8, highest - (highest - lowest) / 20);
      box.set_lefttop(btmBox.value, i - 1, lowest + (highest - lowest) / 20);
      box.set_rightbottom(btmBox.value, i + 8, lowest);
      const arr = [...aGrade].sort((x, y) => x - y);
      if (arr.length > 1) {
        let lastValue = arr[arr.length - 1];
        for (let j = arr.length - 2; j >= 0; j--) {
          if (Math.abs(arr[j] - lastValue) <= EPS)
            arr.splice(j, 1);
          lastValue = arr[j];
        }
      }
      if (lab.length > 1) {
        for (const l of lab) {
          const rank = arr.findIndex((g) => Math.abs(g - l.gr) <= EPS) + 1;
          label.set_text(l.lb, str.tostring(rank) + " " + (label.get_text(l.lb) ?? ""));
        }
      }
      if (cfg.showPP) {
        for (const list of [pivH, pivL]) {
          if (list.length === 0)
            throw new Error("Index 0 is out of bounds, array size is 0");
          for (const p of list) {
            label.new(p.b, p.p, "", "bar_index", "price", void 0, "label_right", "#363A45", "tiny");
            line.new(p.b, p.p, i + 8, p.p);
          }
        }
      }
    }
    picks.forEach(({ pick, choice }, g) => {
      if (!pick)
        return;
      const s = sets[choice - 1];
      if (s === void 0)
        throw new Error(`Index ${choice - 1} is out of bounds, array size is 9`);
      if (!s.pp) {
        plotValues[g * 11][i] = s.sBs[i];
      } else {
        for (let k = 0; k < 11; k++)
          plotValues[g * 11 + k][i] = s.arrPP[k];
      }
    });
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const col = (v) => v === null || v === void 0 || v === "" ? "transparent" : String(v);
  const plots = {};
  plotValues.forEach((vals, k) => {
    plots[`plot${k}`] = bars.map((b, i) => ({ time: b.time, value: Number.isFinite(vals[i]) ? vals[i] : NaN }));
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    // an object with an na coordinate is not drawn
    lines: line.all().filter((l) => ![l.x1, l.x2, l.y1, l.y2].some((v) => Number.isNaN(v))).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      ...l.color === void 0 ? {} : { color: col(l.color) },
      ...l.extend && l.extend !== "none" ? { extend: l.extend } : {}
    })),
    boxes: box.all().filter((x) => ![x.left, x.right, x.top, x.bottom].some((v) => Number.isNaN(v))).map((x) => ({
      time1: T(x.left),
      price1: x.top,
      time2: T(x.right),
      price2: x.bottom,
      bgColor: col(x.bgcolor),
      borderColor: col(x.border_color),
      extend: "left"
    })),
    labels: label.all().filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      style: l.style,
      size: l.size,
      ...l.color === void 0 ? {} : { color: col(l.color) },
      ...l.textcolor === void 0 ? {} : { textColor: col(l.textcolor) },
      ...l.tooltip ? { tooltip: l.tooltip } : {}
    }))
  };
}
var SupportResistanceClassification = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SupportResistanceClassification,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
