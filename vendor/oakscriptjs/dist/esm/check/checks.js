const visible = (c) => !!c && c !== 'transparent' && !/^#[0-9a-f]{6}00$/i.test(c) && !/,\s*0\s*\)$/.test(c);
/** The bars of each signal output of a run. */
export function signalBars(run, bars) {
    const index = new Map(bars.map((b, i) => [b.time, i]));
    const of = (times) => [...new Set(times.map((t) => index.get(t)).filter((i) => i !== undefined))].sort((a, b) => a - b);
    const r = run.result;
    const out = [];
    for (const s of run.shapeConfig) {
        out.push({ kind: s.kind === 'char' ? 'char' : 'shape', id: s.id, title: s.title ?? s.id, bars: of((r.markers ?? []).filter((m) => m.id === s.id).map((m) => m.time)) });
    }
    for (const a of run.arrowConfig) {
        const times = (r.arrows ?? []).filter((x) => x.id === a.id && x.value !== 0 && !Number.isNaN(x.value)).map((x) => x.time);
        out.push({ kind: 'arrow', id: a.id, title: a.title ?? a.id, bars: of(times) });
    }
    for (const b of run.barColorConfig) {
        const list = b.kind === 'bgcolor' ? (r.bgColors ?? []) : (r.barColors ?? []);
        const times = list.filter((x) => (x.id === undefined || x.id === b.id) && visible(x.color)).map((x) => x.time);
        out.push({ kind: b.kind, id: b.id, title: b.title ?? b.id, bars: of(times) });
    }
    for (const a of r.alerts ?? [])
        out.push({ kind: 'alertcondition', id: a.id, title: a.title ?? a.id, bars: of(a.times) });
    return out;
}
const lower = (s) => (s ?? '').trim().toLowerCase();
/** Runs a check function on a run; returns its items (an exception is a failed item). */
export function runChecks(fn, run, bars, inputs, trades, label = 'checks') {
    const items = [];
    const index = new Map(bars.map((b, i) => [b.time, i]));
    const signals = signalBars(run, bars);
    const plots = new Map();
    const find = (list, name) => list.find((x) => lower(x.id) === lower(name)) ?? list.find((x) => lower(x.title) === lower(name));
    const t = {
        bars,
        n: bars.length,
        trades,
        result: run.result,
        plot(name) {
            const p = find(run.plotConfig, name);
            if (!p)
                throw new Error(`t.plot("${name}"): no plot with this id or title (plots: ${run.plotConfig.map((x) => `"${x.title ?? x.id}"`).join(', ') || 'none'})`);
            const cached = plots.get(p.id);
            if (cached)
                return cached;
            const values = new Array(bars.length).fill(null);
            let colors;
            for (const pt of (run.result.plots[p.id] ?? [])) {
                const i = index.get(pt.time);
                if (i === undefined)
                    continue;
                values[i] = pt.value;
                if (pt.color !== undefined)
                    (colors ??= new Array(bars.length).fill(null))[i] = pt.color;
            }
            const plot = { id: p.id, title: p.title ?? p.id, values, ...(colors ? { colors } : {}), at: (i) => values[i] ?? null };
            plots.set(p.id, plot);
            return plot;
        },
        signal(name) {
            const s = find(signals, name);
            if (!s)
                throw new Error(`t.signal("${name}"): no signal with this id or title (signals: ${signals.map((x) => `"${x.title}"`).join(', ') || 'none'})`);
            const on = new Set(s.bars);
            return { kind: s.kind, id: s.id, title: s.title, bars: s.bars, on: (i) => on.has(i) };
        },
        input(name) {
            const i = find(run.inputConfig, name);
            if (!i)
                throw new Error(`t.input("${name}"): no input with this id or title`);
            return i.id in inputs ? inputs[i.id] : i.defval;
        },
        expect(check, ok, detail) {
            items.push({ check, ok: !!ok, ...(ok || detail === undefined ? {} : { actual: detail }) });
        },
        everyBar(check, predicate, options = {}) {
            const from = Math.max(0, options.from ?? 0);
            const to = Math.min(bars.length - 1, options.to ?? bars.length - 1);
            for (let i = from; i <= to; i++) {
                if (!predicate(i)) {
                    items.push({ check, ok: false, expected: 'true on every bar', actual: `false on bar ${i}` });
                    return;
                }
            }
            items.push({ check, ok: true });
        },
    };
    try {
        fn(t);
    }
    catch (e) {
        const m = e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e);
        items.push({ check: `${label} (stopped)`, ok: false, actual: m });
    }
    return items;
}
//# sourceMappingURL=checks.js.map