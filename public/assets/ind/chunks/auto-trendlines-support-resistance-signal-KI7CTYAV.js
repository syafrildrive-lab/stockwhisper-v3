import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/auto-trendlines-support-resistance-signal.ts
import {
  ta,
  line,
  Series,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var KINDS = [
  {
    key: "MjExUp",
    label: "Major External Up",
    group: "Major External Up   TrendLine",
    up: true,
    point: "MLL",
    show: "Show Major External Up   TrendLine",
    del: "Delete Previous Major External Up   TrendLine",
    color: "#016b05",
    style: "solid",
    width: 2
  },
  {
    key: "MjExDown",
    label: "Major External Down",
    group: "Major External Down TrendLine",
    up: false,
    point: "MHH",
    show: "Show Major External Down TrendLine",
    del: "Delete Previous Major External Down   TrendLine",
    color: "#aa0202",
    style: "solid",
    width: 2
  },
  {
    key: "MjInUp",
    label: "Major Internal Up",
    group: "Major Internal Up   TrendLine",
    up: true,
    point: "MHL",
    show: "Show Major Internal Up   TrendLine",
    del: "Delete Previous Major Internal Up   TrendLine",
    color: "#016b05",
    style: "solid",
    width: 1
  },
  {
    key: "MjInDown",
    label: "Major Internal Down",
    group: "Major Internal Down TrendLine",
    up: false,
    point: "MLH",
    show: "Show Major Internal Down TrendLine",
    del: "Delete Previous Major Internal Down TrendLine",
    color: "#aa0202",
    style: "solid",
    width: 1
  },
  {
    key: "MnExUp",
    label: "Minor External Up",
    group: "Minor External Up   TrendLine",
    up: true,
    point: "mLL",
    show: "Show Minor External Up   TrendLine",
    del: "Delete Previous Minor External Up   TrendLine",
    color: "#016b05a6",
    style: "dashed",
    width: 1
  },
  {
    key: "MnExDown",
    label: "Minor External Down",
    group: "Minor External Down TrendLine",
    up: false,
    point: "mHH",
    show: "Show Minor External Down TrendLine",
    del: "Delete Previous Minor External Down   TrendLine",
    color: "#aa0202a6",
    style: "dashed",
    width: 1
  },
  {
    key: "MnInUp",
    label: "Minor Internal Up",
    group: "Minor Internal Up   TrendLine",
    up: true,
    point: "mHL",
    show: "Show Minor Internal Up   TrendLine",
    del: "Delete Previous Minor Internal Up   TrendLine",
    color: "#016b05a6",
    style: "dotted",
    width: 1
  },
  {
    key: "MnInDown",
    label: "Minor Internal Down",
    group: "Minor Internal Down TrendLine",
    up: false,
    point: "mLH",
    show: "Show Minor Internal Down TrendLine",
    del: "Delete Previous Minor Internal Down TrendLine",
    color: "#aa0202a6",
    style: "dotted",
    width: 1
  }
];
var defaults = {
  PP: 5,
  alertName: "Auto TrendLines Alerts [TradingFinder]",
  frequency: "Once Per Bar",
  alertTimeZone: "UTC"
};
for (const k of KINDS) {
  defaults[`alert${k.key}B`] = "On";
  defaults[`alert${k.key}R`] = "On";
}
for (const k of KINDS) {
  defaults[`show${k.key}`] = true;
  defaults[`deletePre${k.key}`] = true;
  defaults[`color${k.key}`] = k.color;
  defaults[`style${k.key}`] = k.style;
  defaults[`extend${k.key}`] = "none";
  defaults[`width${k.key}`] = k.width;
}
var defaultInputs = defaults;
var ALERT_TIP = 'If you turn on the Alert, you can receive alerts and notifications after setting the "Alert".';
var inputConfig = [
  { id: "PP", type: "int", title: "Pivot Period", defval: 5, group: "Zig Zag Logic" },
  { id: "alertName", type: "string", title: "Alert Name", defval: "Auto TrendLines Alerts [TradingFinder]", group: "Alert" },
  {
    id: "frequency",
    type: "string",
    title: "Message Frequency",
    defval: "Once Per Bar",
    options: ["All", "Once Per Bar", "Per Bar Close"],
    group: "Alert",
    tooltip: "The triggering frequency. Possible values are: All (all function calls trigger the alert), Once Per Bar (the first function call during the bar triggers the alert),  Per Bar Close (the function call triggers the alert only when it occurs during the last script iteration of the real-time bar, when it closes). The default is alert.freq_once_per_bar.)"
  },
  { id: "alertTimeZone", type: "string", title: "Show Alert time by Time Zone", defval: "UTC", group: "Alert" },
  ...KINDS.flatMap((k) => [
    { id: `alert${k.key}B`, type: "string", title: `Break ${k.label} TrendLine Alert`, defval: "On", options: ["On", "Off"], tooltip: ALERT_TIP, group: "Alert" },
    { id: `alert${k.key}R`, type: "string", title: `React ${k.label} TrendLine Alert`, defval: "On", options: ["On", "Off"], tooltip: ALERT_TIP, group: "Alert" }
  ]),
  ...KINDS.flatMap((k) => [
    { id: `show${k.key}`, type: "bool", title: k.show, defval: true, group: k.group, ...k.key === "MjExUp" ? { inline: "MjExUp" } : {} },
    { id: `deletePre${k.key}`, type: "bool", title: k.del, defval: true, group: k.group },
    { id: `color${k.key}`, type: "color", title: "Color", defval: k.color, group: k.group },
    { id: `style${k.key}`, type: "string", title: "Style", defval: k.style, options: ["solid", "dashed", "dotted"], group: k.group },
    { id: `extend${k.key}`, type: "string", title: "Extend", defval: "none", options: ["none", "both", "right", "left"], group: k.group },
    { id: `width${k.key}`, type: "int", title: "Width", defval: k.width, group: k.group }
  ])
];
var plotConfig = [];
var metadata = {
  title: "Auto TrendLines [TradingFinder] Support Resistance Signal Alerts",
  shortTitle: "Auto TrendLines TFlab",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var neq = (a, b) => Math.abs(a - b) > EPS;
var RED = "#F23645";
var GREEN = "#4CAF50";
var getPrice = (l, x) => l ? line.get_price(l, x) : NaN;
var substr = (s, begin) => s === void 0 ? void 0 : s.substring(begin);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const PP = Math.trunc(cfg.PP);
  const nBars = bars.length;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const highPivot = ta.pivothigh(new Series(bars, (b) => b.high), PP, PP).toArray().map((v) => v ?? NaN);
  const lowPivot = ta.pivotlow(new Series(bars, (b) => b.low), PP, PP).toArray().map((v) => v ?? NaN);
  resetDrawings({ line: 500, label: 500, box: 500 });
  const ArrayType = [];
  const ArrayValue = [];
  const ArrayIndex = [];
  const ArrayTypeAdv = [];
  const ArrayValueAdv = [];
  const ArrayIndexAdv = [];
  let HighValue = NaN;
  let LowValue = NaN;
  let HighIndex = NaN;
  let LowIndex = NaN;
  let Major_HighLevel = NaN;
  let Major_LowLevel = NaN;
  let Lock0 = true;
  let Lock1 = true;
  let prevLastValue = NaN;
  let prevLastType;
  let x_0 = 0;
  let y_0 = 0;
  let t_0 = "";
  let prevT0;
  const pointers = KINDS.map(() => ({ X_0: 0, Y_0: 0, X_1: 0, Y_1: 0 }));
  const checkers = KINDS.map(() => ({
    Line_Origin: void 0,
    Line_Sub: void 0,
    Permit: true,
    Permit_set: true,
    prevX0: NaN,
    // X_0[1]
    prevLineOrigin: void 0,
    // Line_Origin[1]
    prevPermitSet: void 0
    // Permit_set[1] (na on the first bar)
  }));
  const markers = [];
  const last = (a) => a[a.length - 1];
  for (let i = 0; i < nBars; i++) {
    setDrawingBar(i, i === nBars - 1);
    const bar = bars[i];
    const close = bar.close;
    const confirmed = i < nBars - 1 || lastConfirmed;
    const HP = highPivot[i];
    const LP = lowPivot[i];
    const isHP = !Number.isNaN(HP) && HP !== 0;
    const isLP = !Number.isNaN(LP) && LP !== 0;
    if (isHP) {
      HighValue = bars[i - PP].high;
      HighIndex = i - PP;
    }
    if (isLP) {
      LowValue = bars[i - PP].low;
      LowIndex = i - PP;
    }
    const size = () => ArrayType.length;
    const removeLast = () => {
      ArrayType.pop();
      ArrayValue.pop();
      ArrayIndex.pop();
    };
    const pushHigh = () => {
      ArrayType.push(size() > 2 ? lt(ArrayValue[size() - 2], HighValue) ? "HH" : "LH" : "H");
      ArrayValue.push(HighValue);
      ArrayIndex.push(HighIndex);
    };
    const pushLow = () => {
      ArrayType.push(size() > 2 ? lt(ArrayValue[size() - 2], LowValue) ? "HL" : "LL" : "L");
      ArrayValue.push(LowValue);
      ArrayIndex.push(LowIndex);
    };
    if (isHP && isLP) {
      if (size() >= 1) {
        const t = last(ArrayType);
        const v = ArrayValue[size() - 1];
        if (t === "L" || t === "LL") {
          if (lt(LP, v)) {
            removeLast();
            pushLow();
          } else {
            pushHigh();
          }
        } else if (t === "H" || t === "HH") {
          if (gt(HP, v)) {
            removeLast();
            pushHigh();
          } else {
            pushLow();
          }
        } else if (t === "LH") {
          if (lt(HP, v)) {
            pushLow();
          } else if (gt(HP, v)) {
            if (lt(close, v)) {
              removeLast();
              pushHigh();
            } else if (gt(close, v)) {
              pushLow();
            }
          }
        } else if (t === "HL") {
          if (gt(LP, v)) {
            pushHigh();
          } else if (lt(LP, v)) {
            if (gt(close, v)) {
              removeLast();
              pushLow();
            } else if (lt(close, v)) {
              pushHigh();
            }
          }
        }
      }
    } else if (isHP) {
      if (size() === 0) {
        ArrayType.unshift("H");
        ArrayValue.unshift(HighValue);
        ArrayIndex.unshift(HighIndex);
      } else {
        const t = last(ArrayType);
        if (t === "L" || t === "HL" || t === "LL") {
          const v = ArrayValue[size() - 1];
          if (gt(HP, v)) {
            pushHigh();
          } else if (lt(HP, v)) {
            removeLast();
            pushLow();
          }
        } else if (t === "H" || t === "HH" || t === "LH") {
          if (lt(last(ArrayValue), HighValue)) {
            removeLast();
            pushHigh();
          }
        }
      }
    } else if (isLP) {
      if (size() === 0) {
        ArrayType.unshift("L");
        ArrayValue.unshift(LowValue);
        ArrayIndex.unshift(LowIndex);
      } else {
        const t = last(ArrayType);
        if (t === "H" || t === "HH" || t === "LH") {
          const v = ArrayValue[size() - 1];
          if (lt(LP, v)) {
            pushLow();
          } else if (gt(LP, v)) {
            removeLast();
            pushHigh();
          }
        } else if (t === "L" || t === "HL" || t === "LL") {
          if (gt(last(ArrayValue), LowValue)) {
            removeLast();
            pushLow();
          }
        }
      }
    }
    if (size() === 2) {
      if (ArrayType[0] === "H") {
        Major_HighLevel = ArrayValue[0];
        Major_LowLevel = ArrayValue[1];
      } else if (ArrayType[0] === "L") {
        Major_HighLevel = ArrayValue[1];
        Major_LowLevel = ArrayValue[0];
      }
    }
    if (ArrayValue.length === 1 && Lock0) {
      ArrayTypeAdv.splice(0, 0, "M" + ArrayType[0]);
      ArrayValueAdv.splice(0, 0, ArrayValue[0]);
      ArrayIndexAdv.splice(0, 0, ArrayIndex[0]);
      Lock0 = false;
    }
    if (ArrayValue.length === 2 && Lock1) {
      ArrayTypeAdv.splice(1, 0, "M" + ArrayType[1]);
      ArrayValueAdv.splice(1, 0, ArrayValue[1]);
      ArrayIndexAdv.splice(1, 0, ArrayIndex[1]);
      Lock1 = false;
    }
    if (ArrayValue.length > 1) {
      const lastValue = last(ArrayValue);
      const prev = prevLastValue;
      prevLastValue = lastValue;
      if (neq(prev, lastValue)) {
        const lastType = last(ArrayType);
        const begin = lastType.length - 1;
        const cur = substr(lastType, begin);
        const prevPart = substr(prevLastType, begin);
        prevLastType = lastType;
        if (prevPart !== cur) {
          ArrayTypeAdv.push("m" + lastType);
          ArrayValueAdv.push(lastValue);
          ArrayIndexAdv.push(last(ArrayIndex));
        } else {
          ArrayValueAdv.pop();
          ArrayIndexAdv.pop();
          ArrayValueAdv.push(lastValue);
          ArrayIndexAdv.push(last(ArrayIndex));
        }
      }
    } else {
      prevLastValue = NaN;
    }
    if (ArrayValueAdv.length > 1) {
      const nA = () => ArrayTypeAdv.length;
      const setLast = (t) => {
        ArrayTypeAdv.pop();
        ArrayTypeAdv.push(t);
      };
      const setBeforeLast = (t) => {
        ArrayTypeAdv.splice(nA() - 2, 1);
        ArrayTypeAdv.splice(ArrayValueAdv.length - 2, 0, t);
      };
      const lastT = () => ArrayTypeAdv[nA() - 1];
      const lastV = () => ArrayValueAdv[ArrayValueAdv.length - 1];
      const zzLast = () => "M" + ArrayType[ArrayType.length - 1];
      const zzBeforeLast = () => "M" + ArrayType[ArrayType.length - 2];
      if (gt(close, Major_HighLevel)) {
        const t = lastT();
        if (t === "mL") {
          setLast("ML");
          Major_LowLevel = lastV();
        } else if (t === "mHL" || t === "mLL") {
          setLast(zzLast());
          Major_LowLevel = lastV();
        } else if (t === "mLH" || t === "mHH" || t === "MLH" || t === "MHH") {
          const t2 = ArrayTypeAdv[nA() - 2];
          if (t2 === "mHL" || t2 === "mLL") {
            setBeforeLast(zzBeforeLast());
            Major_LowLevel = ArrayValueAdv[ArrayValueAdv.length - 2];
          }
        }
      }
      if (gt(lastV(), Major_HighLevel)) {
        const t = lastT();
        if (t === "mH") {
          setLast("MH");
          Major_HighLevel = lastV();
        } else if (t === "mLH" || t === "mHH" || t === "MHH") {
          setLast(zzLast());
          Major_HighLevel = lastV();
        }
      }
      if (lt(close, Major_LowLevel)) {
        const t = lastT();
        if (t === "mH") {
          setLast("MH");
          Major_HighLevel = lastV();
        } else if (t === "mLH" || t === "mHH") {
          setLast(zzLast());
          Major_HighLevel = lastV();
        } else if (t === "mHL" || t === "mLL" || t === "MHL" || t === "MLL") {
          const t2 = ArrayTypeAdv[nA() - 2];
          if (t2 === "mLH" || t2 === "mHH") {
            setBeforeLast(zzBeforeLast());
            Major_HighLevel = ArrayValueAdv[ArrayValueAdv.length - 2];
          }
        }
      }
      if (lt(lastV(), Major_LowLevel)) {
        const t = lastT();
        if (t === "mL") {
          setLast("ML");
          Major_LowLevel = lastV();
        } else if (t === "mHL" || t === "mLL" || t === "MLL") {
          setLast(zzLast());
          Major_LowLevel = lastV();
        }
      }
    }
    if (ArrayTypeAdv.length > 2) {
      x_0 = ArrayIndexAdv[ArrayTypeAdv.length - 1];
      y_0 = ArrayValueAdv[ArrayTypeAdv.length - 1];
      t_0 = ArrayTypeAdv[ArrayTypeAdv.length - 1];
    }
    const t0Changed = prevT0 === void 0 || t_0 !== prevT0;
    prevT0 = t_0;
    KINDS.forEach((k, idx) => {
      const p = pointers[idx];
      if (t0Changed && t_0 === k.point) {
        if (p.X_0 === 0) {
          p.X_0 = x_0;
          p.Y_0 = y_0;
        } else if (p.X_1 === 0) {
          p.X_1 = x_0;
          p.Y_1 = y_0;
        } else {
          p.X_0 = p.X_1;
          p.Y_0 = p.Y_1;
          p.X_1 = x_0;
          p.Y_1 = y_0;
        }
      }
      const { X_0, Y_0, X_1, Y_1 } = p;
      const c = checkers[idx];
      const up = k.up;
      const show = cfg[`show${k.key}`];
      const deletePre = cfg[`deletePre${k.key}`];
      if (X_0 !== 0 && X_1 !== 0 && neq(X_0, c.prevX0)) {
        if (up ? gt(Y_1, Y_0) : lt(Y_1, Y_0)) {
          c.Line_Sub = line.new(X_0, Y_0, X_1, Y_1, "bar_index", "none", "transparent");
        }
        for (let j = 1; j <= i - X_0; j++) {
          const cl = bars[i - (i - X_0 - j)].close;
          const price = getPrice(c.Line_Sub, X_0 + j);
          c.Permit = (up ? gt(cl, price) : lt(cl, price)) && c.Permit;
        }
        if (c.Permit) {
          if (show) {
            c.Line_Origin = line.new(
              X_0,
              Y_0,
              X_1,
              Y_1,
              "bar_index",
              cfg[`extend${k.key}`],
              cfg[`color${k.key}`],
              cfg[`style${k.key}`],
              cfg[`width${k.key}`]
            );
          }
          if (c.Line_Sub)
            line.delete(c.Line_Sub);
          if (deletePre && c.prevLineOrigin)
            line.delete(c.prevLineOrigin);
          c.Permit_set = true;
        } else if (c.Line_Sub) {
          line.delete(c.Line_Sub);
        }
        c.Permit = true;
      }
      const priceNow = getPrice(c.Line_Origin, i);
      if ((up ? gt(close, priceNow) : lt(close, priceNow)) && c.Permit_set) {
        line.set_xy2(c.Line_Origin, i + 1, getPrice(c.Line_Origin, i + 1));
      } else {
        c.Permit_set = false;
      }
      const alertBreak = confirmed && c.prevPermitSet === true && !c.Permit_set;
      const p2 = getPrice(c.Line_Origin, i);
      const alertReact = up && gt(close, p2) && lt(bar.low, p2) && confirmed && c.Permit_set || !up && lt(close, p2) && gt(bar.high, p2) && confirmed && c.Permit_set;
      if (alertBreak) {
        const id = `shape${2 * idx}`;
        markers.push(up ? { id, time: bar.time, position: "aboveBar", shape: "triangleDown", color: RED, size: "tiny" } : { id, time: bar.time, position: "belowBar", shape: "triangleUp", color: GREEN, size: "tiny" });
      }
      if (alertReact) {
        const id = `shape${2 * idx + 1}`;
        markers.push(up ? { id, time: bar.time, position: "belowBar", shape: "triangleUp", color: GREEN, size: "tiny" } : { id, time: bar.time, position: "aboveBar", shape: "triangleDown", color: RED, size: "tiny" });
      }
      c.prevX0 = X_0;
      c.prevLineOrigin = c.Line_Origin;
      c.prevPermitSet = c.Permit_set;
    });
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines: line.all().filter((l) => ![l.x1, l.y1, l.x2, l.y2].some((v) => Number.isNaN(v))).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      width: l.width ?? 1,
      style: l.style ?? "solid",
      extend: l.extend
    }))
  };
}
var AutoTrendlinesSupportResistanceSignal = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AutoTrendlinesSupportResistanceSignal,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
