import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/double-zig-zag-with-hhll.ts
var defaultInputs = {
  prd1: 8,
  prd2: 20,
  showzz: "Show Both",
  showhhll: "Show Both",
  upcol1: "#00E676",
  dncol1: "#FF5252",
  upcol2: "#2196F3",
  dncol2: "#9C27B0",
  txtcol: "#363A45",
  zz1style: "Dashed",
  zz1width: 2,
  zz2width: 3
};
var inputConfig = [
  { id: "prd1", type: "int", title: "ZigZag Period 1", defval: 8, min: 2, max: 20 },
  { id: "prd2", type: "int", title: "ZigZag Period 2", defval: 20, min: 2, max: 50 },
  {
    id: "showzz",
    type: "string",
    title: "Show Zig Zags",
    defval: "Show Both",
    options: ["Show Zig Zag 1", "Show Zig Zag 2", "Show Both", "Show None"]
  },
  {
    id: "showhhll",
    type: "string",
    title: "Show HHLL",
    defval: "Show Both",
    options: ["Show HHLL 1", "Show HHLL 2", "Show Both", "Show None"]
  },
  { id: "upcol1", type: "color", title: "Zig Zag 1 Up Color", defval: "#00E676" },
  { id: "dncol1", type: "color", title: "Zig Zag 1 Down Color", defval: "#FF5252" },
  { id: "upcol2", type: "color", title: "Zig Zag 2 Up Color", defval: "#2196F3" },
  { id: "dncol2", type: "color", title: "Zig Zag 2 Down Color", defval: "#9C27B0" },
  { id: "txtcol", type: "color", title: "Text Color", defval: "#363A45" },
  { id: "zz1style", type: "string", title: "Zig Zag 1 Line Style", defval: "Dashed", options: ["Dashed", "Dotted"] },
  { id: "zz1width", type: "int", title: "Zig zag 1 Line Width", defval: 2, min: 1, max: 4 },
  { id: "zz2width", type: "int", title: "Zig zag 2 Line Width", defval: 3, min: 1, max: 6 }
];
var plotConfig = [];
var metadata = {
  title: "Double Zig Zag with HHLL",
  shortTitle: "Double Zig Zag with HHLL",
  overlay: true
};
var MAX_OBJECTS = 50;
var MAX_ARRAY_SIZE = 10;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var truthy = (x) => !isNaN(x) && x !== 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const one = cfg.showzz === "Show Zig Zag 1" || cfg.showzz === "Show Both";
  const two = cfg.showzz === "Show Zig Zag 2" || cfg.showzz === "Show Both";
  const hhll1 = cfg.showhhll === "Show HHLL 1" || cfg.showhhll === "Show Both";
  const hhll2 = cfg.showhhll === "Show HHLL 2" || cfg.showhhll === "Show Both";
  const configs = [
    {
      prd: cfg.prd1,
      upcol: cfg.upcol1,
      dncol: cfg.dncol1,
      showLine: one,
      showLabel: hhll1,
      width: cfg.zz1width,
      style: cfg.zz1style === "Dashed" ? "dashed" : "dotted"
    },
    { prd: cfg.prd2, upcol: cfg.upcol2, dncol: cfg.dncol2, showLine: two, showLabel: hhll2, width: cfg.zz2width, style: "solid" }
  ];
  const limit = (list, v) => {
    if (list.length <= MAX_OBJECTS + 5)
      return;
    const held = (o) => v.z.some((z) => z.zzline === o || z.zzlabel === o);
    for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
      if (held(list[k]))
        k++;
      else
        list.splice(k, 1)[0].deleted = true;
    }
  };
  const remove = (list, o) => {
    if (o && !o.deleted) {
      o.deleted = true;
      list.splice(list.indexOf(o), 1);
    }
  };
  const add = (zz, value, bindex) => {
    zz.unshift(bindex);
    zz.unshift(value);
    if (zz.length > MAX_ARRAY_SIZE) {
      zz.pop();
      zz.pop();
    }
  };
  const zigzag = (s, g, i, bars) => {
    const c = configs[g];
    const v = s.vars;
    const st = v.z[g];
    const zz = st.zz;
    const hi = bars[i].high;
    const lo = bars[i].low;
    const hh = s.hb[g].step(hi);
    const ll = s.lb[g].step(lo);
    const ph = Number.isFinite(hi) && hh === hi ? hi : NaN;
    const pl = Number.isFinite(lo) && ll === lo ? lo : NaN;
    st.dir = truthy(ph) && isNaN(pl) ? 1 : truthy(pl) && isNaN(ph) ? -1 : st.dir;
    const dir = st.dir;
    const old = zz.slice();
    const dirChanged = dir - st.prevDir;
    st.prevDir = dir;
    if (truthy(ph) || truthy(pl)) {
      const value = dir === 1 ? ph : pl;
      if (truthy(dirChanged)) {
        add(zz, value, i);
      } else if (zz.length === 0) {
        add(zz, value, i);
      } else if (dir === 1 && gt(value, zz[0]) || dir === -1 && lt(value, zz[0])) {
        zz[0] = value;
        zz[1] = i;
      }
    }
    if (zz.length >= 6) {
      if (ne(zz[0], old[0]) || ne(zz[1], old[1])) {
        if (eq(zz[2], old[2]) && eq(zz[3], old[3])) {
          remove(v.lines, st.zzline);
          remove(v.labels, st.zzlabel);
        }
        if (c.showLine) {
          const l = {
            x1: Math.round(zz[1]),
            y1: zz[0],
            x2: Math.round(zz[3]),
            y2: zz[2],
            color: dir === 1 ? c.upcol : c.dncol,
            width: c.width,
            style: c.style,
            deleted: false
          };
          v.lines.push(l);
          st.zzline = l;
          limit(v.lines, v);
        }
        if (c.showLabel) {
          const text = dir === 1 ? gt(zz[0], zz[4]) ? "HH" : "LH" : lt(zz[0], zz[4]) ? "LL" : "HL";
          const labelcol = dir === 1 ? gt(zz[0], zz[4]) ? c.upcol : c.dncol : lt(zz[0], zz[4]) ? c.dncol : c.upcol;
          const l = {
            x: Math.round(zz[1]),
            y: zz[0],
            text,
            color: labelcol,
            style: dir === 1 ? "label_down" : "label_up",
            deleted: false
          };
          v.labels.push(l);
          st.zzlabel = l;
          limit(v.labels, v);
        }
      }
    }
  };
  return {
    init() {
      const zState = () => ({ dir: 0, prevDir: NaN, zz: [], zzline: null, zzlabel: null });
      const s = {
        hb: configs.map((c) => new WindowExtreme(false, c.prd)),
        lb: configs.map((c) => new WindowExtreme(true, c.prd)),
        steps: [],
        vars: { z: [zState(), zState()], lines: [], labels: [] },
        lists: [],
        series: []
      };
      s.steps = [...s.hb, ...s.lb];
      return s;
    },
    bar(s, i, bars) {
      zigzag(s, 0, i, bars);
      zigzag(s, 1, i, bars);
    },
    // the drawings are changed in place (moved, deleted): copied with the zig zags pointing at the copies
    copyVars(v) {
      const lineMap = /* @__PURE__ */ new Map();
      const labelMap = /* @__PURE__ */ new Map();
      const lines = v.lines.map((l) => {
        const c = { ...l };
        lineMap.set(l, c);
        return c;
      });
      const labels = v.labels.map((l) => {
        const c = { ...l };
        labelMap.set(l, c);
        return c;
      });
      const z = v.z.map((st) => ({
        ...st,
        zz: st.zz.slice(),
        zzline: st.zzline ? lineMap.get(st.zzline) ?? { ...st.zzline } : null,
        zzlabel: st.zzlabel ? labelMap.get(st.zzlabel) ?? { ...st.zzlabel } : null
      }));
      return { z, lines, labels };
    },
    result(s, bars) {
      const { lines, labels } = s.vars;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: lines.map((l) => ({
          time1: bars[l.x1].time,
          price1: l.y1,
          time2: bars[l.x2].time,
          price2: l.y2,
          color: l.color,
          width: l.width,
          ...l.style !== "solid" ? { style: l.style } : {}
        })),
        labels: labels.map((l) => ({
          time: bars[l.x].time,
          price: l.y,
          text: l.text,
          color: l.color,
          textColor: cfg.txtcol,
          style: l.style
        }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var DoubleZigZagWithHhll = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DoubleZigZagWithHhll,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
