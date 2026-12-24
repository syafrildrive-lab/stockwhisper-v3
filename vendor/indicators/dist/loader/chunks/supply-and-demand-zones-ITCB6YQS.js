import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/supply-and-demand-zones.ts
import { ta, str, color, array } from "oakscriptjs";
var defaultInputs = {
  colSupply: "#FF9800",
  colDemand: "#009fd4"
};
var inputConfig = [
  { id: "colSupply", type: "color", title: "Supply", defval: "#FF9800" },
  { id: "colDemand", type: "color", title: "Demand", defval: "#009fd4" }
];
var plotConfig = [];
var metadata = {
  title: "Supply and Demand Zones [BigBeluga]",
  shortTitle: "Supply and Demand Zones [BigBeluga]",
  overlay: true
};
var MAX_BOXES = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function removeAt(arr, index) {
  const k = index < 0 ? arr.length + index : index;
  if (k < 0 || k >= arr.length)
    throw new Error(`Index ${index} is out of bounds, array size is ${arr.length}`);
  arr.splice(k, 1);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atrArr = ta.atr(bars, 200).toArray();
  const volume = bars.map((b) => b.volume ?? NaN);
  const bear = bars.map((b) => lt(b.close, b.open));
  const bull = bars.map((b) => gt(b.close, b.open));
  const alive = [];
  const newBox = (b) => {
    const o = { ...b, deleted: false };
    alive.push(o);
    if (alive.length > MAX_BOXES + 5) {
      for (const old of alive.splice(0, alive.length - MAX_BOXES))
        old.deleted = true;
    }
    return o;
  };
  const deleteBox = (b) => {
    if (b.deleted)
      return;
    b.deleted = true;
    alive.splice(alive.indexOf(b), 1);
  };
  const topOf = (b) => b.deleted ? NaN : b.top;
  const bottomOf = (b) => b.deleted ? NaN : b.bottom;
  const vol = [];
  const bearBoxes = [];
  const bullBoxes = [];
  const bullDelta = [];
  const bearDelta = [];
  let countBear = 0;
  let countBull = 0;
  let extraVolPrev = false;
  const create = (i, supply, atr) => {
    const same = supply ? bear : bull;
    const other = supply ? bull : bear;
    let delta = 0;
    for (let k = 0; k <= 5; k++) {
      const j = i - k;
      if (j >= 0 && other[j]) {
        const bar = bars[j];
        const text = (supply ? "Supply: " : "Demand: ") + str.tostring(delta, "volume");
        const box = supply ? newBox({ left: j, top: bar.low + atr, right: i, bottom: bar.low, bg: null, border: cfg.colSupply, width: 2, dashed: false, text, extendRight: false }) : newBox({ left: j, top: bar.high, right: i, bottom: bar.high - atr, bg: null, border: cfg.colDemand, width: 2, dashed: false, text, extendRight: false });
        (supply ? bearBoxes : bullBoxes).push(box);
        (supply ? bearDelta : bullDelta).push(delta);
        return true;
      }
      const v = j >= 0 ? volume[j] : NaN;
      delta += j >= 0 && same[j] ? supply ? -v : v : supply ? v : -v;
    }
    return false;
  };
  const update = (i, supply) => {
    const bar = bars[i];
    const boxes = supply ? bearBoxes : bullBoxes;
    const deltas = supply ? bearDelta : bullDelta;
    const bg = String(color.new(supply ? cfg.colSupply : cfg.colDemand, 90));
    for (let p = 0; p < boxes.length; p++) {
      const b = boxes[p];
      const k = boxes.indexOf(b);
      let buy = 0;
      let sell = 0;
      for (const v of bullDelta)
        buy += Math.abs(v);
      for (const v of bearDelta)
        sell += Math.abs(v);
      const tot = buy + sell;
      const d = deltas[k];
      const share = d / tot * 100;
      if (!b.deleted) {
        b.text = (supply ? "Supply: " : "Demand: ") + str.tostring(d, "volume") + " | " + str.tostring(supply ? Math.abs(share) : share, "percent");
        b.right = i + 100;
        b.extendRight = true;
        b.bg = bg;
      }
      const top = topOf(b);
      const bot = bottomOf(b);
      if (supply ? gt(bar.close, top) : lt(bar.close, bot)) {
        deleteBox(b);
        removeAt(boxes, boxes.indexOf(b));
        removeAt(deltas, boxes.indexOf(b));
      }
      if (!b.deleted && gt(b.right - b.left - 15, 20)) {
        const edge = supply ? bot : top;
        if (gt(bar.high, edge) && lt(bar.low, edge)) {
          b.dashed = true;
          b.width = 1;
        }
      }
    }
    for (let a = 0; a <= boxes.length - 1; a++) {
      const lvl = boxes[a];
      const top = topOf(lvl);
      const bot = bottomOf(lvl);
      for (let j = 0; j <= boxes.length - 1; j++) {
        if (a === j)
          continue;
        const level = supply ? topOf(boxes[j]) : bottomOf(boxes[j]);
        if (lt(level, top) && gt(level, bot)) {
          deleteBox(lvl);
          removeAt(boxes, boxes.indexOf(lvl));
          removeAt(deltas, boxes.indexOf(lvl));
        }
      }
    }
    if (boxes.length > 5) {
      deleteBox(boxes.shift());
      deltas.shift();
    }
  };
  for (let i = 0; i < n; i++) {
    vol.push(volume[i]);
    if (vol.length > 1e3)
      vol.shift();
    const extraVol = gt(volume[i], array.avg(vol));
    const atr = (atrArr[i] ?? NaN) * 2;
    const three = (side) => i >= 2 && side[i] && side[i - 1] && side[i - 2];
    if (three(bear) && extraVolPrev && countBear === 0 && create(i, true, atr))
      countBear = 1;
    if (countBear >= 1)
      countBear += 1;
    if (countBear >= 15)
      countBear = 0;
    if (three(bull) && extraVolPrev && countBull === 0 && create(i, false, atr))
      countBull = 1;
    if (countBull >= 1)
      countBull += 1;
    if (countBull >= 15)
      countBull = 0;
    update(i, true);
    update(i, false);
    extraVolPrev = extraVol;
  }
  const tables = [];
  if (n > 0) {
    tables.push({
      position: "bottom_right",
      columns: 10,
      rows: 10,
      bgColor: backgroundColorOf(chart),
      cells: [
        { column: 0, row: 0, text: "Total Supply:", textHAlign: "left", textColor: cfg.colSupply, textSize: "auto" },
        { column: 0, row: 1, text: "Total Demand:", textHAlign: "left", textColor: cfg.colDemand, textSize: "auto" },
        { column: 1, row: 0, text: str.tostring(array.sum(bearDelta)), textColor: cfg.colSupply, textSize: "auto" },
        { column: 1, row: 1, text: str.tostring(array.sum(bullDelta)), textColor: cfg.colDemand, textSize: "auto" }
      ]
    });
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a box with an na coordinate is not drawn
    boxes: alive.filter((b) => !Number.isNaN(b.top) && !Number.isNaN(b.bottom)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: b.bg ?? "transparent",
      borderColor: b.border,
      borderWidth: b.width,
      ...b.dashed ? { borderStyle: "dashed" } : {},
      text: b.text,
      textColor: "#FFFFFF",
      textSize: "normal",
      textHAlign: "right",
      ...b.extendRight ? { extend: "right" } : {}
    })),
    tables
  };
}
var SupplyAndDemandZones = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SupplyAndDemandZones,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
