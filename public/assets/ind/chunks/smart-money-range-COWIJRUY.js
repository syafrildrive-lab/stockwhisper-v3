import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/smart-money-range.ts
import {
  ta,
  str,
  color,
  math,
  box,
  label,
  line,
  resetDrawings,
  setDrawingBar,
  Series
} from "oakscriptjs";
var defaultInputs = {
  prd: 30,
  levs: 24,
  ShowVolume: true,
  randomcolor: false,
  Bull: "rgba(66, 240, 127, 0.65)",
  Bear: "rgba(243, 116, 81, 0.3)",
  Showlines: true,
  randomcolor1: false,
  LineZ: "#FFEB3B"
};
var VISUAL = "\u279E Visuals Settings\u{1F538}";
var CORE = "\u279E Main Core Settings \u{1F538}";
var inputConfig = [
  { id: "prd", type: "int", title: "period", defval: 30, group: CORE },
  { id: "levs", type: "int", title: "Volume Levels", defval: 24, tooltip: "Number of the Volume levels to check", group: CORE },
  { id: "ShowVolume", type: "bool", title: "Show Volume \u2753  ", defval: true, inline: "01", group: VISUAL },
  { id: "randomcolor", type: "bool", title: "Random Coloring \u2753  ", defval: false, inline: "01", group: VISUAL },
  { id: "Bull", type: "color", title: "1st", defval: "rgba(66, 240, 127, 0.65)", inline: "01", group: VISUAL },
  { id: "Bear", type: "color", title: "2nd", defval: "rgba(243, 116, 81, 0.3)", inline: "01", group: VISUAL },
  { id: "Showlines", type: "bool", title: "Show Zigzag \u2753    ", defval: true, inline: "02", group: VISUAL },
  { id: "randomcolor1", type: "bool", title: "Random Coloring \u2753  ", defval: false, inline: "02", group: VISUAL },
  { id: "LineZ", type: "color", title: "", defval: "#FFEB3B", inline: "02", group: VISUAL }
];
var plotConfig = [];
var metadata = {
  title: "Smart Money Range [ChartPrime]",
  shortTitle: "SMR [ChartPrime]",
  overlay: true
};
var MAX_BOXES = 500;
var COUNTER_BARS = 2e3;
var BOX_TEXT = "#363A45";
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function* range(from, to) {
  if (isNaN(from) || isNaN(to))
    return;
  if (from <= to)
    for (let i = from; i <= to; i++)
      yield i;
  else
    for (let i = from; i >= to; i--)
      yield i;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = cfg.prd;
  const levs = cfg.levs;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  resetDrawings({ box: MAX_BOXES, line: 50, label: 50 });
  const result = () => {
    const interval = barInterval(bars);
    const T = (index) => barTime(bars, index, interval);
    return {
      metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
      plots: {},
      boxes: box.all().filter((b) => !isNaN(b.left) && !isNaN(b.right) && !isNaN(b.top) && !isNaN(b.bottom)).map((b) => ({
        time1: T(b.left),
        price1: b.top,
        time2: T(b.right),
        price2: b.bottom,
        bgColor: String(b.bgcolor ?? "transparent"),
        borderColor: String(b.border_color ?? "transparent"),
        ...b.text ? { text: b.text } : {},
        textColor: String(b.text_color ?? BOX_TEXT)
      })),
      labels: label.all().filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
        time: T(l.x),
        price: l.y,
        text: l.text ?? "",
        color: "transparent",
        textColor: String(l.textcolor),
        style: "none",
        size: "large"
      })),
      lines: line.all().filter((l) => !isNaN(l.x1) && !isNaN(l.x2) && !isNaN(l.y1) && !isNaN(l.y2)).map((l) => ({
        time1: T(l.x1),
        price1: l.y1,
        time2: T(l.x2),
        price2: l.y2,
        color: String(l.color),
        width: 1,
        style: "dashed"
      }))
    };
  };
  if (n === 0)
    return result();
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const close = bars.map((b) => b.close);
  const last = n - 1;
  const at = (s, k) => last - k >= 0 && last - k < n ? s[last - k] : NaN;
  const atr = A(ta.atr(bars, 30));
  const minBand = bars.map((b, i) => Math.min(atr[i] * 0.3, b.close * (10 / 100)));
  const band = at(minBand, 20) / 2;
  const pvtHi = A(ta.pivothigh(new Series(bars, (b) => b.high), prd, prd));
  const pvtLo = A(ta.pivotlow(new Series(bars, (b) => b.low), prd, prd));
  let phL = NaN;
  let pl = NaN;
  for (let i = 0; i < n; i++) {
    if (!isNaN(pvtHi[i]) && pvtHi[i] !== 0)
      phL = i - prd;
    if (!isNaN(pvtLo[i]) && pvtLo[i] !== 0)
      pl = low[i - prd];
  }
  setDrawingBar(last, true);
  const Count = last - phL;
  let lowestValue = low[last];
  let lowestIndex = last;
  let HighValue = high[last];
  let HighIndex = last;
  const SCR = [];
  for (const i of range(0, Count))
    SCR.push(at(close, i));
  for (const i of range(1, Count)) {
    if (le(at(low, i), lowestValue)) {
      lowestValue = at(low, i);
      lowestIndex = last - i;
    }
    if (ge(at(high, i), HighValue)) {
      HighValue = at(high, i);
      HighIndex = last - i;
    }
  }
  const Points = [0, 0];
  const Counter = (lev, sup = true) => {
    for (let i = 0; i <= COUNTER_BARS; i++) {
      if (sup ? lt(at(low, i + 1), lev) && lt(lev, at(close, i)) : lt(lev, at(high, i + 1)) && lt(at(close, i), lev)) {
        Points[sup ? 0 : 1] += 1;
      }
    }
    return Points[sup ? 0 : 1];
  };
  const Value = Counter(pl);
  const Value2 = Counter(HighValue, false);
  const step = (HighValue - lowestValue) / levs;
  const VPlevels = Array.from({ length: levs + 1 }, (_v, i) => lowestValue + step * i);
  const ticks = new Array(levs).fill(0);
  const Volumes = new Array(levs).fill(0);
  const rnd = () => {
    const c = String(color.rgb(math.random(10, 200), math.random(10, 160), math.random(10, 180)));
    const g = String(color.rgb(math.random(25, 32), math.random(40, 200), math.random(15, 100)));
    return { Col: c, Gcolo: g };
  };
  const { Col, Gcolo } = cfg.randomcolor || cfg.randomcolor1 ? rnd() : { Col: "", Gcolo: "" };
  const LA = last - HighIndex;
  const labelplace = Math.trunc((170 + LA) / 2);
  const lowTop = lowestValue + band * 2;
  box.new(
    lowestIndex,
    lowTop,
    last + 170,
    lowestValue,
    String(color.rgb(9, 155, 99, 50)),
    void 0,
    void 0,
    void 0,
    void 0,
    String(color.rgb(9, 155, 99, 90)),
    void 0,
    void 0,
    BOX_TEXT
  );
  box.new(
    HighIndex,
    HighValue + band * 2,
    last + 170,
    HighValue,
    String(color.rgb(255, 4, 4, 50)),
    void 0,
    void 0,
    void 0,
    void 0,
    String(color.rgb(255, 4, 4, 90)),
    void 0,
    void 0,
    BOX_TEXT
  );
  const newLabel = (x, y, text) => label.new(
    x,
    y,
    text,
    "bar_index",
    "price",
    String(color.new(color.black, 100)),
    "none",
    "#FFFFFF",
    "large"
  );
  newLabel(lowestIndex, lowestValue - band * 13, str.tostring(Value));
  newLabel(last + 135, lowestValue - band * 13, str.tostring(Value + 1));
  newLabel(HighIndex + labelplace, HighValue + band * 10, str.tostring(Value2));
  if (cfg.Showlines) {
    const lc = cfg.randomcolor1 ? Col : cfg.LineZ;
    const zig = (x1, y1, x2, y2) => line.new(x1, y1, x2, y2, "bar_index", "none", lc, "dashed", 1);
    zig(HighIndex, HighValue, lowestIndex + 50, lowTop);
    zig(HighIndex + 2, HighValue, lowestIndex + 52, lowTop);
    zig(lowestIndex + 50, lowTop, HighIndex + (labelplace - 2), HighValue);
    zig(lowestIndex + 52, lowTop, HighIndex + labelplace, HighValue);
    zig(HighIndex + (labelplace - 2), HighValue, last + 133, lowTop);
    zig(HighIndex + labelplace, HighValue, last + 135, lowTop);
    zig(last + 135, lowTop, last + 170, HighValue);
    zig(last + 133, lowTop, last + 168, HighValue);
  }
  for (let i = 0; i < SCR.length; i++) {
    for (let x = 0; x <= VPlevels.length - 2; x++) {
      if (lt(at(low, i + 1), VPlevels[x + 1]) && lt(VPlevels[x], at(close, i))) {
        ticks[x] += 1;
        Volumes[x] += Counter(at(close, x));
        break;
      }
    }
  }
  if (cfg.ShowVolume) {
    const maxTicks = Math.max(...ticks);
    const grad = (c, v) => String(color.from_gradient(v, 0, maxTicks, color.new(c, 70), color.new(c, 35)));
    const rows = ticks.length - 2;
    for (const i of range(0, rows)) {
      const c = grad(cfg.randomcolor ? Col : cfg.Bull, ticks[i]);
      box.new(
        last + 170 + ticks[i],
        VPlevels[i + 1] + band * 2,
        last + 170,
        VPlevels[i] + band * 2,
        c,
        void 0,
        void 0,
        void 0,
        void 0,
        c,
        Volumes[i] > 0 ? str.tostring(Volumes[i], "volume") : "",
        void 0,
        "#FFFFFF"
      );
    }
    for (const i of range(0, rows)) {
      const c = grad(cfg.randomcolor ? Gcolo : cfg.Bear, ticks[i]);
      box.new(
        last + 170 - ticks[i],
        VPlevels[i + 1] + band * 2,
        last + 170,
        VPlevels[i] + band * 2,
        c,
        void 0,
        void 0,
        void 0,
        void 0,
        c,
        str.tostring(ticks[i]),
        void 0,
        "#FFFFFF"
      );
    }
  }
  setDrawingBar(null);
  return result();
}
var SmartMoneyRange = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SmartMoneyRange,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
