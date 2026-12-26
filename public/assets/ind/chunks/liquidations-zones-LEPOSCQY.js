import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidations-zones.ts
import {
  ta,
  str,
  color,
  Series,
  box,
  label,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  len: 10,
  extend: 40,
  x10: true,
  x25: true,
  x50: true,
  x100: true,
  displayHeatmap: false
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 10 },
  { id: "extend", type: "int", title: "Extend", defval: 40 },
  { id: "x10", type: "bool", title: "10X", defval: true, group: "Liquidation Zones" },
  { id: "x25", type: "bool", title: "25X", defval: true, group: "Liquidation Zones" },
  { id: "x50", type: "bool", title: "50X", defval: true, group: "Liquidation Zones" },
  { id: "x100", type: "bool", title: "100X", defval: true, group: "Liquidation Zones" },
  { id: "displayHeatmap", type: "bool", title: "Display HeatMap", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "Liquidations Zones [ChartPrime]",
  shortTitle: "Liquidations Zones [ChartPrime]",
  overlay: true
};
var MAX_BOXES = 500;
var MAX_LINES = 50;
var MAX_LABELS = 50;
var MAROON = "#880E4F";
var LIME = "#00E676";
var RED = "#FF5252";
var GREEN = "#4CAF50";
var GRAY = "#787B86";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = cfg.len;
  const ext = cfg.extend;
  const heat = cfg.displayHeatmap;
  const fg = foregroundColorOf(chart);
  const lastBarIndex = n - 1;
  const [t1, t2, t3, t4] = heat ? [85, 90, 95, 99] : [80, 85, 90, 95];
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), len, len).toArray().map((v) => v ?? NaN);
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), len, len).toArray().map((v) => v ?? NaN);
  const highest = heat ? ta.highest(new Series(bars, (b) => b.high), 100).toArray().map((v) => v ?? NaN) : [];
  const lowest = heat ? ta.lowest(new Series(bars, (b) => b.low), 100).toArray().map((v) => v ?? NaN) : [];
  resetDrawings({ box: MAX_BOXES, line: MAX_LINES, label: MAX_LABELS });
  const topZones = [];
  const botZones = [];
  const line1 = varDrawing();
  const line2 = varDrawing();
  const label1 = varDrawing();
  const label2 = varDrawing();
  let n1 = NaN;
  let n2 = NaN;
  const drawBoxes = (boxes, x1, top, x2, bottom, c, txt) => {
    boxes.push(box.new(
      x1,
      top,
      x2,
      bottom,
      String(color.new(c, 100)),
      void 0,
      void 0,
      void 0,
      void 0,
      c,
      heat ? "" : txt,
      "normal",
      fg,
      "left"
    ));
  };
  const volumeDetect = (i, topBot, index) => {
    let vol = 0;
    if (lastBarIndex - i < 100) {
      for (let k = 0; k <= index; k++) {
        if (i - k < 0)
          continue;
        const b = bars[i - k];
        vol += topBot ? lt(b.close, b.open) ? -(b.volume ?? NaN) : 0 : gt(b.close, b.open) ? b.volume ?? NaN : 0;
      }
    }
    return vol;
  };
  const delZones = () => {
    let prevL1;
    return (i, zones, topBot, volIndex) => {
      let ran = false;
      let l1;
      if (zones.length > 0) {
        const b = bars[i];
        const prevVolume = i > 0 ? bars[i - 1].volume ?? NaN : NaN;
        const volume = b.volume ?? NaN;
        let l;
        const lastBox = zones[0];
        const volu = topBot ? -volume - prevVolume : volume + prevVolume;
        for (let k = 0; k < zones.length; k++) {
          const id = zones[k];
          box.set_right(id, i + ext);
          const top = box.get_top(id);
          const bot = box.get_bottom(id);
          const cross = topBot ? gt(b.high, top) : lt(b.low, bot);
          if (cross) {
            l = label.new(
              i,
              (box.get_top(lastBox) + box.get_bottom(lastBox)) / 2,
              str.tostring(volu, "volume"),
              "bar_index",
              "price",
              "transparent",
              "label_right",
              topBot ? RED : GREEN
            );
            box.set_right(id, i - 1);
            box.set_bgcolor(id, String(color.new(fg, heat ? 100 : 95)));
            box.set_border_style(id, "dotted");
            box.set_text_color(id, GRAY);
            zones.splice(zones.indexOf(id), 1);
          }
          if (heat && l)
            label.delete(l);
        }
        const vol = volumeDetect(i, topBot, volIndex);
        if (!heat) {
          ran = true;
          l1 = label.new(
            i + ext,
            (box.get_top(lastBox) + box.get_bottom(lastBox)) / 2,
            (topBot ? "Sell Volume: " : "Buy Volume: ") + str.tostring(vol, "volume"),
            "bar_index",
            "price",
            "transparent",
            "label_right",
            fg
          );
          if (prevL1)
            label.delete(prevL1);
        }
        const limit = 4 * (heat ? 200 : 1);
        for (let k = 0; k < zones.length; k++) {
          if (zones.length > limit)
            box.delete(zones.shift());
        }
      }
      if (ran)
        prevL1 = l1;
    };
  };
  const delTop = delZones();
  const delBot = delZones();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (!isNaN(ph[i])) {
      const p = bars[i - len];
      n2 = i - len;
      const one = p.high * 1.01;
      const two = p.high * 1.02;
      const four = p.high * 1.04;
      const ten = p.high * 1.1;
      if (cfg.x100)
        drawBoxes(topZones, i - len, one, lastBarIndex, p.high, String(color.new(MAROON, t1)), "100X");
      if (cfg.x50)
        drawBoxes(topZones, i - len, two, lastBarIndex, one, String(color.new(MAROON, t2)), "50X");
      if (cfg.x25)
        drawBoxes(topZones, i - len, four, lastBarIndex, two, String(color.new(MAROON, t3)), "25X");
      if (cfg.x10)
        drawBoxes(topZones, i - len, ten, lastBarIndex, four, String(color.new(MAROON, t4)), "10X");
    }
    if (!isNaN(pl[i])) {
      const p = bars[i - len];
      n1 = i - len;
      const one = p.low / 1.01;
      const two = p.low / 1.02;
      const four = p.low / 1.04;
      const ten = p.low / 1.1;
      if (cfg.x100)
        drawBoxes(botZones, i - len, p.low, lastBarIndex, one, String(color.new(LIME, t1)), "100X");
      if (cfg.x50)
        drawBoxes(botZones, i - len, one, lastBarIndex, two, String(color.new(LIME, t2)), "50X");
      if (cfg.x25)
        drawBoxes(botZones, i - len, two, lastBarIndex, four, String(color.new(LIME, t3)), "25X");
      if (cfg.x10)
        drawBoxes(botZones, i - len, four, lastBarIndex, ten, String(color.new(LIME, t4)), "10X");
    }
    const volumeIndex1 = lastBarIndex - n1;
    const volumeIndex2 = lastBarIndex - n2;
    const index = gt(volumeIndex2, volumeIndex1) ? volumeIndex2 : volumeIndex1;
    if (heat) {
      const length = 100;
      const prevLabel1 = label1.value;
      const prevLine1 = line1.value;
      label1.value = label.new(
        lastBarIndex + ext,
        highest[i],
        "",
        "bar_index",
        "price",
        String(color.new(MAROON, 20)),
        "label_left",
        fg
      );
      line1.value = line.new(
        lastBarIndex - length,
        highest[i],
        lastBarIndex + ext,
        highest[i],
        "bar_index",
        "none",
        String(color.new(MAROON, 20))
      );
      if (prevLine1)
        line.delete(prevLine1);
      if (prevLabel1)
        label.delete(prevLabel1);
      const prevLabel2 = label2.value;
      const prevLine2 = line2.value;
      label2.value = label.new(
        lastBarIndex + ext,
        lowest[i],
        "",
        "bar_index",
        "price",
        String(color.new(LIME, 40)),
        "label_left",
        fg
      );
      line2.value = line.new(
        lastBarIndex - length,
        lowest[i],
        lastBarIndex + ext,
        lowest[i],
        "bar_index",
        "none",
        String(color.new(LIME, 20))
      );
      if (prevLine2)
        line.delete(prevLine2);
      if (prevLabel2)
        label.delete(prevLabel2);
      const vol1 = volumeDetect(i, true, length);
      const vol2 = volumeDetect(i, false, length);
      label.set_text(label1.value, str.tostring(vol1, "volume"));
      label.set_x(label1.value, lastBarIndex + ext);
      label.set_text(label2.value, str.tostring(vol2, "volume"));
      label.set_x(label2.value, lastBarIndex + ext);
      line.set_x2(line1.value, lastBarIndex + ext);
      line.set_x2(line2.value, lastBarIndex + ext);
    }
    delTop(i, topZones, true, index);
    delBot(i, botZones, false, index);
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: drawn.boxes ?? [],
    labels: drawn.labels ?? [],
    lines: drawn.lines ?? []
  };
}
var LiquidationsZones = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LiquidationsZones,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
