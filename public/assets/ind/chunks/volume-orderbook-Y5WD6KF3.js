import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-orderbook.ts
import { array, str, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  rows: 10,
  mult: 0.5,
  poc: false,
  tbl: false,
  left: 5,
  tbli: false
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "rows", type: "int", title: "Rows", defval: 10, min: 0, max: 50, inline: "rows" },
  { id: "mult", type: "float", title: "Width", defval: 0.5, min: 0.1, max: 10, step: 0.05, inline: "rows" },
  { id: "poc", type: "bool", title: "POC", defval: false, inline: "rows" },
  { id: "tbl", type: "bool", title: "Table", defval: false, inline: "table" },
  { id: "left", type: "int", title: "Left", defval: 5, min: 0, max: 50, step: 5, inline: "table" },
  { id: "tbli", type: "bool", title: "Grid", defval: false, inline: "table" }
];
var plotConfig = [];
var metadata = {
  title: "Volume Orderbook (Zeiierman)",
  shortTitle: "Volume Orderbook (Zeiierman)",
  overlay: true
};
var MAX_ARRAY = 1e5;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const rows = Math.trunc(cfg.rows);
  const left = Math.trunc(cfg.left);
  const source = (b) => {
    switch (cfg.src) {
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "hlcc4":
        return (b.high + b.low + b.close + b.close) / 4;
      default:
        return b.close;
    }
  };
  const checkGrowth = (i, src, from, step, up, size) => {
    let lvl = from;
    let count = 0;
    while (up ? gt(src, lvl) : lt(src, lvl)) {
      const next = up ? lvl + step : lvl - step;
      count++;
      if (next === lvl || size + count > MAX_ARRAY) {
        throw new Error(up ? `Error on bar ${i}: Loop takes too long to execute (> 500 ms)` : `Error on bar ${i}: Array is too large. Maximum size is ${MAX_ARRAY}.`);
      }
      lvl = next;
    }
  };
  return {
    init() {
      return { steps: [], lists: [], series: [], vars: { step: 0, levels: [], volumes: [] } };
    },
    copyVars: (v) => ({ step: v.step, levels: v.levels.slice(), volumes: v.volumes.slice() }),
    bar(s, i, bars) {
      const v = s.vars;
      const levels = v.levels;
      const volumes = v.volumes;
      const bar = bars[i];
      const src = source(bar);
      const volume = bar.volume ?? NaN;
      if (i === 0)
        v.step = (bar.high - bar.low) * cfg.mult;
      const step = v.step;
      if (levels.length <= 0) {
        levels.push(src + step);
        levels.push(src - step);
        volumes.push(volume);
      } else {
        let found = false;
        for (let k = 0; k <= levels.length - 2; k++) {
          if (lt(src, levels[k]) && gt(src, levels[k + 1])) {
            volumes[k] = volumes[k] + volume;
            found = true;
            break;
          }
        }
        if (!found) {
          if (gt(src, levels[0])) {
            let lvl = levels[0];
            checkGrowth(i, src, lvl, step, true, levels.length);
            const addLevels = [];
            while (gt(src, lvl)) {
              addLevels.push(lvl + step);
              lvl = lvl + step;
            }
            addLevels.push(lvl + step);
            levels.unshift(...addLevels.reverse());
            volumes.unshift(volume, ...new Array(addLevels.length - 1).fill(0));
          } else if (lt(src, levels[levels.length - 1])) {
            let lvl = levels[levels.length - 1];
            checkGrowth(i, src, lvl, step, false, levels.length);
            while (lt(src, lvl)) {
              levels.push(lvl - step);
              volumes.push(0);
              lvl = lvl - step;
            }
            levels.push(lvl - step);
            volumes.push(volume);
          }
        }
      }
    },
    // barstate.islast: the boxes and lines of the last bar, from the levels at its end
    result(s, bars, chart) {
      const n = bars.length;
      const boxes = [];
      const lines = [];
      if (n > 0) {
        const { levels, volumes } = s.vars;
        const i = n - 1;
        const src = source(bars[i]);
        const interval = barInterval(bars);
        const T = (index) => barTime(bars, index, interval);
        const vols = new Array(rows * 2 + 1).fill(NaN);
        const made = new Array(rows * 2 + 2).fill(null);
        for (let k = 0; k <= levels.length - 2; k++) {
          if (!(lt(src, levels[k]) && gt(src, levels[k + 1])))
            continue;
          for (let x = 0; x <= Math.min(volumes.length - 1, rows * 2); x++) {
            vols[x] = k - rows + x < volumes.length - 1 ? volumes[Math.max(0, k - rows + x)] : 0;
          }
          const vol = array.copy(vols);
          array.sort(vols);
          for (let x = 0; x <= rows * 2; x++) {
            if (!(k - rows + x < levels.length - 1))
              continue;
            const col = x < rows ? color.red : x > rows ? color.lime : color.gray;
            const rank = array.indexof(vols, vol[x]);
            const grade = String(color.from_gradient(rank, 0, vols.length, color.new(col, 80), color.new(col, 40)));
            made[x] = {
              time1: T(i + left + rows * 2 - rank),
              price1: levels[Math.max(0, k - rows + x)],
              time2: T(i + left + rows * 2 + rank),
              price2: levels[Math.max(1, k - rows + x + 1)],
              borderColor: grade,
              bgColor: grade,
              borderStyle: "dotted",
              text: str.tostring(vol[x], "volume"),
              textColor: foregroundColorOf(chart),
              ...cfg.poc && rank === rows * 2 ? { extend: "left" } : {}
            };
            if (cfg.tbli && k - rows + x >= 0) {
              const y = levels[k - rows + x];
              lines.push({
                time1: T(i + left),
                price1: y,
                time2: T(Math.min(i + left + rows * 2 + vols.length - 1, i + 500)),
                price2: y,
                color: String(color.gray)
              });
            }
          }
          if (cfg.tbl) {
            const top = made[0] ? made[0].price1 : NaN;
            const bottom = made[rows * 2] ? made[rows * 2].price2 : NaN;
            made[rows * 2 + 1] = {
              time1: T(i + left),
              price1: top,
              time2: T(i + left + rows * 2 + vols.length - 1),
              price2: bottom,
              borderColor: String(color.gray),
              borderWidth: 2,
              bgColor: "transparent"
            };
          }
        }
        for (const b of made)
          if (b && !isNaN(b.price1) && !isNaN(b.price2))
            boxes.push(b);
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        boxes,
        lines
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var VolumeOrderbook = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeOrderbook,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
