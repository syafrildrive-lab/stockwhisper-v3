// src/community/fluidtrades-smc-lite.ts
import { ta, Series, color, setDrawingBar } from "oakscriptjs";
import { executeScript, indicator as declareIndicator, box, line, label, varDrawing } from "oakscriptjs/script";
var defaultInputs = {
  swingLength: 10,
  historyOfDemandToKeep: 20,
  boxWidth: 2.5,
  showZigzag: false,
  showPriceActionLabels: false,
  supplyColor: "rgba(237, 237, 237, 0.3)",
  supplyOutlineColor: "rgba(255, 255, 255, 0.25)",
  demandColor: "rgba(0, 255, 255, 0.3)",
  demandOutlineColor: "rgba(255, 255, 255, 0.25)",
  bosLabelColor: "#FFFFFF",
  poiLabelColor: "#FFFFFF",
  swingTypeColor: "#363A45",
  zigzagColor: "#000000"
};
var inputConfig = [
  { id: "swingLength", type: "int", title: "Swing High/Low Length", defval: 10, min: 1, max: 50, group: "Settings" },
  { id: "historyOfDemandToKeep", type: "int", title: "History To Keep", defval: 20, min: 5, max: 50 },
  { id: "boxWidth", type: "float", title: "Supply/Demand Box Width", defval: 2.5, min: 1, max: 10, step: 0.5, group: "Settings" },
  { id: "showZigzag", type: "bool", title: "Show Zig Zag", defval: false, group: "Visual Settings", inline: "1" },
  { id: "showPriceActionLabels", type: "bool", title: "Show Price Action Labels", defval: false, group: "Visual Settings", inline: "2" },
  { id: "supplyColor", type: "color", title: "Supply", defval: "rgba(237, 237, 237, 0.3)", group: "Visual Settings", inline: "3" },
  { id: "supplyOutlineColor", type: "color", title: "Outline", defval: "rgba(255, 255, 255, 0.25)", group: "Visual Settings", inline: "3" },
  { id: "demandColor", type: "color", title: "Demand", defval: "rgba(0, 255, 255, 0.3)", group: "Visual Settings", inline: "4" },
  { id: "demandOutlineColor", type: "color", title: "Outline", defval: "rgba(255, 255, 255, 0.25)", group: "Visual Settings", inline: "4" },
  { id: "bosLabelColor", type: "color", title: "BOS Label", defval: "#FFFFFF", group: "Visual Settings", inline: "5" },
  { id: "poiLabelColor", type: "color", title: "POI Label", defval: "#FFFFFF", group: "Visual Settings", inline: "7" },
  { id: "swingTypeColor", type: "color", title: "Price Action Label", defval: "#363A45", group: "Visual Settings", inline: "8" },
  { id: "zigzagColor", type: "color", title: "Zig Zag", defval: "#000000", group: "Visual Settings", inline: "9" }
];
var plotConfig = [];
var metadata = {
  title: "FluidTrades - SMC Lite ",
  shortTitle: "FluidTrades - SMC Lite ",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var top = (id) => id ? box.get_top(id) : NaN;
var bottom = (id) => id ? box.get_bottom(id) : NaN;
var deleteBox = (id) => {
  if (id)
    box.delete(id);
};
function addPop(arr, value) {
  arr.unshift(value);
  arr.pop();
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const sl = cfg.swingLength;
  const keep = cfg.historyOfDemandToKeep;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const atr = A(ta.atr(bars, 50));
  const swingHigh = A(ta.pivothigh(highS, sl, sl));
  const swingLow = A(ta.pivotlow(lowS, sl, sl));
  const h = A(ta.highest(highS, sl * 2 + 1));
  const l = A(ta.lowest(lowS, sl * 2 + 1));
  const poiFill = String(color.new(cfg.poiLabelColor, 90));
  const labelFill = String(color.new(cfg.swingTypeColor, 100));
  const zigzagCss = cfg.showZigzag ? cfg.zigzagColor : String(color.new("#ffffff", 100));
  const run = executeScript(() => {
    declareIndicator(metadata.title, { overlay: true, max_labels_count: 500, max_boxes_count: 500, max_lines_count: 500 });
    const swingHighValues = new Array(5).fill(0);
    const swingLowValues = new Array(5).fill(0);
    const swingHighBns = new Array(5).fill(0);
    const swingLowBns = new Array(5).fill(0);
    const currentSupplyBox = new Array(keep).fill(null);
    const currentDemandBox = new Array(keep).fill(null);
    const currentSupplyPoi = new Array(keep).fill(null);
    const currentDemandPoi = new Array(keep).fill(null);
    const supplyBos = new Array(5).fill(null);
    const demandBos = new Array(5).fill(null);
    const swingLabel = (i, values, swingType) => {
      const higher = ge(values[0], values[1]);
      const text = swingType === 1 ? higher ? "HH" : "LH" : higher ? "HL" : "LL";
      label.new(
        i - sl,
        values[0],
        text,
        void 0,
        void 0,
        labelFill,
        swingType === 1 ? "label_down" : "label_up",
        cfg.swingTypeColor,
        "tiny"
      );
    };
    const checkOverlapping = (newPoi, boxArray, atrValue) => {
      const threshold = atrValue * 2;
      let okayToDraw = true;
      for (let k = 0; k <= boxArray.length - 1; k++) {
        const poi = (top(boxArray[k]) + bottom(boxArray[k])) / 2;
        if (ge(newPoi, poi - threshold) && ge(poi + threshold, newPoi)) {
          okayToDraw = false;
          break;
        }
        okayToDraw = true;
      }
      return okayToDraw;
    };
    const supplyDemand = (i, values, bns, boxArray, labelArray, boxType) => {
      const atrBuffer = atr[i] * (cfg.boxWidth / 10);
      const boxLeft = bns[0];
      const boxTop = boxType === 1 ? values[0] : values[0] + atrBuffer;
      const boxBottom = boxType === 1 ? values[0] - atrBuffer : values[0];
      const poi = (boxTop + boxBottom) / 2;
      if (!checkOverlapping(poi, boxArray, atr[i]))
        return;
      deleteBox(boxArray[boxArray.length - 1]);
      addPop(boxArray, box.new(
        boxLeft,
        boxTop,
        i,
        boxBottom,
        boxType === 1 ? cfg.supplyOutlineColor : cfg.demandOutlineColor,
        void 0,
        void 0,
        "right",
        "bar_index",
        boxType === 1 ? cfg.supplyColor : cfg.demandColor,
        boxType === 1 ? "SUPPLY" : "DEMAND",
        "small",
        cfg.poiLabelColor,
        "center",
        "center"
      ));
      deleteBox(labelArray[labelArray.length - 1]);
      addPop(labelArray, box.new(
        boxLeft,
        poi,
        i,
        poi,
        poiFill,
        void 0,
        void 0,
        "right",
        "bar_index",
        poiFill,
        "POI",
        "small",
        cfg.poiLabelColor,
        "left",
        "center"
      ));
    };
    const sdToBos = (i, boxArray, bosArray, labelArray, zoneType) => {
      const close = bars[i].close;
      for (let k = 0; k <= boxArray.length - 1; k++) {
        const id = boxArray[k];
        const level = zoneType === 1 ? top(id) : bottom(id);
        if (!(zoneType === 1 ? ge(close, level) : ge(level, close)) || !id)
          continue;
        addPop(bosArray, box.copy(id));
        const mid = (top(id) + bottom(id)) / 2;
        const bos = bosArray[0];
        box.set_top(bos, mid);
        box.set_bottom(bos, mid);
        box.set_extend(bos, "none");
        box.set_right(bos, i);
        box.set_text(bos, "BOS");
        box.set_text_color(bos, cfg.bosLabelColor);
        box.set_text_size(bos, "small");
        box.set_text_halign(bos, "center");
        box.set_text_valign(bos, "center");
        box.delete(id);
        deleteBox(labelArray[k]);
      }
    };
    let dirUp = false;
    let lastLow = n > 0 ? bars[0].high * 100 : NaN;
    let lastHigh = 0;
    let timeLow = 0;
    let timeHigh = 0;
    const li = varDrawing();
    const drawLine = () => line.new(timeHigh - sl, lastHigh, timeLow - sl, lastLow, "bar_index", void 0, zigzagCss, void 0, 2);
    const deleteLine = () => {
      if (li.value)
        line.delete(li.value);
    };
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      if (!Number.isNaN(swingHigh[i])) {
        addPop(swingHighValues, swingHigh[i]);
        addPop(swingHighBns, i - sl);
        if (cfg.showPriceActionLabels)
          swingLabel(i, swingHighValues, 1);
        supplyDemand(i, swingHighValues, swingHighBns, currentSupplyBox, currentSupplyPoi, 1);
      } else if (!Number.isNaN(swingLow[i])) {
        addPop(swingLowValues, swingLow[i]);
        addPop(swingLowBns, i - sl);
        if (cfg.showPriceActionLabels)
          swingLabel(i, swingLowValues, -1);
        supplyDemand(i, swingLowValues, swingLowBns, currentDemandBox, currentDemandPoi, -1);
      }
      sdToBos(i, currentSupplyBox, supplyBos, currentSupplyPoi, 1);
      sdToBos(i, currentDemandBox, demandBos, currentDemandPoi, -1);
      for (const id of currentSupplyBox)
        if (id)
          box.set_right(id, i + 100);
      for (const id of currentDemandBox)
        if (id)
          box.set_right(id, i + 100);
      const lowBack = i >= sl ? bars[i - sl].low : NaN;
      const highBack = i >= sl ? bars[i - sl].high : NaN;
      const isMin = eq(l[i], lowBack);
      const isMax = eq(h[i], highBack);
      if (dirUp) {
        if (isMin && gt(lastLow, lowBack)) {
          lastLow = lowBack;
          timeLow = i;
          deleteLine();
          li.value = drawLine();
        }
        if (isMax && gt(highBack, lastLow)) {
          lastHigh = highBack;
          timeHigh = i;
          dirUp = false;
          li.value = drawLine();
        }
      }
      if (!dirUp) {
        if (isMax && gt(highBack, lastHigh)) {
          lastHigh = highBack;
          timeHigh = i;
          deleteLine();
          li.value = drawLine();
        }
        if (isMin && gt(lastHigh, lowBack)) {
          lastLow = lowBack;
          timeLow = i;
          dirUp = true;
          li.value = drawLine();
          if (isMax && gt(highBack, lastLow)) {
            lastHigh = highBack;
            timeHigh = i;
            dirUp = false;
            li.value = drawLine();
          }
        }
      }
    }
    setDrawingBar(null);
  }, bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: run.result.lines ?? [],
    boxes: run.result.boxes ?? [],
    labels: run.result.labels ?? []
  };
}
var FluidtradesSmcLite = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FluidtradesSmcLite,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
