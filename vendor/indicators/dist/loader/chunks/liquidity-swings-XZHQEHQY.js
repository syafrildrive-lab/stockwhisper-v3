import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/liquidity-swings.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  length: 14,
  area: "Wick Extremity",
  intraPrecision: false,
  intrabarTf: "1",
  filterOptions: "Count",
  filterValue: 0,
  showTop: true,
  topCss: "#FF5252",
  topAreaCss: "rgba(255, 82, 82, 0.5)",
  showBtm: true,
  btmCss: "#00897B",
  btmAreaCss: "rgba(0, 137, 123, 0.5)",
  labelSize: "Tiny"
};
var inputConfig = [
  { id: "length", type: "int", title: "Pivot Lookback", defval: 14 },
  { id: "area", type: "string", title: "Swing Area", defval: "Wick Extremity", options: ["Wick Extremity", "Full Range"] },
  { id: "intraPrecision", type: "bool", title: "Intrabar Precision", defval: false, inline: "intrabar" },
  { id: "intrabarTf", type: "timeframe", title: "", defval: "1", inline: "intrabar" },
  { id: "filterOptions", type: "string", title: "Filter Areas By", defval: "Count", options: ["Count", "Volume"], inline: "filter" },
  { id: "filterValue", type: "float", title: "", defval: 0, inline: "filter" },
  { id: "showTop", type: "bool", title: "Swing High", defval: true, inline: "top", group: "Style" },
  { id: "topCss", type: "color", title: "", defval: "#FF5252", inline: "top", group: "Style" },
  { id: "topAreaCss", type: "color", title: "Area", defval: "rgba(255, 82, 82, 0.5)", inline: "top", group: "Style" },
  { id: "showBtm", type: "bool", title: "Swing Low", defval: true, inline: "btm", group: "Style" },
  { id: "btmCss", type: "color", title: "", defval: "#00897B", inline: "btm", group: "Style" },
  { id: "btmAreaCss", type: "color", title: "Area", defval: "rgba(0, 137, 123, 0.5)", inline: "btm", group: "Style" },
  { id: "labelSize", type: "string", title: "Labels Size", defval: "Tiny", options: ["Tiny", "Small", "Normal"], group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Swings [LuxAlgo]",
  shortTitle: "Liquidity Swings [LuxAlgo]",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  if (cfg.intraPrecision) {
    throw new Error('Liquidity Swings: "Intrabar Precision" needs the bars of a lower timeframe, which the chart bars do not have');
  }
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const filterValue = cfg.filterValue;
  const byVolume = cfg.filterOptions === "Volume";
  const fullRange = cfg.area === "Full Range";
  const labelSize = cfg.labelSize === "Small" ? "small" : cfg.labelSize === "Normal" ? "normal" : "tiny";
  const phArr = ta.pivothigh(new Series(bars, (b) => b.high), length, length).toArray();
  const plArr = ta.pivotlow(new Series(bars, (b) => b.low), length, length).toArray();
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  const side = (isTop) => {
    const show = isTop ? cfg.showTop : cfg.showBtm;
    const css = isTop ? cfg.topCss : cfg.btmCss;
    const areaCss = isTop ? cfg.topAreaCss : cfg.btmAreaCss;
    const pivots = isTop ? phArr : plArr;
    let top = NaN;
    let btm = NaN;
    let crossed = null;
    let x1 = 0;
    const areaBox = varDrawing();
    let count = 0;
    let vol = 0;
    const zone = varDrawing();
    const lvl = varDrawing();
    const lbl = varDrawing();
    const zoneCross = callsite.crossover();
    const labelCross = callsite.crossover();
    let prevTarget = NaN;
    let prevCrossed = null;
    return (i) => {
      if (i === 0) {
        areaBox.value = box.new(
          NaN,
          NaN,
          NaN,
          NaN,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          String(color.new(areaCss, 80))
        );
      }
      const area = areaBox.value;
      const p = pivots[i] ?? NaN;
      const isPivot = !isNaN(p) && p !== 0;
      const b = bars[i];
      const back = i >= length ? bars[i - length] : null;
      if (isPivot) {
        count = 0;
        vol = 0;
      } else {
        const inside = back !== null && lt(back.low, top) && gt(back.high, btm);
        vol += inside ? back.volume ?? NaN : 0;
        count += inside ? 1 : 0;
      }
      if (isPivot && show) {
        if (isTop) {
          top = back.high;
          btm = fullRange ? back.low : Math.max(back.close, back.open);
        } else {
          top = fullRange ? back.high : Math.min(back.close, back.open);
          btm = back.low;
        }
        x1 = i - length;
        crossed = false;
        box.set_lefttop(area, x1, top);
        box.set_rightbottom(area, x1, btm);
      } else {
        if (isTop ? gt(b.close, top) : lt(b.close, btm))
          crossed = true;
        box.set_right(area, crossed ? x1 : i + 3);
      }
      if (!show)
        return;
      const target = byVolume ? vol : count;
      const above = gt(target, filterValue);
      if (zoneCross(target, filterValue)) {
        zone.value = box.new(x1, top, x1 + count, btm, "transparent", void 0, void 0, void 0, void 0, areaCss);
      }
      if (above && zone.value)
        box.set_right(zone.value, x1 + count);
      const value = isTop ? top : btm;
      if (isPivot) {
        if (lt(prevTarget, filterValue)) {
          if (lvl.value)
            line.delete(lvl.value);
        } else if (!prevCrossed && lvl.value) {
          line.set_x2(lvl.value, i - length);
        }
        lvl.value = line.new(i - length, value, i, value, "bar_index", void 0, "transparent");
      }
      const level = lvl.value;
      if (level) {
        if (!prevCrossed)
          line.set_x2(level, i + 3);
        if (crossed && !prevCrossed) {
          line.set_x2(level, i);
          line.set_style(level, "dashed");
        }
        if (above)
          line.set_color(level, css);
      }
      prevTarget = target;
      prevCrossed = crossed;
      if (labelCross(target, filterValue)) {
        lbl.value = label.new(
          x1,
          value,
          str.tostring(vol, "volume"),
          "bar_index",
          "price",
          "#00000000",
          isTop ? "label_down" : "label_up",
          css,
          labelSize
        );
      }
      if (above && lbl.value)
        label.set_text(lbl.value, str.tostring(vol, "volume"));
    };
  };
  const high = side(true);
  const low = side(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    high(i);
    low(i);
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a line or a box with an na coordinate is not drawn
    lines: line.all().filter((l) => !isNaN(l.y1)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color ?? "transparent"),
      ...l.style === "dashed" ? { style: "dashed" } : {}
    })),
    boxes: box.all().filter((b) => !isNaN(b.left) && !isNaN(b.top) && !isNaN(b.bottom)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: "transparent"
    })),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: "#00000000",
      textColor: String(l.textcolor),
      style: l.style,
      size: labelSize
    }))
  };
}
var LiquiditySwings = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LiquiditySwings,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
