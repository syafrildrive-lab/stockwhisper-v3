/**
 * @fileoverview PineScript-style script API — write an indicator as a flat
 * script instead of the explicit calculate() convention.
 *
 * ```typescript
 * import { indicator, input, plot, ta } from 'oakscriptjs/script';
 *
 * indicator('My SMA', { overlay: true });
 * const length = input.int(20, 'Length', { minval: 1 });
 * const src = input.source('close', 'Source');
 * plot(ta.sma(src, length), 'SMA', { color: '#2962FF' });
 * ```
 *
 * Execution model: the host calls {@link executeScript} with the script body,
 * the bars and the current input values. Declaration calls (indicator, input.*,
 * plot, hline, fill, alertcondition, alert) run as the body executes and are collected
 * into a {@link ScriptRunResult}: the declarative configs (inputConfig,
 * plotConfig, hlineConfig, fillConfig) plus an IndicatorResult with the plot
 * data. Re-running the body with new bars or inputs is PineScript's
 * recalculation model.
 *
 * `input.*` is idempotent like PineScript: it declares the input AND returns
 * its current value (the host-supplied override, else the default).
 *
 * The OHLCV builtins (open/high/low/close/volume/hl2/hlc3/ohlc4/hlcc4) are
 * Series bound to a module-level BarData that the host swaps per run, so
 * derived Series memoize between identical runs and recompute when the bars
 * version bumps.
 *
 * One script executes at a time (module-level context) — hosts that run many
 * scripts must serialize executions, which a Web Worker does naturally.
 *
 * @module script
 */
import { BarData, Series, MAX_BARS_BACK, historyError } from '../runtime/series.js';
import * as taSeries from '../ta-series.js';
import { taStep } from '../ta/step.js';
import * as incremental from './incremental.js';
import { outerWrites } from './closure-writes.js';
import * as scriptConstants from './constants.js';
import { drawingNamespace, isPlainObject, namedArguments, unknownArgument } from './drawing-args.js';
import * as colorCore from '../color/index.js';
import * as compareCore from '../compare/index.js';
import { inputColorDefault, isColorText } from '../color/parse.js';
import { fixnan as fixnanValues, isNA, nz as nzValue } from '../utils/index.js';
import { externalSource } from '../utils/source-resolver.js';
import * as lineCore from '../line/index.js';
import * as labelCore from '../label/index.js';
import * as boxCore from '../box/index.js';
import * as linefillCore from '../linefill/index.js';
import * as polylineCore from '../polyline/index.js';
import * as tableCore from '../table/index.js';
import * as chartPointCore from '../chartpoint/index.js';
import * as textCore from '../text/index.js';
import * as mathCore from '../math/index.js';
import { createdDrawingKinds, droppedDrawings, resetDrawings, restoreDrawingCheckpoint, restoreDrawingState, saveDrawingCheckpoint, saveDrawingState, setDrawingBar, setDrawingLimits, holdDrawing, releaseDrawing, } from '../drawing/registry.js';
export { holdDrawing, releaseDrawing } from '../drawing/registry.js';
/**
 * A variable that holds one drawing (a line, label, box...) from bar to bar and keeps it alive: the object it holds is
 * never deleted by the `max_*_count` limit of the script. Use it to create one object and move it, instead of a new
 * object on each bar. Assigning another object (or `undefined` for na) releases the one before, which the limit can
 * delete again. Declare it in the script body (outside the bar loops), then read and write `.value` in a bar loop.
 * @param initial - The object held from the start. Default: none (`.value` is `undefined`).
 * @returns A box whose `.value` is the held object, or `undefined`.
 * @example
 * ```js
 * const level = varDrawing();
 * eachBar((c) => {
 *   if (c.get(barstate.islast) === 1) level.value = line.new(c.i - 20, c.close, c.i, c.close, { color: color.orange });
 * });
 * ```
 */
// Without an initial object the kind is not known: `.value` is any drawing, so `line.delete(v.value)` checks.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function varDrawing(initial) {
    const box = persist(initial ? holdDrawing(initial) : undefined);
    return {
        get value() {
            return box.value;
        },
        set value(next) {
            const current = box.value;
            if (next === current)
                return;
            releaseDrawing(current);
            box.value = next ? holdDrawing(next) : undefined;
        },
    };
}
import { drawingOutputs } from '../drawing/output.js';
import * as timeframeCore from '../timeframe/index.js';
import * as timeCore from '../time/index.js';
import * as strCore from '../str/index.js';
import { formatMessage } from '../str/messageformat.js';
import { tickScale } from '../str/numberformat.js';
import { TradingCalendar } from '../session/calendar.js';
import { SessionBars, sessionFlags, strayPeriods } from '../session/bars.js';
import { afterCompletion, heikinAshi, mapToChart, periodsOf, resample } from '../security/resample.js';
import { securityLowerTf, securityOther } from '../security/other.js';
import { eventsOnBars } from '../security/events.js';
import { position } from '../types/index.js';
import { STRATEGY_CONSTANTS, STRATEGY_DEFAULTS, STRATEGY_NUMBER_VARIABLES, STRATEGY_TEXT_VARIABLES, } from '../strategy/index.js';
import { sessionPeriods } from '../session/context.js';
/** Bars for the current run. Module-level and REUSED across runs so builtins
 *  and every Series derived from them keep their version-keyed memoization. */
const ctxBars = new BarData([]);
let ctx = null;
function collector() {
    if (!ctx) {
        throw new Error('oakscriptjs/script functions can only run inside executeScript() — ' +
            'the host (chart/worker) drives script execution.');
    }
    return ctx;
}
function freshCollector(inputValues, strict = false) {
    return {
        strict,
        title: 'Untitled',
        overlay: false,
        inputValues,
        inputConfig: [],
        inputIds: new Set(),
        defaultInputs: {},
        plotConfig: [],
        plots: {},
        hlineConfig: [],
        fills: [],
        fillConfig: [],
        shapeConfig: [],
        markers: [],
        outputValues: {},
        arrowConfig: [],
        arrows: [],
        barColorConfig: [],
        bgColors: [],
        barColors: [],
        candleConfig: [],
        plotCandles: {},
        plotBars: {},
        outputs: [],
        alertConfig: [],
        alerts: [],
        alertCalls: [],
        logs: [],
        hasAlertFunction: false,
        usesVisibleRange: false,
    };
}
/** Stable input id from the title ("ATR / Range Period" → "atr_range_period"). */
function slugId(title, fallback, taken) {
    const base = (title ?? '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || fallback;
    let id = base;
    for (let n = 2; taken.has(id); n++)
        id = `${base}_${n}`;
    taken.add(id);
    return id;
}
/** A value as it is written in a script, for messages. */
function shown(v) {
    if (typeof v === 'string')
        return JSON.stringify(v);
    if (typeof v === 'number' || typeof v === 'boolean' || v === null || v === undefined)
        return String(v);
    return Array.isArray(v) ? 'a list' : typeof v === 'object' ? 'an object' : typeof v;
}
/** Up to three of `names` close to `name` (spelling mistakes), closest first. */
function closeNames(name, names) {
    const bare = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
    const same = names.filter((k) => bare(k) === bare(name));
    if (same.length)
        return same;
    const n = name.toLowerCase();
    const dist = (a, b) => {
        const row = Array.from({ length: b.length + 1 }, (_, j) => j);
        for (let i = 1; i <= a.length; i++) {
            let diag = row[0];
            row[0] = i;
            for (let j = 1; j <= b.length; j++) {
                const up = row[j];
                row[j] = Math.min(up + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
                diag = up;
            }
        }
        return row[b.length];
    };
    return names
        .map((k) => ({ k, d: dist(n, k.toLowerCase()) }))
        .filter(({ k, d }) => d <= Math.max(2, Math.floor(name.length / 3)) || k.toLowerCase().includes(n) || n.includes(k.toLowerCase()))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .map(({ k }) => k);
}
/** Strict mode: every input value given by the host has a name the script declares. */
function checkInputNames(c, inputs) {
    const names = c.inputConfig.map((i) => i.id);
    for (const key of Object.keys(inputs)) {
        if (c.inputIds.has(key))
            continue;
        const near = closeNames(key, names);
        throw new ScriptError(`There is no input "${key}".` + (near.length ? ` Did you mean "${near.join('", "')}"?` : '') +
            (names.length ? ` The inputs are: ${names.join(', ')}.` : ' The script has no inputs.'));
    }
}
/** Strict mode: the value the host gives an input has its type, range and options. */
function checkInputValue(config, id, value) {
    const name = config.title ? `"${config.title}" (${id})` : `"${id}"`;
    const fail = (why) => {
        throw new ScriptError(`Input ${name}: ${why}`);
    };
    switch (config.type) {
        case 'int':
        case 'float':
        case 'price':
        case 'time':
            if (typeof value !== 'number' || Number.isNaN(value))
                fail(`${shown(value)} is not a number.`);
            if (config.type === 'int' && !Number.isInteger(value))
                fail(`${value} is not a whole number.`);
            if (config.min !== undefined && value < config.min)
                fail(`${value} is below the minimum, ${config.min}.`);
            if (config.max !== undefined && value > config.max)
                fail(`${value} is above the maximum, ${config.max}.`);
            break;
        case 'bool':
            if (typeof value !== 'boolean')
                fail(`${shown(value)} is not true or false.`);
            break;
        case 'color':
            if (!isColorText(value))
                fail(`${shown(value)} is not a colour. Write it as "#ff0000" or "rgba(255, 0, 0, 0.5)".`);
            break;
        case 'source':
            if (typeof value !== 'string' || (!SOURCES[value] && !externalSource(value))) {
                fail(`${shown(value)} is not a price source. The sources are: ${Object.keys(SOURCES).join(', ')}.`);
            }
            break;
        default:
            if (typeof value !== 'string')
                fail(`${shown(value)} is not a text.`);
    }
    if (config.options && !config.options.includes(value)) {
        fail(`${shown(value)} is not one of the choices: ${config.options.map(shown).join(', ')}.`);
    }
}
/** Strict mode: the named options of a declaration call are known and its colours are colours. */
function checkOptions(fn, options, keys, colorKeys = ['color']) {
    if (!ctx?.strict || options === undefined)
        return;
    if (!isPlainObject(options))
        throw new ScriptError(`${fn}(): the options are an object, e.g. { color: color.red }.`);
    for (const [key, v] of Object.entries(options)) {
        if (!keys.includes(key)) {
            const near = closeNames(key, keys);
            throw new ScriptError(`${fn}(): there is no option "${key}".` + (near.length ? ` Did you mean "${near.join('", "')}"?` : '') +
                ` The options are: ${keys.join(', ')}.`);
        }
        if (colorKeys.includes(key))
            checkColor(`${fn}(): the ${key}`, v);
    }
}
/** Strict mode: a colour argument (a colour or per-bar colours; na entries are allowed) holds colours only. */
function checkColor(what, v) {
    if (v === undefined || v === null)
        return;
    const bad = Array.isArray(v) ? v.find((x) => x !== undefined && x !== null && x !== '' && !isColorText(x)) : isColorText(v) ? undefined : v;
    if (bad !== undefined) {
        const name = typeof bad === 'string' ? bad.trim().toLowerCase() : '';
        if (/^[a-z]+$/.test(name) && typeof colorCore[name] === 'string') {
            throw new ScriptError(`${what} ${shown(bad)} is a colour name: write color.${name} (without quotes).`);
        }
        throw new ScriptError(`${what} ${shown(bad)} is not a colour. Write a colour as color.red, "#ff0000" or "rgba(255, 0, 0, 0.5)".`);
    }
}
/** The warnings of the run that ends (see `ScriptRunResult.warnings`). */
function runWarnings() {
    const out = [];
    const option = { line: 'max_lines_count', label: 'max_labels_count', box: 'max_boxes_count', polyline: 'max_polylines_count', linefill: 'max_lines_count' };
    for (const [kind, n] of Object.entries(droppedDrawings())) {
        if (!n || kind === 'table')
            continue;
        out.push(`${n} ${kind}${n > 1 ? 's were' : ' was'} deleted because the script made more than the maximum number of ${kind}s; ` +
            `the oldest go first. To keep more, raise ${option[kind]} in indicator(), e.g. indicator("...", { ${option[kind]}: 500 }).`);
    }
    return out;
}
/**
 * indicator(..., { pane: 'auto' }): the plots belong on the price chart when nine values in ten (all plots together) are
 * within the price range of the bars, widened by a quarter on each side (plots with display 'none' do not count); a script
 * without plots goes on the price chart.
 */
function plotsOnPrices(c) {
    const b = ctxBars.bars;
    let lo = Infinity;
    let hi = -Infinity;
    for (const bar of b) {
        if (bar.low < lo)
            lo = bar.low;
        if (bar.high > hi)
            hi = bar.high;
    }
    if (!(hi >= lo))
        return true;
    const margin = (hi - lo) * 0.25;
    let inside = 0;
    let total = 0;
    // the plots shown on the chart only (display 'none': values for alerts or other scripts)
    const shown = c.plotConfig.filter((p) => p.display !== 'none').map((p) => c.plots[p.id] ?? []);
    for (const points of shown) {
        for (const p of points) {
            total++;
            if (p.value >= lo - margin && p.value <= hi + margin)
                inside++;
        }
    }
    return total === 0 || inside >= total * 0.9;
}
/** The colours given in turn to plots without a colour when `ScriptOptions.palette` is true. */
export const DEFAULT_PALETTE = ['#2962FF', '#FF6D00', '#00897B', '#AB47BC', '#F23645', '#43A047', '#FBC02D', '#8D6E63'];
/** A mistake found in strict mode (see `ScriptOptions.strict`): the message says what to change. */
export class ScriptError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ScriptError';
    }
}
let scriptOptions = {};
/** The `varip` values of a replayed bar in a script without `varip`. */
const NO_VARIP = [];
let intrabarRun = null;
/**
 * Answers of the strategy engine recorded in the main run of a strategy, bar by bar, and its `varip` values: an
 * intrabar run replays the bars before its bar from them (see {@link executeIntrabar}). Create one per backtest and
 * pass it to the main run (`ScriptOptions.recorder`) and to every intrabar run.
 */
export class StrategyRecorder {
    /** Per bar: the values the engine returned to the strategy.eachBar() callback (strategy.*, trades...), in order. */
    answers = [];
    /** Per bar: the `varip` values when the bar's strategy.eachBar() callback started in the main run. */
    varipStarts = [];
    /** Current `varip` values: kept through the intrabar runs (no rollback). */
    varip = [];
    /**
     * Why the intrabar runs of this recorder calculate all the bars before their bar (a feature that is not resumed,
     * or a verification difference); null while they are resumed (see {@link executeIntrabar}).
     */
    get intrabarFullRunReason() {
        return intrabarChains.get(this)?.reason ?? null;
    }
}
function saveRunState() {
    return {
        bars: ctxBars.bars,
        ctx,
        chartCtx,
        runNow,
        scriptOptions,
        currentBar,
        missingSymbols,
        sessionCache,
        intrabarRun,
        varip: varipRun,
        drawings: saveDrawingState(),
        random: mathCore.saveRandom(),
    };
}
function restoreRunState(st) {
    ctxBars.setAll(st.bars);
    ctx = st.ctx;
    chartCtx = st.chartCtx;
    runNow = st.runNow;
    scriptOptions = st.scriptOptions;
    currentBar = st.currentBar;
    missingSymbols = st.missingSymbols;
    sessionCache = st.sessionCache;
    intrabarRun = st.intrabarRun;
    varipRun = st.varip;
    restoreDrawingState(st.drawings);
    mathCore.restoreRandom(st.random);
}
/**
 * Runs a script body against `bars` with the given input overrides and
 * collects everything it declared. `chart` describes the bars (chart timeframe,
 * exchange time zone, session type) for the PineScript values that depend on them. `options.strategyEngine`
 * supplies the order engine of strategy scripts. This is the host-side entry — editor
 * panels, workers and tests call it; scripts never do.
 */
export function executeScript(body, barsInput, inputs = {}, chart = {}, options = {}) {
    return runBody(body, barsInput, inputs, chart, options, null);
}
/** executeScript(), as part of an incremental run (`inc`, see createScriptRun) or alone (null). */
function runBody(body, barsInput, inputs, chart, options, inc) {
    // A run inside another one (an intrabar run of a strategy) puts the outer run back when it ends.
    const outer = ctx ? saveRunState() : null;
    // A main run with a recorder starts a new backtest: its intrabar runs start again (#206).
    if (options.recorder)
        intrabarChains.delete(options.recorder);
    // A plain run inside an incremental one is not part of it.
    const outerInc = inc ? incremental.beginRun(inc) : incremental.suspendRun();
    ctxBars.setAll(barsInput);
    chartCtx = { ...chart };
    runNow = chart.now ?? Date.now();
    scriptOptions = options;
    ctx = freshCollector(inputs, options.strict === true);
    intrabarRun = null;
    varipRun = { slot: 0, recorder: options.recorder ?? null, mode: 'live', scratch: null };
    currentBar = -1;
    resetDrawings();
    mathCore.resetRandom();
    missingSymbols = [];
    try {
        try {
            body();
        }
        catch (err) {
            // An expression of request.security runs on no bar and without the symbol's properties while its bars are not
            // given (syminfo.sector there throws): the run waits for the data, not on the error.
            if (missingSymbols.length && !(err instanceof MissingSymbolDataError))
                throw new MissingSymbolDataError(missingSymbols);
            throw err;
        }
        if (missingSymbols.length)
            throw new MissingSymbolDataError(missingSymbols);
        if (ctx.strict)
            checkInputNames(ctx, inputs);
        if (ctx.paneAuto)
            ctx.overlay = plotsOnPrices(ctx);
        // the outputs read the drawings: not a drawing of the script
        if (inc)
            incremental.bodyDone();
        const c = ctx;
        return {
            metadata: {
                title: c.title,
                shortTitle: c.shortTitle,
                overlay: c.overlay,
                precision: c.precision,
                format: c.format,
                ...(c.scale ? { scale: c.scale } : {}),
                ...(c.scaleMargins ? { scaleMargins: c.scaleMargins } : {}),
                ...(c.pane ? { pane: c.pane } : {}),
            },
            inputConfig: c.inputConfig,
            plotConfig: c.plotConfig,
            hlineConfig: c.hlineConfig,
            fillConfig: c.fillConfig,
            shapeConfig: c.shapeConfig,
            arrowConfig: c.arrowConfig,
            barColorConfig: c.barColorConfig,
            candleConfig: c.candleConfig,
            drawingKinds: createdDrawingKinds(),
            outputs: c.outputs,
            defaultInputs: c.defaultInputs,
            alertConfig: c.alertConfig,
            strategyConfig: c.strategy?.properties,
            result: {
                metadata: { title: c.title, shorttitle: c.shortTitle, overlay: c.overlay, precision: c.precision },
                plots: c.plots,
                fills: c.fills.length ? c.fills : undefined,
                markers: c.markers.length ? c.markers : undefined,
                outputValues: Object.keys(c.outputValues).length ? c.outputValues : undefined,
                arrows: c.arrows.length ? c.arrows : undefined,
                bgColors: c.bgColors.length ? c.bgColors : undefined,
                barColors: c.barColors.length ? c.barColors : undefined,
                plotCandles: Object.keys(c.plotCandles).length ? c.plotCandles : undefined,
                plotBars: Object.keys(c.plotBars).length ? c.plotBars : undefined,
                ...(intrabarRun ? {} : drawingOutputs(ctxBars.bars, chartCtx.timeUnit)),
                alerts: c.alerts.length ? c.alerts : undefined,
                alertCalls: c.alertCalls.length ? c.alertCalls : undefined,
                // By bar, in call order on each bar (the top-level calls make theirs on every bar at once).
                logs: c.logs.length ? [...c.logs].sort((x, y) => x.bar - y.bar).slice(-MAX_LOG_ENTRIES) : undefined,
            },
            hasAlertFunction: c.hasAlertFunction,
            usesVisibleRange: c.usesVisibleRange,
            warnings: runWarnings(),
        };
    }
    finally {
        ctx = null;
        if (outer)
            restoreRunState(outer);
        incremental.endRun(outerInc);
    }
}
const intrabarChains = new WeakMap();
/**
 * The live engine of an intrabar run with its calls logged (`log`, to compare two runs) and its order calls, when
 * `writes` is given, kept there instead of made (a resumed run gives them to the engine once it has ended: a run
 * stopped in the middle makes none).
 */
function intrabarEngine(engine, log, writes) {
    const read = (name, args, value) => {
        log?.push([name, ...args, value]);
        return value;
    };
    const write = (name, args, call) => {
        log?.push([name, ...args]);
        if (writes)
            writes.push(call);
        else
            call();
    };
    return {
        ...forward(engine),
        entry: (id, direction, options) => write('entry', [id, direction, options], () => engine.entry(id, direction, options)),
        order: (id, direction, options) => write('order', [id, direction, options], () => engine.order(id, direction, options)),
        exit: (id, options) => write('exit', [id, options], () => engine.exit(id, options)),
        close: (id, options) => write('close', [id, options], () => engine.close(id, options)),
        close_all: (options) => write('close_all', [options], () => engine.close_all(options)),
        cancel: (id) => write('cancel', [id], () => engine.cancel(id)),
        cancel_all: () => write('cancel_all', [], () => engine.cancel_all()),
        get: (name) => read('get', [name], engine.get(name)),
        openTrade: (index) => read('openTrade', [index], engine.openTrade(index)),
        closedTrade: (index) => read('closedTrade', [index], engine.closedTrade(index)),
        defaultEntryQty: engine.defaultEntryQty
            ? (price) => read('defaultEntryQty', [price], engine.defaultEntryQty(price))
            : undefined,
    };
}
/** Puts the `varip` values back to a copy taken before a run. */
function setVarip(recorder, values) {
    recorder.varip.length = 0;
    recorder.varip.push(...values);
}
/**
 * Host-side: runs a strategy once more on one bar, inside the bar (calculation on order fills, or on the ticks of
 * history bars). Scripts never call it. `bars` holds the bars up to that bar, the last one as it stands at the tick
 * (its close is the tick price, its high and low the extremes reached so far). The script's variables come back to
 * their state at the start of the bar, except `varip` ones. In strategy.eachBar(), the bars before replay the engine's
 * answers that the main run recorded (their order calls are dropped), and the bar itself calls `options.engine`
 * without processBar / processClose (the host is filling its orders). That bar is a confirmed history bar
 * (`barstate.isconfirmed`); `barstate.islast`, `last_bar_index` and `BarContext.n` keep the chart's last bar. Risk
 * rules are not declared again, and the outputs (plots, drawings) are dropped. Re-entrant: the host calls it inside
 * the bar loop of the main run.
 *
 * Resumed runs: the intrabar runs of a backtest (same recorder, script, inputs, chart and engine) keep the state of
 * the script as createScriptRun does, so a run calculates its bar only (and the bars since the previous intrabar run);
 * the order calls and `strategy.*` reads are the same as in a full run. The bars before `options.bar` must be the main
 * run's (the same on every call). A script that keeps state outside `persist()` boxes, or uses a feature that is not
 * resumed, gets full runs (`fullRunReason`); the first resumed runs are also calculated in full and compared
 * (`verify`). A resumed run gives its order calls to the engine once it has ended.
 * @param body - The script body, as given to executeScript().
 * @param bars - The bars up to and including the bar calculated inside, oldest first.
 * @param inputs - Input values by input id, as given to the main run.
 * @param chart - The chart context of the main run.
 * @param options - The bar, the chart's last bar index, the main run's engine and recorder, and the resume settings.
 * @returns The first bar calculated, whether the run was resumed, and why the runs are full ones (or null).
 */
export function executeIntrabar(body, bars, inputs, chart, options) {
    const recorder = options.recorder;
    // History bars are confirmed, also on their ticks (the reference app: a barstate.isconfirmed entry fills on them).
    const runChart = { ...chart, lastBarConfirmed: true, realtime: false };
    const execute = (engine, inc) => {
        const run = { bar: options.bar, lastBarIndex: options.lastBarIndex, engine, recorder };
        runBody(() => {
            intrabarRun = run;
            varipRun = { slot: 0, recorder, mode: 'live', scratch: null };
            body();
        }, bars, inputs, runChart, { strategyEngine: () => engine }, inc);
    };
    const fullRun = (reason) => {
        execute(options.engine, null);
        return { from: 0, incremental: false, fullRunReason: reason };
    };
    if (options.resume === false)
        return fullRun('resume: false');
    const n = bars.length;
    if (options.bar !== n - 1)
        return fullRun('the bar is not the last of the bars');
    let chain = intrabarChains.get(recorder);
    if (!chain || chain.body !== body || chain.engine !== options.engine || chain.lastBarIndex !== options.lastBarIndex ||
        !sameResult(chain.inputs, inputs) || !sameChart(chain.chart, runChart)) {
        chain = {
            body,
            inputs,
            chart: runChart,
            engine: options.engine,
            lastBarIndex: options.lastBarIndex,
            memory: null,
            n: 0,
            reason: null,
            verifyLeft: options.verify ?? 2,
        };
        intrabarChains.set(recorder, chain);
    }
    if (chain.reason)
        return fullRun(chain.reason);
    const memory = chain.memory;
    // A resumed run changes the memory in place: it is usable again only when the run has ended.
    chain.memory = null;
    if (!memory || n < chain.n) {
        const inc = newActiveRun('record', bars, 0, null);
        execute(options.engine, inc);
        if (inc.blocked)
            chain.reason = inc.blocked;
        else {
            chain.memory = inc.next;
            chain.n = n;
        }
        return { from: 0, incremental: false, fullRunReason: chain.reason };
    }
    const from = chain.n - 1;
    const start = incremental.plainCopy(recorder.varip);
    if (start === incremental.NOT_COPIED) {
        chain.reason = 'a varip value that is not plain data';
        return fullRun(chain.reason);
    }
    const verifying = chain.verifyLeft > 0;
    const log = verifying ? [] : null;
    const writes = [];
    const inc = newActiveRun('resume', bars, from, memory);
    try {
        execute(intrabarEngine(options.engine, log, writes), inc);
    }
    catch (err) {
        // The run is calculated in full instead: the varip values back to the start, the kept order calls dropped. An
        // error of the script is the full run's (it throws it again).
        setVarip(recorder, start);
        if (err instanceof incremental.ResumeAborted)
            chain.reason = err.reason;
        return fullRun(chain.reason);
    }
    if (verifying) {
        chain.verifyLeft--;
        const resumedVarip = incremental.plainCopy(recorder.varip);
        setVarip(recorder, start);
        const fullLog = [];
        execute(intrabarEngine(options.engine, fullLog, null), null);
        if (resumedVarip === incremental.NOT_COPIED || !sameResult(log, fullLog) || !sameResult(resumedVarip, recorder.varip)) {
            chain.reason = 'a resumed intrabar run differs from a full run (state kept outside persist()?)';
            return { from: 0, incremental: false, fullRunReason: chain.reason };
        }
    }
    else {
        for (const call of writes)
            call();
    }
    chain.memory = inc.next;
    chain.n = n;
    return { from, incremental: true, fullRunReason: null };
}
/** The state of an incremental run: a recorded one (full), or one resumed at bar `from` from `prev`. */
function newActiveRun(mode, b, from, prev) {
    const next = incremental.emptyMemory(b.length);
    // the block that draws stays the one of the previous run (the forming bar may not draw)
    if (mode === 'resume' && prev)
        next.drawingBlock = prev.drawingBlock;
    return {
        mode,
        from,
        bars: b,
        prev: mode === 'resume' ? prev : null,
        next,
        seriesSlot: 0,
        taSlot: 0,
        blockSlot: 0,
        plotSlot: 0,
        boxSlot: 0,
        drawSlot: 0,
        block: -1,
        boxes: [],
        blocked: null,
    };
}
/** Chart context fields that only change the last bar (barstate of the forming bar). */
const LAST_BAR_FIELDS = new Set(['lastBarConfirmed', 'lastBarNew', 'realtime', 'now']);
/** The visible range of the chart: part of the chart only for a script that reads it. */
const VISIBLE_RANGE_FIELDS = new Set(['leftVisibleBarTime', 'rightVisibleBarTime']);
function sameChart(a, b, visibleRange = true) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
        if (LAST_BAR_FIELDS.has(k) || (!visibleRange && VISIBLE_RANGE_FIELDS.has(k)))
            continue;
        if (!Object.is(a[k], b[k]))
            return false;
    }
    return true;
}
/** `b` in `copy` from bar `from` on (the bars before are already there); a new copy when `copy` is null. */
function copyBars(b, copy = null, from = 0) {
    let values = copy?.values ?? new Float64Array(Math.max(16, b.length) * 6);
    if (values.length < b.length * 6) {
        const grown = new Float64Array(b.length * 12);
        grown.set(values.subarray(0, from * 6));
        values = grown;
    }
    for (let i = from; i < b.length; i++) {
        const x = b[i];
        const o = i * 6;
        values[o] = x.time;
        values[o + 1] = x.open;
        values[o + 2] = x.high;
        values[o + 3] = x.low;
        values[o + 4] = x.close;
        values[o + 5] = x.volume ?? NaN;
    }
    return { n: b.length, values };
}
/** a and b are the same number (NaN equal to NaN, -0 not 0) */
const sameNumber = (a, b) => a === b ? a !== 0 || 1 / a === 1 / b : a !== a && b !== b;
/** The first `count` bars of `b` have the values of `copy`. */
function sameBars(copy, b, count) {
    const v = copy.values;
    for (let i = 0; i < count; i++) {
        const x = b[i];
        const o = i * 6;
        if (!sameNumber(v[o], x.time) || !sameNumber(v[o + 1], x.open) || !sameNumber(v[o + 2], x.high) ||
            !sameNumber(v[o + 3], x.low) || !sameNumber(v[o + 4], x.close) || !sameNumber(v[o + 5], x.volume ?? NaN)) {
            return false;
        }
    }
    return true;
}
/** Two run results with the same values (numbers compared with Object.is: NaN equal, -0 not 0). */
function sameResult(a, b) {
    if (Object.is(a, b))
        return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null)
        return false;
    if (Array.isArray(a) !== Array.isArray(b))
        return false;
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length)
        return false;
    for (const k of ka) {
        if (!sameResult(a[k], b[k]))
            return false;
    }
    return true;
}
/**
 * Host-side: a script that calculates only the newest bars on a live update. Scripts never call it. The first
 * update is a full run; it keeps,
 * for the next one, what the script created (its Series, ta.* calls, eachBar() blocks, persist() boxes and plots) with
 * their state at the end of the last confirmed bar. An update whose bars are the same up to the forming bar of the
 * previous update (a new price of the forming bar, or new bars after it) runs the script again from that bar only;
 * the result is the same as a full run on the same bars. Other changes (history loaded, inputs, symbol, timeframe or
 * other chart fields) run it in full.
 *
 * The state the script keeps from one bar to the next has to be in `persist()` boxes (not in `let` variables outside the
 * eachBar() callbacks, which a resumed run cannot put back). The first resumed updates are also calculated in full and
 * compared (`verify`): a difference makes the next updates full runs. Not resumed yet, so calculated in full: drawings,
 * request.security, strategies, varip, timenow, last_bar_index, BarContext.n, barstate.islastconfirmedhistory
 * (`fullRunReason` names the first one met).
 * @param body - The script body, a function that runs the script's statements.
 * @param inputs - Input values by input id. Default: `{}` (every input at its default).
 * @param chart - The chart context (timeframe, time zone, session, symbol...); an update can give a new one.
 *   Default: `{}`.
 * @param options - The executeScript() options, plus `verify` (resumed updates also run in full and compared).
 *   Default: `{}`.
 * @returns A run: call `update(bars, chart?)` on each change of the bars; `fullRunReason` says why it does not resume.
 */
export function createScriptRun(body, inputs = {}, chart = {}, options = {}) {
    let memory = null;
    let previous = null;
    let previousChart = chart;
    let reason = null;
    let verifyLeft = options.verify ?? 2;
    /** A bar calculated so far read the visible range. */
    let rangeRead = false;
    /** The log messages of the last update: a resumed update keeps those of the bars it does not calculate again. */
    let lastLogs;
    const newRun = (mode, b, from) => newActiveRun(mode, b, from, memory);
    const full = (b, c) => {
        memory = null;
        if (reason)
            return { ...runBody(body, b, inputs, c, options, null), from: 0, incremental: false };
        const inc = newRun('record', b, 0);
        const result = runBody(body, b, inputs, c, options, inc);
        if (inc.blocked)
            reason = inc.blocked;
        else
            memory = inc.next;
        return { ...result, from: 0, incremental: false };
    };
    return {
        get fullRunReason() {
            return reason;
        },
        update(b, c = previousChart) {
            const last = previous;
            const m = memory;
            const resumable = !reason && m !== null && last !== null && last.n >= 1 && b.length >= last.n && sameChart(previousChart, c, rangeRead) &&
                sameBars(last, b, last.n - 1);
            previousChart = c;
            let out;
            if (!resumable) {
                out = full(b, c);
            }
            else {
                const from = last.n - 1;
                const inc = newRun('resume', b, from);
                let result = null;
                try {
                    result = runBody(body, b, inputs, c, options, inc);
                    result.result.logs = resumedLogs(lastLogs, result.result.logs, from);
                    result.usesVisibleRange ||= rangeRead;
                }
                catch (err) {
                    // the memory is changed in place by a resumed run: an error leaves it unusable
                    memory = null;
                    previous = null;
                    if (!(err instanceof incremental.ResumeAborted))
                        throw err;
                    reason = err.reason;
                }
                if (result && verifyLeft > 0) {
                    verifyLeft--;
                    const check = runBody(body, b, inputs, c, options, null);
                    check.usesVisibleRange = result.usesVisibleRange;
                    if (!sameResult(result, check)) {
                        reason = 'a resumed update differs from a full run (state kept outside persist()?)';
                        result = check;
                    }
                }
                if (result && !reason) {
                    memory = inc.next;
                    out = { ...result, from, incremental: true };
                }
                else {
                    out = result && reason ? { ...result, from: 0, incremental: false } : full(b, c);
                    memory = null;
                }
            }
            previous = out.incremental && last ? copyBars(b, last, last.n - 1) : copyBars(b);
            lastLogs = out.result.logs;
            rangeRead = out.usesVisibleRange;
            return out;
        },
    };
}
let varipRun = { slot: 0, recorder: null, mode: 'live', scratch: null };
/**
 * A strategy variable that keeps the changes made while a bar is calculated again inside the bar (on order fills or
 * ticks). A plain variable comes back to its value at the start of the bar on each of those runs; a `varip` one does
 * not, so it can count fills or ticks. Declare it once in the script body (outside the callbacks), in the same order
 * on each run; read and write `.value` in strategy.eachBar(). Without intrabar runs it is a plain variable.
 * @param initial - The starting value.
 * @returns A box whose `.value` reads and writes the variable.
 * @example
 * ```js
 * const updatesInTrade = varip(0);
 * strategy.eachBar((c) => {
 *   if (strategy.position_size !== 0) updatesInTrade.value += 1;
 * });
 * ```
 */
export function varip(initial) {
    collector();
    // the intrabar runs of a backtest resume with varip values read in strategy.eachBar() (#206)
    if (!intrabarRun)
        incremental.nonIncremental('varip');
    const slot = varipRun.slot++;
    const state = varipRun;
    const rec = state.recorder;
    if (!rec) {
        let current = initial;
        return {
            get value() {
                return current;
            },
            set value(v) {
                current = v;
            },
        };
    }
    if (rec.varip.length <= slot)
        rec.varip[slot] = initial;
    const store = () => {
        // elsewhere, a resumed run would keep values of the bars before calculated with older varip values
        if (incremental.active && !ctx?.strategy?.inLoop)
            incremental.nonIncremental('varip used outside strategy.eachBar()');
        return state.mode === 'replay' && state.scratch ? state.scratch : rec.varip;
    };
    return {
        get value() {
            return store()[slot];
        },
        set value(v) {
            store()[slot] = v;
        },
    };
}
/**
 * A variable that keeps its value from one bar to the next, kept by the runtime. Declare it in the script body
 * (outside the callbacks), in the same order on each run, and read and write `.value` in one eachBar() callback. On a
 * live chart the runtime saves its value at the end of the last confirmed bar and puts it back before the forming bar
 * is calculated again, so only the newest bar is calculated: prefer it to a `let` variable outside the callback.
 * The script is calculated in full on each update (same results, slower) when the variable is used outside an
 * eachBar() callback, by two eachBar() blocks, or holds something else than plain data (numbers, strings, booleans,
 * arrays, plain objects, Map, Set). Calling it inside a bar loop throws.
 * @param initial - The value before the first bar.
 * @returns A box whose `.value` reads and writes the variable.
 * @example
 * ```js
 * const dir = persist(0);
 * const trend = eachBar((c) => {
 *   if (c.close > c.get(close, 1)) dir.value = 1;
 *   else if (c.close < c.get(close, 1)) dir.value = -1;
 *   return dir.value;
 * });
 * ```
 */
export function persist(initial) {
    collector();
    if (currentBar >= 0) {
        throw new Error('persist() is declared in the script body, outside the eachBar() callback (once per run).');
    }
    let current = initial;
    const run = incremental.active;
    if (!run) {
        return {
            get value() {
                return current;
            },
            set value(v) {
                current = v;
            },
        };
    }
    const slot = run.boxSlot++;
    run.boxes[slot] = {
        get: () => current,
        set: (v) => {
            current = v;
        },
    };
    if (run.mode === 'resume')
        run.next.boxOwner[slot] = run.prev?.boxOwner[slot];
    const touch = () => {
        if (incremental.active !== run)
            return;
        if (run.block < 0) {
            incremental.nonIncremental('persist() used outside eachBar()');
            return;
        }
        const owner = run.next.boxOwner[slot];
        if (owner === undefined)
            run.next.boxOwner[slot] = run.block;
        else if (owner !== run.block)
            incremental.nonIncremental('persist() used by two eachBar() blocks');
    };
    return {
        get value() {
            touch();
            return current;
        },
        set value(v) {
            touch();
            current = v;
        },
    };
}
/** The checked margins of a declaration (fractions of the pane's height), or undefined when not given. */
function declaredMargins(caller, m) {
    if (m === undefined || m === null)
        return undefined;
    if (typeof m !== 'object')
        throw new ScriptError(`${caller}: scale_margins is { top, bottom }, got ${shown(m)}.`);
    const side = (name) => {
        const v = m[name];
        if (v === undefined)
            return undefined;
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 100) {
            throw new ScriptError(`${caller}: scale_margins.${name} is a percent from 0 to 100, got ${shown(v)}.`);
        }
        return v / 100;
    };
    const top = side('top');
    const bottom = side('bottom');
    if ((top ?? 0) + (bottom ?? 0) >= 1)
        throw new ScriptError(`${caller}: scale_margins top and bottom together are under 100.`);
    if (top === undefined && bottom === undefined)
        return undefined;
    return { ...(top !== undefined ? { top } : {}), ...(bottom !== undefined ? { bottom } : {}) };
}
/**
 * Declares the script as an indicator: its title, its pane and how its values are shown. Call it once, at the top
 * of the script (a script declares either `indicator()` or `strategy()`). A script without a declaration runs with
 * the title "Untitled" in its own pane.
 * @param title - Name of the script, shown in the legend and the settings.
 * @param options - Pane, short title, number format and drawing limits. Default: `{}` (own pane).
 * @example
 * ```js
 * indicator("My SMA", { overlay: true, precision: 2 });
 * plot(ta.sma(close, 20), "SMA");
 * ```
 */
export function indicator(title, options = {}) {
    const c = collector();
    declare(c, 'indicator');
    c.title = title;
    c.shortTitle = options.shorttitle;
    if (options.pane !== undefined) {
        if (!['price', 'separate', 'auto'].includes(options.pane)) {
            throw new ScriptError(`indicator(): pane is 'price', 'separate' or 'auto', got ${shown(options.pane)}.`);
        }
        if (options.overlay !== undefined)
            throw new ScriptError('indicator(): give overlay or pane, not both.');
    }
    c.overlay = options.pane === 'price' ? true : options.pane === undefined ? (options.overlay ?? false) : false;
    c.paneAuto = options.pane === 'auto';
    c.pane = options.pane;
    c.precision = options.precision;
    c.format = options.format;
    c.scale = options.scale;
    c.scaleMargins = declaredMargins('indicator()', options.scale_margins);
    setDrawingLimits({
        line: options.max_lines_count,
        label: options.max_labels_count,
        box: options.max_boxes_count,
        polyline: options.max_polylines_count,
    });
}
function declare(c, kind) {
    if (c.declaration) {
        throw new Error(`${kind}(): the script already declared ${c.declaration}(); a script has one declaration.`);
    }
    c.declaration = kind;
}
/** A class, not a plain object: a field passed where the options can be is not read as named arguments. */
class EnumFieldValue {
    name;
    title;
    constructor(name, title) {
        this.name = name;
        this.title = title;
        Object.freeze(this);
    }
    toString() {
        return this.title;
    }
}
/** The fields of each enum, by field: `input.enum()` lists them from its default. */
const enumFieldsOf = new WeakMap();
/**
 * Makes an enum: a fixed set of named fields, each with a title, for a choice list (`input.enum()`) or a state with
 * a few values. Fields compare with `===`; `field.name` is the name, `field.title` and `String(field)` the title.
 * @param fields - An object of field names and titles, e.g. `{ sma: "Simple", ema: "Exponential" }`; an empty title
 *   is the name.
 * @returns A frozen object with one {@link EnumField} per name.
 * @example
 * ```js
 * const MaType = defineEnum({ sma: "Simple", ema: "Exponential" });
 * const maType = input.enum(MaType.sma, "Average");
 * plot(maType === MaType.ema ? ta.ema(close, 20) : ta.sma(close, 20), "MA");
 * ```
 */
export function defineEnum(fields) {
    if (!isPlainObject(fields) || Object.keys(fields).length === 0) {
        throw new TypeError('defineEnum(): the fields are an object of names and titles, e.g. { sma: "Simple", ema: "Exponential" }.');
    }
    const list = [];
    const out = {};
    for (const [name, title] of Object.entries(fields)) {
        if (title !== undefined && typeof title !== 'string')
            throw new TypeError(`defineEnum(): the title of "${name}" is a string.`);
        const field = new EnumFieldValue(name, title || name);
        list.push(field);
        out[name] = field;
    }
    for (const field of list)
        enumFieldsOf.set(field, list);
    return Object.freeze(out);
}
/** The InputConfig fields of the common input options (unset options are left out). */
function common(opts) {
    const out = {};
    if (opts.group !== undefined)
        out.group = opts.group;
    if (opts.inline !== undefined)
        out.inline = opts.inline;
    if (opts.tooltip !== undefined)
        out.tooltip = opts.tooltip;
    if (opts.confirm !== undefined)
        out.confirm = opts.confirm;
    if (opts.display !== undefined)
        out.display = opts.display;
    if (opts.active !== undefined)
        out.active = opts.active;
    if (opts.id !== undefined)
        out.id = opts.id;
    return out;
}
/** Declares the input in the collector and returns its current value (the
 *  host-supplied override when present, else the default). */
function registerInput(config, fallbackId) {
    const c = collector();
    const wanted = config.id;
    let id;
    if (wanted !== undefined) {
        if (typeof wanted !== 'string' || !/^[A-Za-z_]\w*$/.test(wanted)) {
            throw new ScriptError(`input id ${shown(wanted)}: letters, digits and _ only, not starting with a digit, e.g. "fast_length".`);
        }
        if (c.inputIds.has(wanted))
            throw new ScriptError(`Two inputs have the id "${wanted}": give each its own.`);
        c.inputIds.add(wanted);
        id = wanted;
    }
    else {
        id = slugId(config.title, fallbackId, c.inputIds);
    }
    c.inputConfig.push({ ...config, id });
    c.defaultInputs[id] = config.defval;
    const value = c.inputValues[id];
    if (c.strict && value !== undefined)
        checkInputValue({ id, ...config }, id, value);
    return (value === undefined ? config.defval : value);
}
/** `idKind`: the kind in the id of an input without title (a price input keeps the ids of the float input it was). */
function registerNumeric(type, defval, title, opts = {}, idKind = type) {
    const v = registerInput({ type, defval, title, min: opts.minval, max: opts.maxval, step: opts.step, ...(opts.options ? { options: opts.options } : {}), ...common(opts) }, `input_${idKind}`);
    return typeof v === 'number' ? v : defval;
}
const COMMON_INPUT_KEYS = ['tooltip', 'inline', 'group', 'confirm', 'display', 'active', 'id'];
/** The PineScript arguments of each input kind (named arguments are checked against them). */
const INPUT_KEYS = {
    int: ['defval', 'title', 'minval', 'maxval', 'step', 'options', ...COMMON_INPUT_KEYS],
    float: ['defval', 'title', 'minval', 'maxval', 'step', 'options', ...COMMON_INPUT_KEYS],
    enum: ['defval', 'title', 'options', ...COMMON_INPUT_KEYS],
    price: ['defval', 'title', ...COMMON_INPUT_KEYS],
    bool: ['defval', 'title', ...COMMON_INPUT_KEYS],
    string: ['defval', 'title', 'options', ...COMMON_INPUT_KEYS],
    text_area: ['defval', 'title', ...COMMON_INPUT_KEYS],
    color: ['defval', 'title', ...COMMON_INPUT_KEYS],
    source: ['defval', 'title', ...COMMON_INPUT_KEYS],
    timeframe: ['defval', 'title', 'options', ...COMMON_INPUT_KEYS],
    session: ['defval', 'title', 'options', ...COMMON_INPUT_KEYS],
    symbol: ['defval', 'title', 'options', ...COMMON_INPUT_KEYS],
    time: ['defval', 'title', ...COMMON_INPUT_KEYS],
};
/**
 * The default, title and options of an `input.*` call, as PineScript writes it: `(defval, title, options)`,
 * `(defval, { title, ...options })` or every argument by name (`{ defval, title, ...options }`). An unknown named
 * argument throws with the closest names (`min` for `minval`).
 */
function inputArgs(kind, defvalOrArgs, titleOrArgs, opts) {
    const name = `input.${kind}`;
    const keys = INPUT_KEYS[kind];
    let named = {};
    let defval = defvalOrArgs;
    let title = titleOrArgs;
    if (isPlainObject(defvalOrArgs)) {
        named = { ...defvalOrArgs };
        defval = named.defval;
        title = undefined;
    }
    else if (isPlainObject(titleOrArgs)) {
        named = { ...titleOrArgs };
        title = undefined;
    }
    if (opts !== undefined) {
        if (!isPlainObject(opts))
            throw new TypeError(`${name}(): the options are an object, e.g. { tooltip: "..." }.`);
        named = { ...named, ...opts };
    }
    for (const key of Object.keys(named))
        if (!keys.includes(key))
            throw unknownArgument(name, key, keys);
    if (title !== undefined && typeof title !== 'string') {
        throw new TypeError(`${name}(): the title is a string, got ${typeof title}.`);
    }
    const { defval: namedDefval, title: namedTitle, ...rest } = named;
    return {
        defval: (defval ?? namedDefval),
        title: title ?? namedTitle,
        opts: rest,
    };
}
/**
 * Script inputs: each `input.*` call declares a setting the user can change AND returns its current value (the
 * user's value when there is one, else the default). The arguments after the default can be named:
 * `input.int(14, "Length", { minval: 1 })`, `input.int(14, { title: "Length", minval: 1 })` or
 * `input.int({ defval: 14, title: "Length" })`. The input id is the title in snake case ("Fast length" is
 * `fast_length`); keep titles stable, a renamed input loses the user's value.
 */
export const input = strictNamespace('input', {
    /**
     * Declares a whole-number setting (a length, a count) and returns its value, rounded to an integer.
     * @param defval - Default value, or every argument by name (`{ defval, title, minval... }`).
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_int`).
     * @param opts - `minval`, `maxval`, `step`, `options` (a choice list) and the common input options.
     * @returns The current value: the user's value, else `defval`.
     * @example
     * ```js
     * const length = input.int(14, "Length", { minval: 1, maxval: 500 });
     * plot(ta.rsi(close, length), "RSI");
     * ```
     */
    int(defval, title, opts) {
        const a = inputArgs('int', defval, title, opts);
        return Math.round(registerNumeric('int', a.defval, a.title, a.opts));
    },
    /**
     * Declares a decimal-number setting (a multiplier, a percent, a level) and returns its value.
     * @param defval - Default value, or every argument by name (`{ defval, title, minval... }`).
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_float`).
     * @param opts - `minval`, `maxval`, `step`, `options` (a choice list) and the common input options.
     * @returns The current value: the user's value, else `defval`.
     * @example
     * ```js
     * const mult = input.float(2.0, "Multiplier", { minval: 0.1, step: 0.1 });
     * const [basis, upper, lower] = ta.bb(close, 20, mult);
     * ```
     */
    float(defval, title, opts) {
        const a = inputArgs('float', defval, title, opts);
        return registerNumeric('float', a.defval, a.title, a.opts);
    },
    /**
     * Declares an on / off setting (a checkbox) and returns its value. Shown only in the settings by default.
     * @param defval - Default value, or every argument by name (`{ defval, title... }`).
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_bool`).
     * @param opts - The common input options (`group`, `inline`, `tooltip`, `confirm`, `display`, `active`, `id`).
     * @returns The current value: the user's value, else `defval`.
     * @example
     * ```js
     * const showMa = input.bool(true, "Show MA");
     * plot(ta.sma(close, 20), "MA", { display: showMa ? display.all : display.none });
     * ```
     */
    bool(defval, title, opts) {
        const a = inputArgs('bool', defval, title, opts);
        return registerInput({ type: 'bool', defval: a.defval, title: a.title, ...common(a.opts) }, 'input_bool');
    },
    /**
     * Declares a text setting and returns its value; with `options`, a drop-down list of choices.
     * @param defval - Default value (one of `options` when they are given), or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_string`).
     * @param opts - `options` (a choice list) and the common input options.
     * @returns The current value: the user's value, else `defval`.
     * @example
     * ```js
     * const maType = input.string("EMA", "MA type", { options: ["SMA", "EMA"] });
     * const ma = maType === "SMA" ? ta.sma(close, 20) : ta.ema(close, 20);
     * ```
     */
    string(defval, title, opts) {
        const a = inputArgs('string', defval, title, opts);
        return registerInput({ type: 'string', defval: a.defval, title: a.title, options: a.opts.options, ...common(a.opts) }, 'input_string');
    },
    /**
     * Declares a multi-line text setting (lines separated by a newline) and returns its value, e.g. a list of levels
     * the script parses. Shown only in the settings by default.
     * @param defval - Default text, or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_text_area`).
     * @param opts - The common input options.
     * @returns The current text: the user's text, else `defval`.
     * @example
     * ```js
     * const text = input.text_area("100\n105\n110", "Levels");
     * for (const lvl of text.split("\n")) hline(Number(lvl), "Level " + lvl);
     * ```
     */
    text_area(defval, title, opts) {
        const a = inputArgs('text_area', defval, title, opts);
        return registerInput({ type: 'text_area', defval: a.defval, title: a.title, ...common(a.opts) }, 'input_text_area');
    },
    /**
     * Declares a colour setting (a colour picker) and returns its value. The default's transparency is kept to 2
     * decimals (`color.new(c, 90)` gives the alpha byte 26); a value given by the host is used as it is. Shown only in
     * the settings by default.
     * @param defval - Default colour (`color.blue`, `"#2962FF"`, `color.new(...)`), or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_color`).
     * @param opts - The common input options.
     * @returns The current colour string: the user's colour, else `defval`.
     * @example
     * ```js
     * const lineColor = input.color(color.teal, "Line colour");
     * plot(ta.ema(close, 20), "EMA", { color: lineColor });
     * ```
     */
    color(defval, title, opts) {
        const a = inputArgs('color', defval, title, opts);
        return registerInput({ type: 'color', defval: inputColorDefault(a.defval), title: a.title, ...common(a.opts) }, 'input_color');
    },
    /**
     * Declares a source setting (the price a calculation reads) and returns it as a Series. The choices are `open`,
     * `high`, `low`, `close`, `volume`, `hl2`, `hlc3`, `ohlc4`, `hlcc4`, and the outputs of other scripts on the chart
     * when the host allows it (an unknown source gives `close`).
     * @param defval - Default source, by name (`"close"`) or as the built-in Series (`close`), or every argument by
     *   name. Default: `"close"`.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_source`).
     * @param opts - The common input options.
     * @returns The chosen source as a Series.
     * @example
     * ```js
     * const src = input.source(close, "Source");
     * plot(ta.sma(src, 20), "SMA");
     * ```
     */
    source(defval = 'close', title, opts) {
        const a = inputArgs('source', defval, title, opts);
        const name = registerInput({ type: 'source', defval: sourceName(a.defval ?? 'close'), title: a.title, ...common(a.opts) }, 'input_source');
        return sourceSeries(name);
    },
    /**
     * Declares a timeframe setting (a timeframe picker) and returns its value, for `request.security()` or
     * `timeframe.change()`.
     * @param defval - Default timeframe: `"60"` (60 minutes), `"D"`, `"W"`, `"M"`...; `""` is the chart's timeframe.
     *   Or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_timeframe`).
     * @param opts - `options` (a choice list of timeframes) and the common input options.
     * @returns The current timeframe string (`""`: the chart's timeframe).
     * @example
     * ```js
     * const tf = input.timeframe("D", "Higher timeframe");
     * const htfClose = request.security("", tf, () => close);
     * ```
     */
    timeframe(defval, title, opts) {
        const a = inputArgs('timeframe', defval, title, opts);
        return registerInput({ type: 'timeframe', defval: a.defval, title: a.title, options: a.opts.options, ...common(a.opts) }, 'input_timeframe');
    },
    /**
     * Declares a trading-hours setting and returns its value, a session string for `time()` or `inSession()`.
     * @param defval - Default session: `"HHMM-HHMM"`, optionally followed by `:` and the days (1 = Sunday ...
     *   7 = Saturday), e.g. `"0930-1600"` or `"0930-1600:23456"`. Or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_session`).
     * @param opts - `options` (a choice list of sessions) and the common input options.
     * @returns The current session string.
     * @example
     * ```js
     * const sess = input.session("0930-1600", "Session");
     * bgcolor(color.when(na(time("", sess)).not(), color.new(color.blue, 90)));
     * ```
     */
    session(defval, title, opts) {
        const a = inputArgs('session', defval, title, opts);
        return registerInput({ type: 'session', defval: a.defval, title: a.title, options: a.opts.options, ...common(a.opts) }, 'input_session');
    },
    /**
     * Declares a symbol setting (a symbol search) and returns its value, a ticker id for `request.security()` of
     * another symbol.
     * @param defval - Default ticker id, `"EXCHANGE:TICKER"` (`"NASDAQ:MSFT"`), or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_symbol`).
     * @param opts - `options` (a choice list of symbols) and the common input options.
     * @returns The current ticker id.
     * @example
     * ```js
     * const other = input.symbol("NASDAQ:MSFT", "Compare with");
     * plot(request.security(other, "", () => close), "Other close");
     * ```
     */
    symbol(defval, title, opts) {
        const a = inputArgs('symbol', defval, title, opts);
        return registerInput({ type: 'symbol', defval: a.defval, title: a.title, options: a.opts.options, ...common(a.opts) }, 'input_symbol');
    },
    /**
     * Declares a price-level setting (a number field) and returns its value. With `confirm: true` the host can ask the
     * user to pick it on the chart; an `inline` id shared with an `input.time()` makes one chart point of both.
     * @param defval - Default price, or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_float`).
     * @param opts - The common input options.
     * @returns The current price: the user's value, else `defval`.
     * @example
     * ```js
     * const level = input.price(100, "Level", { confirm: true });
     * hline(level, "Level");
     * ```
     */
    price(defval, title, opts) {
        const a = inputArgs('price', defval, title, opts);
        return registerNumeric('price', a.defval, a.title, a.opts, 'float');
    },
    /**
     * Declares a choice among the fields of an enum made with `defineEnum()` and returns the chosen field. The
     * settings list the fields by title; the host stores the field's name.
     * @param defval - Default field (`MaType.sma`), or every argument by name. It must be one of `options`.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_enum`).
     * @param opts - `options` (only these fields of the enum) and the common input options.
     * @returns The chosen field; compare it with `===`.
     * @example
     * ```js
     * const MaType = defineEnum({ sma: "Simple", ema: "Exponential" });
     * const maType = input.enum(MaType.sma, "Average");
     * const ma = maType === MaType.ema ? ta.ema(close, 20) : ta.sma(close, 20);
     * ```
     */
    enum(defval, title, opts) {
        const a = inputArgs('enum', defval, title, opts);
        const fields = a.defval === undefined ? undefined : enumFieldsOf.get(a.defval);
        if (!fields)
            throw new TypeError('input.enum(): the default is a field of an enum made with defineEnum(), e.g. input.enum(MaType.sma, "Average").');
        const choices = a.opts.options ?? fields;
        for (const f of choices) {
            if (!fields.includes(f))
                throw new TypeError('input.enum(): the options are fields of the enum of the default.');
        }
        if (!choices.includes(a.defval))
            throw new TypeError('input.enum(): the default is one of the options.');
        const name = registerInput({
            type: 'enum',
            defval: a.defval.name,
            title: a.title,
            options: choices.map((f) => f.name),
            optionsTitles: Object.fromEntries(choices.map((f) => [f.name, f.title])),
            ...common(a.opts),
        }, 'input_enum');
        return (choices.find((f) => f.name === name) ?? a.defval);
    },
    /**
     * Declares a date-and-time setting and returns it as a UNIX time in milliseconds. With `confirm: true` the host
     * can ask the user to pick it on the chart. Shown only in the settings by default.
     * @param defval - Default time in ms, usually from `timestamp()`, or every argument by name.
     * @param title - Label in the settings, or the options with `title` in them. Default: none (id `input_time`).
     * @param opts - The common input options.
     * @returns The current time in ms: the user's value, else `defval`.
     * @example
     * ```js
     * const start = input.time(timestamp("2024-01-01"), "Start");
     * bgcolor(color.when(time.gte(start), color.new(color.green, 90)));
     * ```
     */
    time(defval, title, opts) {
        const a = inputArgs('time', defval, title, opts);
        const v = registerInput({ type: 'time', defval: a.defval, title: a.title, ...common(a.opts) }, 'input_time');
        return typeof v === 'number' ? v : a.defval;
    },
});
// ── OHLCV builtins ───────────────────────────────────────────────────────────
/**
 * Opening price of each bar, as a Series. In a bar loop, `c.open` is the value of the current bar.
 * @example
 * ```js
 * const body = close.sub(open);
 * plot(body, "Body", { style: plot.style_columns });
 * ```
 */
export const open = Series.fromBars(ctxBars, 'open');
/**
 * Highest price of each bar, as a Series. In a bar loop, `c.high` is the value of the current bar.
 * @example
 * ```js
 * plot(ta.highest(high, 20), "20-bar high");
 * ```
 */
export const high = Series.fromBars(ctxBars, 'high');
/**
 * Lowest price of each bar, as a Series. In a bar loop, `c.low` is the value of the current bar.
 * @example
 * ```js
 * plot(ta.lowest(low, 20), "20-bar low");
 * ```
 */
export const low = Series.fromBars(ctxBars, 'low');
/**
 * Closing price of each bar, as a Series (on the forming bar, the latest price). The usual source of indicators.
 * In a bar loop, `c.close` is the value of the current bar.
 * @example
 * ```js
 * plot(ta.sma(close, 20), "SMA");
 * ```
 */
export const close = Series.fromBars(ctxBars, 'close');
/**
 * Traded volume of each bar, as a Series (NaN when the data has no volume). In a bar loop, `c.volume`.
 * @example
 * ```js
 * plot(volume, "Volume", { style: plot.style_columns });
 * ```
 */
export const volume = Series.fromBars(ctxBars, 'volume');
/**
 * Median price of each bar, (high + low) / 2, as a Series.
 * @example
 * ```js
 * plot(ta.sma(hl2, 10), "Median SMA");
 * ```
 */
export const hl2 = new Series(ctxBars, (b) => (b.high + b.low) / 2);
/**
 * Typical price of each bar, (high + low + close) / 3, as a Series.
 * @example
 * ```js
 * plot(ta.sma(hlc3, 20), "Typical SMA");
 * ```
 */
export const hlc3 = new Series(ctxBars, (b) => (b.high + b.low + b.close) / 3);
/**
 * Average price of each bar, (open + high + low + close) / 4, as a Series.
 * @example
 * ```js
 * plot(ohlc4, "OHLC average");
 * ```
 */
export const ohlc4 = new Series(ctxBars, (b) => (b.open + b.high + b.low + b.close) / 4);
/**
 * Weighted close of each bar, (high + low + close + close) / 4, as a Series.
 * @example
 * ```js
 * plot(ta.ema(hlcc4, 20), "Weighted close EMA");
 * ```
 */
export const hlcc4 = new Series(ctxBars, (b) => (b.high + b.low + 2 * b.close) / 4);
/**
 * Index of each bar, as a Series: 0 on the oldest bar, then 1, 2... In a bar loop, `c.i` is the same number.
 * @example
 * ```js
 * plotshape(bar_index.mod(10).eq(0), "Every 10 bars", { style: shape.circle });
 * ```
 */
export const bar_index = new Series(ctxBars, (_b, i) => i);
bar_index.fullHistory = true;
/**
 * Index of the last bar of the chart, the same on every bar, as a Series. In a bar loop, `c.n - 1` (a live chart
 * calculates a script that reads it in full; for the last bar, `c.get(barstate.islast) === 1`).
 * @example
 * ```js
 * bgcolor(color.when(bar_index.gte(last_bar_index.sub(9)), color.new(color.blue, 90)), { title: "Last 10 bars" });
 * ```
 */
export const last_bar_index = new Series(ctxBars, (_b, _i, data) => {
    // the same value on every bar, changed by a new bar: not kept by an incremental run (#196), but the same in the
    // intrabar runs of a backtest (the chart's last bar, #206)
    if (!intrabarRun)
        incremental.nonIncremental('last_bar_index');
    return chartBarCount(data.length) - 1;
});
last_bar_index.fullHistory = true;
// built-in price variables keep the whole history (no 5000-bar limit)
for (const s of [hl2, hlc3, ohlc4, hlcc4])
    s.fullHistory = true;
const SOURCES = { open, high, low, close, volume, hl2, hlc3, ohlc4, hlcc4 };
/** The name of a source default: `input.source(close)` as `input.source("close")` (PineScript passes the series). */
function sourceName(defval) {
    if (typeof defval === 'string')
        return defval;
    const name = Object.keys(SOURCES).find((k) => SOURCES[k] === defval);
    if (!name) {
        throw new Error('input.source(): the default must be a built-in source (open, high, low, close, volume, hl2, hlc3, ohlc4, hlcc4).');
    }
    return name;
}
function sourceSeries(name) {
    const builtin = SOURCES[name];
    if (builtin)
        return builtin;
    // Another source (study on study): its values as the host gives them now, aligned with the bars.
    const ext = externalSource(name);
    if (!ext)
        return close;
    const values = Array.from(ext);
    return new Series(ctxBars, (_bar, i) => values[i] ?? NaN);
}
// ── Bound ta namespace ───────────────────────────────────────────────────────
const bars = () => ctxBars.bars;
/** A Series bound to the context bars whose values come from one pass over all bars
 *  (cumulative indicators), recomputed when the bars version changes. */
function barsSeries(compute) {
    let version = -1;
    let values = [];
    return new Series(ctxBars, (_bar, i, data) => {
        if (version !== ctxBars.version) {
            values = compute(data).toArray();
            version = ctxBars.version;
        }
        return values[i] ?? NaN;
    });
}
// ── Guards for script mistakes ───────────────────────────────────────────────
/** Edit distance of two names (for the "did you mean" of a namespace). */
function editDistance(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        let diag = row[0];
        row[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const up = row[j];
            row[j] = Math.min(up + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
            diag = up;
        }
    }
    return row[b.length];
}
/** Names a tool reads to probe an object (promise, JSON, test matchers, module interop): never an error. */
const PROBED_NAMES = new Set(['then', 'toJSON', 'asymmetricMatch', 'nodeType', 'tagName', 'inspect', 'default']);
/**
 * Compile-time check that a namespace's documented interface lists exactly the members of its implementation: a
 * member added to one but not the other makes the call fail to type-check (the argument becomes `false`).
 */
function sameKeys(_same) { }
/**
 * A namespace whose unknown members throw instead of being `undefined`: `ta.smaa(close, 5)` fails with
 * "ta.smaa does not exist. Did you mean ta.sma?" rather than "ta.smaa is not a function", and `color.purpel`
 * fails where it is read rather than giving a plot with no colour.
 */
function strictNamespace(name, members) {
    return new Proxy(members, {
        get(target, prop, receiver) {
            if (typeof prop === 'symbol' || prop in target || PROBED_NAMES.has(prop) || /^[_$@]/.test(prop)) {
                return Reflect.get(target, prop, receiver);
            }
            const keys = Object.keys(target);
            const lower = prop.toLowerCase();
            const ranked = keys
                .map((k) => ({ k, d: editDistance(lower, k.toLowerCase()) }))
                .filter(({ k, d }) => {
                const key = k.toLowerCase();
                return d <= Math.max(1, Math.floor(prop.length / 3)) || key.includes(lower) || (key.length >= 3 && lower.includes(key));
            })
                .sort((x, y) => x.d - y.d)
                .slice(0, 3)
                .map(({ k }) => `${name}.${k}`);
            throw new TypeError(`${name}.${prop} does not exist.` + (ranked.length ? ` Did you mean ${ranked.join(', ')}?` : '') +
                ' See docs/inventory.md for the supported functions.');
        },
    });
}
/**
 * The ta.* functions compute a whole Series in one call. Called inside an eachBar() callback, a call runs again on
 * every bar (slow) and returns a Series, not the value of the bar, and it has no per-bar history: the call throws
 * with the fix.
 */
function outsideBarLoops(members, ns = 'ta') {
    const out = {};
    for (const [key, value] of Object.entries(members)) {
        if (typeof value !== 'function') {
            out[key] = value;
            continue;
        }
        const fn = value;
        out[key] = function (...args) {
            if (currentBar >= 0) {
                throw new Error(`${ns}.${key}() was called inside eachBar(): a ${ns}.* call computes the whole Series at once. ` +
                    `Compute it before the loop (const x = ${ns}.${key}(...)) and read the bar's value with c.get(x). ` +
                    'For a ta.* call that the script you port has inside an if block or a for loop, use the callsite.* call sites.');
            }
            return fn.apply(this, args);
        };
    }
    return out;
}
/**
 * A ta.* call of the script that has a {@link taStep} machine (#196). Outside an incremental run, the array function
 * (`full`). In an incremental run, the machine steps every bar of a recorded run, and only the bars from the forming bar
 * of the previous run in a resumed one (the machine holds the state of the last confirmed bar): the same doubles
 * (tests/ta/step.test.ts).
 */
function stepped(kind, make, sources, args, outs, full) {
    const run = incremental.active;
    if (!run)
        return full();
    const slot = run.taSlot++;
    const b = sources[0] ? sources[0].bars : bars();
    const n = b.length;
    const values = sources.map((s) => s.toArray());
    let mem;
    let from = 0;
    const prev = run.mode === 'resume' ? run.prev?.ta[slot] : undefined;
    if (run.mode === 'resume') {
        if (!prev || prev.kind !== kind)
            incremental.nonIncremental(`a new ta.${kind}() call`);
        from = run.from;
        // the arrays of the previous run are the run's own: their first values are kept in place
        mem = { kind, machine: prev.machine, outs: prev.outs };
    }
    else {
        mem = { kind, machine: make(), outs: Array.from({ length: outs }, () => []) };
    }
    for (const o of mem.outs)
        o.length = n;
    for (let i = from; i < n; i++) {
        const r = mem.machine.step(...args(values, i));
        if (outs === 1)
            mem.outs[0][i] = typeof r === 'boolean' ? (r ? 1 : 0) : r;
        else
            for (let k = 0; k < outs; k++)
                mem.outs[k][i] = r[k];
        // the forming bar is not committed: the next update steps it again from the confirmed bars
        if (i < n - 1)
            mem.machine.commit();
    }
    run.next.ta[slot] = mem;
    const series = mem.outs.map((o) => Series.fromArray(b, o));
    return (outs === 1 ? series[0] : series);
}
const at = (v, k, i) => v[k][i];
/** A condition is true on a bar when its value is non-zero and not NaN, as in `iff()`. */
const truthAt = (v, k, i) => { const x = v[k][i]; return x !== 0 && !Number.isNaN(x); };
/** The ta.* calls computed bar by bar in an incremental run (a length given as a Series uses the array function). */
const steppedTa = {
    sma: (source, length) => typeof length === 'number'
        ? stepped('sma', taStep.sma, [source], (v, i) => [at(v, 0, i), length], 1, () => taSeries.sma(source, length))
        : taSeries.sma(source, length),
    ema: (source, length) => stepped('ema', () => taStep.ema(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.ema(source, length)),
    rma: (source, length) => stepped('rma', () => taStep.rma(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.rma(source, length)),
    wma: (source, length) => typeof length === 'number'
        ? stepped('wma', taStep.wma, [source], (v, i) => [at(v, 0, i), length], 1, () => taSeries.wma(source, length))
        : taSeries.wma(source, length),
    rsi: (source, length) => typeof length === 'number'
        ? stepped('rsi', () => taStep.rsi(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.rsi(source, length))
        : taSeries.rsi(source, length),
    change: (source, length = 1) => stepped('change', () => taStep.change(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.change(source, length)),
    mom: (source, length) => stepped('mom', () => taStep.mom(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.mom(source, length)),
    roc: (source, length) => stepped('roc', () => taStep.roc(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.roc(source, length)),
    cum: (source) => stepped('cum', taStep.cum, [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.cum(source)),
    stdev: (source, length, biased = true) => typeof length === 'number'
        ? stepped('stdev', taStep.stdev, [source], (v, i) => [at(v, 0, i), length, biased], 1, () => taSeries.stdev(source, length, biased))
        : taSeries.stdev(source, length, biased),
    variance: (source, length, biased = true) => typeof length === 'number'
        ? stepped('variance', taStep.variance, [source], (v, i) => [at(v, 0, i), length, biased], 1, () => taSeries.variance(source, length, biased))
        : taSeries.variance(source, length, biased),
    crossover: (a, b) => stepped('crossover', taStep.crossover, typeof b === 'number' ? [a] : [a, b], (v, i) => [at(v, 0, i), typeof b === 'number' ? b : at(v, 1, i)], 1, () => taSeries.crossover(a, b)),
    crossunder: (a, b) => stepped('crossunder', taStep.crossunder, typeof b === 'number' ? [a] : [a, b], (v, i) => [at(v, 0, i), typeof b === 'number' ? b : at(v, 1, i)], 1, () => taSeries.crossunder(a, b)),
    cross: (a, b) => stepped('cross', taStep.cross, typeof b === 'number' ? [a] : [a, b], (v, i) => [at(v, 0, i), typeof b === 'number' ? b : at(v, 1, i)], 1, () => taSeries.cross(a, b)),
    barssince: (condition) => stepped('barssince', taStep.barssince, [condition], (v, i) => [truthAt(v, 0, i)], 1, () => taSeries.barssince(condition)),
    valuewhen: (condition, source, occurrence) => stepped('valuewhen', () => taStep.valuewhen(occurrence), [condition, source], (v, i) => [truthAt(v, 0, i), at(v, 1, i)], 1, () => taSeries.valuewhen(condition, source, occurrence)),
    macd: (source, fastLength, slowLength, signalLength) => stepped('macd', () => taStep.macd(fastLength, slowLength, signalLength), [source], (v, i) => [at(v, 0, i)], 3, () => taSeries.macd(source, fastLength, slowLength, signalLength)),
    bb: (source, length, mult) => stepped('bb', () => taStep.bb(length, mult), [source], (v, i) => [at(v, 0, i)], 3, () => taSeries.bb(source, length, mult)),
    hma: (source, length) => stepped('hma', () => taStep.hma(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.hma(source, length)),
    dev: (source, length) => stepped('dev', () => taStep.dev(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.dev(source, length)),
    cci: (source, length) => stepped('cci', () => taStep.cci(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.cci(source, length)),
    percentrank: (source, length) => stepped('percentrank', () => taStep.percentrank(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.percentrank(source, length)),
    median: (source, length) => stepped('median', () => taStep.median(length), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.median(source, length)),
    linreg: (source, length, offset = 0) => stepped('linreg', () => taStep.linreg(length, offset), [source], (v, i) => [at(v, 0, i)], 1, () => taSeries.linreg(source, length, offset)),
    correlation: (a, b, length) => stepped('correlation', () => taStep.correlation(length), [a, b], (v, i) => [at(v, 0, i), at(v, 1, i)], 1, () => taSeries.correlation(a, b, length)),
    stoch: (source, highSource, lowSource, length) => stepped('stoch', () => taStep.stoch(length), [source, highSource, lowSource], (v, i) => [at(v, 0, i), at(v, 1, i), at(v, 2, i)], 1, () => taSeries.stoch(source, highSource, lowSource, length)),
};
// The library's own `ta` object (bars-first functions) is not a script member.
const { ta: _libraryTa, ...taFunctions } = taSeries;
void _libraryTa;
/** ta.* with the chart-implicit (bars-first) functions bound to the context,
 *  so scripts call them like `ta.tr(true)`, `ta.atr(14)`. Its members and their documentation: {@link TaNamespace}. */
const taMembers = strictNamespace('ta', outsideBarLoops({
    ...taFunctions,
    ...steppedTa,
    tr: (handleNa = false) => stepped('tr', () => taStep.tr(handleNa), [high, low, close], (v, i) => [at(v, 0, i), at(v, 1, i), at(v, 2, i)], 1, () => taSeries.tr(bars(), handleNa)),
    atr: (length) => stepped('atr', () => taStep.atr(length), [high, low, close], (v, i) => [at(v, 0, i), at(v, 1, i), at(v, 2, i)], 1, () => taSeries.atr(bars(), length)),
    sar: (start, inc, max) => taSeries.sar(bars(), start, inc, max),
    wpr: (length = 14) => stepped('wpr', () => taStep.wpr(length), [high, low, close], (v, i) => [at(v, 0, i), at(v, 1, i), at(v, 2, i)], 1, () => taSeries.wpr(bars(), length)),
    supertrend: (factor, atrLength) => stepped('supertrend', () => taStep.supertrend(factor, atrLength), [high, low, close], (v, i) => [at(v, 0, i), at(v, 1, i), at(v, 2, i)], 2, () => taSeries.supertrend(bars(), factor, atrLength)),
    dmi: (diLength, adxSmoothing) => stepped('dmi', () => taStep.dmi(diLength, adxSmoothing), [high, low, close], (v, i) => [at(v, 0, i), at(v, 1, i), at(v, 2, i)], 3, () => taSeries.dmi(bars(), diLength, adxSmoothing)),
    kc: (source, length, mult, useTrueRange) => taSeries.kc(bars(), source, length, mult, useTrueRange),
    kcw: (source, length, mult, useTrueRange) => taSeries.kcw(bars(), source, length, mult, useTrueRange),
    ichimoku: (conversionPeriods, basePeriods, laggingSpan2Periods, displacement) => {
        // The library's lagging span is the close of a later bar: a script gets the close, drawn back with a plot offset,
        // so that no value reads a future bar.
        const [conversion, base, leadA, leadB] = taSeries.ichimoku(bars(), conversionPeriods, basePeriods, laggingSpan2Periods, displacement);
        return [conversion, base, leadA, leadB, close];
    },
    /** `ta.highest(source, length)` or `ta.highest(length)` (source = high). */
    highest: (sourceOrLength, length) => {
        const source = typeof sourceOrLength === 'number' ? high : sourceOrLength;
        const len = typeof sourceOrLength === 'number' ? sourceOrLength : length;
        return typeof len === 'number'
            ? stepped('highest', taStep.highest, [source], (v, i) => [at(v, 0, i), len], 1, () => taSeries.highest(source, len))
            : taSeries.highest(source, len);
    },
    /** `ta.lowest(source, length)` or `ta.lowest(length)` (source = low). */
    lowest: (sourceOrLength, length) => {
        const source = typeof sourceOrLength === 'number' ? low : sourceOrLength;
        const len = typeof sourceOrLength === 'number' ? sourceOrLength : length;
        return typeof len === 'number'
            ? stepped('lowest', taStep.lowest, [source], (v, i) => [at(v, 0, i), len], 1, () => taSeries.lowest(source, len))
            : taSeries.lowest(source, len);
    },
    /** `ta.highestbars(source, length)` or `ta.highestbars(length)` (source = high); offsets are 0 or negative. */
    highestbars: (sourceOrLength, length) => typeof sourceOrLength === 'number'
        ? taSeries.highestbars(high, sourceOrLength)
        : taSeries.highestbars(sourceOrLength, length),
    /** `ta.lowestbars(source, length)` or `ta.lowestbars(length)` (source = low); offsets are 0 or negative. */
    lowestbars: (sourceOrLength, length) => typeof sourceOrLength === 'number'
        ? taSeries.lowestbars(low, sourceOrLength)
        : taSeries.lowestbars(sourceOrLength, length),
    /** `ta.vwap(source, anchor?, stdev_mult?)` with the chart volume; the default anchor is a new trading day
     *  and the first bar: as in PineScript, the first loaded bars (a day in progress) have a value. On D / W / M
     *  charts every bar is a new day (no time zone or session needed); on intraday charts it needs the chart context
     *  (timeframe, time zone, session). */
    vwap: ((source, anchor, stdev_mult) => {
        const a = anchor ?? vwapAnchor();
        return stdev_mult === undefined ? taSeries.vwap(source, volume, a) : taSeries.vwapBands(source, volume, a, stdev_mult);
    }),
    /** `ta.vwma(source, length)` with the chart volume, as PineScript; a third argument gives another volume. */
    vwma: (source, length, vol) => stepped('vwma', () => taStep.vwma(length), [source, vol ?? volume], (v, i) => [at(v, 0, i), at(v, 1, i)], 1, () => taSeries.vwma(source, length, vol ?? volume)),
    /** `ta.mfi(source, length)` with the chart volume (PineScript takes 2 arguments). */
    mfi: (source, length) => stepped('mfi', () => taStep.mfi(length), [source, volume], (v, i) => [at(v, 0, i), at(v, 1, i)], 1, () => taSeries.mfi(source, length, volume)),
    /** `ta.pivothigh(source, leftbars, rightbars)` or `ta.pivothigh(leftbars, rightbars)` (source = high).
     *  The value appears `rightbars` bars after the pivot bar, as in PineScript. */
    pivothigh: (sourceOrLeft, leftOrRight, rightbars) => typeof sourceOrLeft === 'number'
        ? taSeries.pivothigh(high, sourceOrLeft, leftOrRight)
        : taSeries.pivothigh(sourceOrLeft, leftOrRight, rightbars),
    /** `ta.pivotlow(source, leftbars, rightbars)` or `ta.pivotlow(leftbars, rightbars)` (source = low). */
    pivotlow: (sourceOrLeft, leftOrRight, rightbars) => typeof sourceOrLeft === 'number'
        ? taSeries.pivotlow(low, sourceOrLeft, leftOrRight)
        : taSeries.pivotlow(sourceOrLeft, leftOrRight, rightbars),
    // PineScript variables of the chart bars: `ta.obv`, not `ta.obv()`.
    obv: barsSeries(taSeries.obv),
    pvt: barsSeries(taSeries.pvt),
    accdist: barsSeries(taSeries.accdist),
    nvi: barsSeries(taSeries.nvi),
    pvi: barsSeries(taSeries.pvi),
    iii: barsSeries(taSeries.iii),
    wad: barsSeries(taSeries.wad),
    wvad: barsSeries(taSeries.wvad),
    zigzag: (deviation, depth, backstep) => taSeries.zigzag(bars(), deviation, depth, backstep),
}));
/**
 * Technical analysis: moving averages, oscillators, bands, crosses, pivots and volume indicators. Each function
 * computes a whole Series in one call: call it before any `eachBar()` loop and read a bar's value with `c.get(x)`.
 * @example
 * ```js
 * const fast = ta.ema(close, 12), slow = ta.ema(close, 26);
 * plot(fast, "Fast"); plot(slow, "Slow");
 * ```
 */
export const ta = taMembers;
sameKeys(true);
export function fixnan(source) {
    if (source instanceof Series)
        return Series.fromArray(ctxBars, fixnanValues(source.toArray()));
    // the colours are the same set: the palette stays
    return withPalette(fixnanValues(source), colorPalettes.get(source));
}
export function na(x) {
    if (x instanceof Series)
        return Series.fromArray(ctxBars, x.toArray().map((v) => (isNA(v) ? 1 : 0)));
    return x === '' || isNA(x);
}
export function nz(source, replacement = 0) {
    if (source instanceof Series) {
        const values = source.toArray();
        const rep = replacement instanceof Series ? replacement.toArray() : undefined;
        const r = rep ? 0 : Number(replacement);
        return Series.fromArray(ctxBars, values.map((v, i) => (isNA(v) ? (rep ? rep[i] : r) : v)));
    }
    return nzValue(source, replacement);
}
// ── Color helpers ────────────────────────────────────────────────────────────
/**
 * The palette of a per-bar colour array: the constant colours it chooses from (PineScript compiles the colours of a
 * conditional colour expression into a palette, in their order in the expression). An array without one (colours
 * computed per bar) has none: its colours cannot be changed one by one.
 */
const colorPalettes = new WeakMap();
function withPalette(colors, palette) {
    if (palette?.length)
        colorPalettes.set(colors, palette);
    return colors;
}
/** The palette of a colour argument given as a per-bar array, if it has one. */
function paletteOfColors(col) {
    return typeof col === 'object' && col !== null ? colorPalettes.get(col) : undefined;
}
function colorWhen(cond, colorTrue, colorFalse) {
    const colors = cond.toArray().map((v) => (!isNA(v) && v !== 0 ? colorTrue : colorFalse));
    const palette = [colorTrue, ...(colorFalse !== undefined && colorFalse !== colorTrue ? [colorFalse] : [])];
    return withPalette(colors, palette);
}
function fromGradient(value, bottom_value, top_value, bottom_color, top_color) {
    const args = [value, bottom_value, top_value];
    if (!args.some((a) => a instanceof Series) && !Array.isArray(bottom_color) && !Array.isArray(top_color)) {
        return colorCore.from_gradient(value, bottom_value, top_value, bottom_color, top_color);
    }
    const [v, lo, hi] = args.map((a) => (a instanceof Series ? a.toArray() : undefined));
    const at = (arr, num, i) => (arr ? arr[i] : num);
    const colorAt = (c, i) => (Array.isArray(c) ? c[i] : c);
    return Array.from({ length: ctxBars.length }, (_, i) => colorCore.from_gradient(at(v, value, i), at(lo, bottom_value, i), at(hi, top_value, i), colorAt(bottom_color, i), colorAt(top_color, i)));
}
const colorMembers = strictNamespace('color', {
    ...colorCore,
    new: colorCore.new_color,
    from_gradient: fromGradient,
    when: colorWhen,
    /**
     * Not in PineScript: the colour faded by `amount`, from 0 (unchanged) to 1 (invisible): `color.fade(color.red, 0.8)`
     * is `color.new(color.red, 80)`.
     */
    fade: (c, amount) => {
        if (typeof amount !== 'number' || !(amount >= 0 && amount <= 1)) {
            throw new ScriptError(`color.fade(): the amount is from 0 (unchanged) to 1 (invisible), got ${shown(amount)}.`);
        }
        return colorCore.new_color(c, amount * 100);
    },
});
/**
 * Colours: named colours (`color.red`, `color.teal`...), `color.new` for transparency, `color.rgb`, gradients, and
 * `color.when` to pick a colour per bar for `plot()`, `fill()`, `bgcolor()` and `barcolor()`.
 * @example
 * ```js
 * const up = close.gt(open);
 * plot(close, "Close", { color: color.when(up, color.green, color.red) });
 * bgcolor(color.new(color.blue, 90));
 * ```
 */
export const color = colorMembers;
sameKeys(true);
/**
 * The titles an output gets when the script gives none (`plot` is "Plot", `hline` is "Level"...): the style settings
 * and the alert lists show them.
 */
export const DEFAULT_OUTPUT_TITLES = {
    /** Title of a `plot()` without one. */
    plot: 'Plot',
    /** Title of an `hline()` without one. */
    hline: 'Level',
    /** Title of a `fill()` between two plots without one. */
    plotFill: 'Plots Background',
    /** Title of a `fill()` between two hlines without one. */
    hlineFill: 'Hlines Background',
    /** Title of a `plotshape()` without one. */
    shape: 'Shapes',
    /** Title of a `plotchar()` without one. */
    char: 'Chars',
    /** Title of a `plotarrow()` without one. */
    arrow: 'Arrows',
    /** Title of a `bgcolor()` without one. */
    bgcolor: 'Background Color',
    /** Title of a `barcolor()` without one. */
    barcolor: 'Bar Color',
    /** Title of a `plotcandle()` without one. */
    candle: 'PlotCandle',
    /** Title of a `plotbar()` without one. */
    bar: 'PlotBar',
};
const PLOT_OPTION_KEYS = ['offset', 'color', 'linewidth', 'style', 'linestyle', 'display', 'histbase', 'force_overlay', 'editable'];
/**
 * Draws a Series on the chart (a line by default, or a histogram, columns, area, circles...) and lists it in the
 * legend and the settings. Bars whose value is na (NaN or +/-Infinity) are not drawn.
 * @param source - The values to draw: a Series, or a number for the same value on every bar.
 * @param title - Name of the plot in the legend, the settings and the alerts. Default: "Plot".
 * @param options - Colour, width, style, line style, offset, display... Default: `{}` (a blue line).
 * @returns A handle to pass to `fill()`.
 * @example
 * ```js
 * const fast = plot(ta.ema(close, 12), "Fast", { color: color.teal, linewidth: 2 });
 * const slow = plot(ta.ema(close, 26), "Slow", { color: color.orange });
 * fill(fast, slow, color.new(color.gray, 85));
 * ```
 */
function plotImpl(source, title = DEFAULT_OUTPUT_TITLES.plot, options = {}) {
    if (intrabarRun)
        return { id: '', kind: 'plot' }; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    if (c.strict && typeof title !== 'string')
        throw new ScriptError(`plot(): the title is a text, e.g. plot(rsi, "RSI"), got ${shown(title)}.`);
    checkOptions('plot', options, PLOT_OPTION_KEYS);
    const series = typeof source === 'number' ? new Series(ctxBars, () => source) : source;
    if (!(series instanceof Series)) {
        throw new TypeError(`plot(): the value to plot is a series (close, ta.sma(close, 14)...) or a number, got ${shown(source)}.`);
    }
    const id = scriptOptions.plotIds === 'title' ? slugId(title, `plot${c.plotConfig.length}`, (c.plotIdsTaken ??= new Set())) : `plot${c.plotConfig.length}`;
    const perBar = Array.isArray(options.color) ? options.color : undefined;
    const palette = scriptOptions.palette === true ? DEFAULT_PALETTE : Array.isArray(scriptOptions.palette) && scriptOptions.palette.length ? scriptOptions.palette : null;
    let fallback = '#2962FF';
    if (palette && options.color === undefined) {
        const k = c.paletteUsed ?? 0;
        c.paletteUsed = k + 1;
        fallback = palette[k % palette.length];
    }
    const staticColor = typeof options.color === 'string' ? options.color : (perBar?.[perBar.length - 1] ?? fallback);
    c.plotConfig.push({
        id,
        title,
        color: staticColor,
        lineWidth: options.linewidth,
        style: options.style,
        linestyle: options.linestyle,
        display: options.display,
        histbase: options.histbase,
        forceOverlay: options.force_overlay,
        ...(options.editable === false ? { editable: false } : {}),
        ...(paletteOfColors(perBar) ? { palette: paletteOfColors(perBar) } : {}),
    });
    c.outputs.push({ kind: 'plot', id, title });
    const values = series.toArray();
    const b = bars();
    let data = [];
    // offset (PineScript plot(offset = k)): the value and colour of bar i are drawn on bar i + k; bars past the
    // chart's first or last bar are dropped
    const off = Math.trunc(options.offset ?? 0);
    let j0 = Math.max(0, off);
    // An incremental run (#196) keeps the points of the bars whose values did not change; pos[j]: points before bar j
    const run = incremental.active;
    const slot = run ? run.plotSlot++ : -1;
    let pos = [];
    const prev = run?.mode === 'resume' ? run.prev?.plots[slot] : undefined;
    const sig = `${off}|${perBar ? 'colors' : ''}`;
    if (prev && prev.sig === sig) {
        const from = Math.max(j0, run.from + Math.min(0, off));
        if (from < prev.pos.length) {
            // the points are given to the host: a copy of the kept ones (the positions are the run's own)
            data = prev.data.slice(0, prev.pos[from]);
            pos = prev.pos;
            pos.length = from;
            j0 = from;
        }
    }
    for (let j = 0; j < j0; j++)
        pos[j] ??= 0;
    let j = j0;
    for (; j < b.length && j - off < b.length; j++) {
        pos[j] = data.length;
        const i = j - off;
        const value = values[i];
        if (value === undefined || !Number.isFinite(value))
            continue; // PineScript plots +/-Infinity as na
        data.push(perBar ? { time: b[j].time, value, color: perBar[i] } : { time: b[j].time, value });
    }
    for (; j <= b.length; j++)
        pos[j] = data.length;
    if (run)
        run.next.plots[slot] = { data, pos, sig };
    c.plots[id] = data;
    return { id, kind: 'plot' };
}
/**
 * Draws a Series on the chart and lists it in the legend and the settings; `plot.style_*` and `plot.linestyle_*`
 * pick how it is drawn.
 * @example
 * ```js
 * const fast = plot(ta.ema(close, 12), "Fast", { color: color.teal, linewidth: 2 });
 * plot(ta.rsi(close, 14), "RSI", { style: plot.style_histogram });
 * ```
 */
export const plot = Object.assign(plotImpl, {
    style_line: 'line',
    style_linebr: 'linebr',
    style_stepline: 'stepline',
    style_steplinebr: 'steplinebr',
    style_stepline_diamond: 'stepline_diamond',
    style_histogram: 'histogram',
    style_columns: 'columns',
    style_area: 'area',
    style_areabr: 'areabr',
    style_circles: 'circles',
    style_cross: 'cross',
    linestyle_solid: 'solid',
    linestyle_dotted: 'dotted',
    linestyle_dashed: 'dashed',
});
/**
 * Draws a horizontal line at a fixed price (a level such as 70 / 30 on an oscillator).
 * @param price - Price of the line.
 * @param title - Name of the line in the settings. Default: "Level".
 * @param options - Colour, line style and width. Default: `{}` (a dashed line).
 * @returns A handle to pass to `fill()`.
 */
function hlineImpl(price, title = DEFAULT_OUTPUT_TITLES.hline, options = {}) {
    const c = collector();
    checkOptions('hline', options, ['color', 'linestyle', 'linewidth', 'editable']);
    const id = `hline${c.hlineConfig.length}`;
    c.hlineConfig.push({
        id,
        price,
        title,
        color: options.color,
        linestyle: options.linestyle ?? 'dashed',
        linewidth: options.linewidth,
        ...(options.editable === false ? { editable: false } : {}),
    });
    return { id, kind: 'hline' };
}
/**
 * Draws a horizontal line at a fixed price; `hline.style_*` picks its line style.
 * @example
 * ```js
 * const top = hline(70, "Overbought", { color: color.red });
 * const bottom = hline(30, "Oversold", { linestyle: hline.style_dotted });
 * fill(top, bottom, color.new(color.purple, 90));
 * ```
 */
export const hline = Object.assign(hlineImpl, {
    style_solid: 'solid',
    style_dotted: 'dotted',
    style_dashed: 'dashed',
});
function perBarValues(v, n) {
    return v instanceof Series ? v.toArray().slice(0, n) : new Array(n).fill(v);
}
function perBarColors(c, n) {
    if (Array.isArray(c))
        return Array.from({ length: n }, (_, i) => c[i] ?? null);
    return new Array(n).fill(c ?? null);
}
/** The colour of every bar when it is the same on all of them (and not na). */
function sameColor(colors) {
    const first = colors[0];
    return first && colors.every((x) => x === first) ? first : undefined;
}
export function fill(a, b, ...args) {
    if (intrabarRun)
        return; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    const third = args[0];
    let perBar;
    let staticColor;
    let title;
    let gradient;
    let editable;
    /** The per-bar colour argument as given (its palette) */
    let perBarArg;
    if (typeof third === 'number' || third instanceof Series) {
        const n = ctxBars.bars.length;
        gradient = {
            topValue: perBarValues(third, n),
            bottomValue: perBarValues(args[1], n),
            topColor: perBarColors(args[2], n),
            bottomColor: perBarColors(args[3], n),
        };
        title = args[4];
        editable = args[5];
    }
    else if (third !== null && typeof third === 'object' && !Array.isArray(third)) {
        const options = third;
        perBar = Array.isArray(options.color) ? options.color : undefined;
        perBarArg = perBar;
        staticColor = typeof options.color === 'string' ? options.color : undefined;
        title = options.title;
        editable = options.editable;
    }
    else {
        const color = third;
        perBar = Array.isArray(color) ? color.map((x) => x ?? '') : undefined;
        perBarArg = Array.isArray(color) ? color : undefined;
        staticColor = typeof color === 'string' ? color : undefined;
        title = args[1];
        editable = args[2];
    }
    const id = `fill${c.fillConfig.length}`;
    title ??= a.kind === 'hline' && b.kind === 'hline' ? DEFAULT_OUTPUT_TITLES.hlineFill : DEFAULT_OUTPUT_TITLES.plotFill;
    const topColor = gradient && sameColor(gradient.topColor);
    const bottomColor = gradient && sameColor(gradient.bottomColor);
    const hlines = a.kind === 'hline' && b.kind === 'hline';
    c.fillConfig.push({
        id,
        plot1: a.id,
        plot2: b.id,
        color: staticColor,
        // the per-bar data of a fill between plots is in the result
        ...(hlines ? { colors: perBar, gradient } : {}),
        title,
        ...(topColor ? { topColor } : {}),
        ...(bottomColor ? { bottomColor } : {}),
        ...(editable === false ? { editable: false } : {}),
        ...(paletteOfColors(perBarArg) ? { palette: paletteOfColors(perBarArg) } : {}),
    });
    if (hlines)
        return;
    c.fills.push({
        id,
        plot1: a.id,
        plot2: b.id,
        options: { color: staticColor, title },
        colors: perBar,
        gradient,
    });
}
/** PineScript shape.* style -> marker shape. */
const MARKER_SHAPES = {
    xcross: 'xcross',
    cross: 'cross',
    triangleup: 'triangleUp',
    triangledown: 'triangleDown',
    flag: 'flag',
    circle: 'circle',
    arrowup: 'arrowUp',
    arrowdown: 'arrowDown',
    labelup: 'labelUp',
    labeldown: 'labelDown',
    square: 'square',
    diamond: 'diamond',
};
/**
 * Marker position of a PineScript location. With location.absolute the shape sits on the price: a label pointing
 * down above it, a label pointing up below it, the other shapes (and the characters) centred on it.
 */
function markerPosition(location, shape) {
    switch (location) {
        case 'abovebar':
            return 'aboveBar';
        case 'belowbar':
            return 'belowBar';
        case 'top':
            return 'top';
        case 'bottom':
            return 'bottom';
        case 'absolute':
            return shape === 'labeldown' ? 'atPriceTop' : shape === 'labelup' ? 'atPriceBottom' : 'atPriceMiddle';
    }
}
/** Default colour of plotshape / plotchar markers. */
const MARKER_COLOR = '#2962FF';
/** The value of an output's series on each bar where it is not na (a condition: 1 or 0), at the bar it was computed
 *  on: what PineScript gives for the output in an alert message. */
function outputSeries(values, b) {
    const series = [];
    for (let i = 0; i < b.length; i++) {
        const v = values[i];
        if (typeof v === 'number' && Number.isFinite(v))
            series.push({ time: b[i].time, value: v });
        else if (typeof v === 'boolean')
            series.push({ time: b[i].time, value: v ? 1 : 0 });
    }
    return series;
}
/** Shared emitter for plotshape()/plotchar(). Emits one marker per bar where
 *  the condition is truthy (not na, not 0). A plotchar marker has the shape 'circle' and its character in `char`. */
function emitMarkers(kind, condition, title, options) {
    if (intrabarRun)
        return; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    const id = `${kind}${c.shapeConfig.filter((s) => s.kind === kind).length}`;
    title ??= DEFAULT_OUTPUT_TITLES[kind];
    const style = kind === 'shape' ? (options.style ?? 'xcross') : 'char';
    const char = kind === 'char' ? (options.char ?? '*') : undefined;
    const location = options.location ?? 'abovebar';
    c.shapeConfig.push({
        id,
        kind,
        title,
        style: kind === 'shape' ? style : undefined,
        char,
        location,
        color: options.color,
        text: options.text,
        textcolor: options.textcolor,
        size: options.size,
        offset: options.offset,
        forceOverlay: options.force_overlay,
        ...(options.editable === false ? { editable: false } : {}),
    });
    c.outputs.push({ kind, id, title });
    const shapeStyle = kind === 'shape' ? style : undefined;
    const template = {
        position: markerPosition(location, shapeStyle),
        shape: shapeStyle ? MARKER_SHAPES[shapeStyle] : 'circle',
        color: options.color ?? MARKER_COLOR,
        id,
    };
    if (char !== undefined)
        template.char = char;
    if (options.text !== undefined)
        template.text = options.text;
    if (options.textcolor !== undefined)
        template.textColor = options.textcolor;
    if (options.size !== undefined)
        template.size = options.size;
    if (options.tooltip !== undefined)
        template.tooltip = options.tooltip;
    if (options.force_overlay)
        template.forceOverlay = true;
    const values = condition.toArray();
    const b = bars();
    const off = options.offset ?? 0;
    c.outputValues[id] = outputSeries(values, b);
    for (let i = 0; i < b.length; i++) {
        const v = values[i];
        if (v === undefined || Number.isNaN(v) || v === 0)
            continue;
        const j = i + off;
        if (j < 0 || j >= b.length)
            continue;
        const time = b[j].time;
        c.markers.push(location === 'absolute' ? { time, ...template, price: v } : { time, ...template });
    }
}
const SHAPE_OPTION_KEYS = ['style', 'location', 'color', 'text', 'textcolor', 'size', 'offset', 'tooltip', 'force_overlay', 'editable'];
/**
 * Draws a shape (triangle, arrow, circle, label...) on each bar where the condition is true: buy and sell signals.
 * @param condition - Series that is true (non-zero) on the bars that get a shape. With `location.absolute`, its
 *   value is the price of the shape.
 * @param title - Name of the shapes in the settings and the alerts. Default: "Shapes".
 * @param options - Shape (`shape.*`), place (`location.*`), colour, text, size (`size.*`), offset... Default: `{}`
 *   (a cross above the bar).
 * @example
 * ```js
 * const up = ta.crossover(ta.ema(close, 9), ta.ema(close, 21));
 * plotshape(up, "Buy", { style: shape.triangleup, location: location.belowbar, color: color.green });
 * ```
 */
export function plotshape(condition, title, options = {}) {
    checkOptions('plotshape', options, SHAPE_OPTION_KEYS, ['color', 'textcolor']);
    emitMarkers('shape', condition, title, options);
}
/**
 * Draws a character (a letter, an emoji...) on each bar where the condition is true.
 * @param condition - Series that is true (non-zero) on the bars that get the character. With `location.absolute`,
 *   its value is the price of the character.
 * @param title - Name of the characters in the settings and the alerts. Default: "Chars".
 * @param options - Character (`char`), place (`location.*`), colour, text, size (`size.*`), offset... Default: `{}`
 *   (a star above the bar).
 * @example
 * ```js
 * const gapUp = open.gt(high.offset(1));
 * plotchar(gapUp, "Gap up", { char: "▲", location: location.abovebar, color: color.teal });
 * ```
 */
export function plotchar(condition, title, options = {}) {
    checkOptions('plotchar', options, [...SHAPE_OPTION_KEYS.filter((k) => k !== 'style'), 'char'], ['color', 'textcolor']);
    emitMarkers('char', condition, title, options);
}
/**
 * Draws an up arrow below the bar where the value is positive and a down arrow above it where it is negative;
 * nothing for 0 or na. The larger the value, the longer the arrow (between `minheight` and `maxheight`).
 * @param series - Series whose sign gives the arrow's direction and whose size gives its length.
 * @param title - Name of the arrows in the settings and the alerts. Default: "Arrows".
 * @param options - Colours, heights, offset, display. Default: `{}` (green up, red down).
 * @example
 * ```js
 * const change = close.sub(close.offset(1));
 * plotarrow(change, "Change", { colorup: color.teal, colordown: color.orange });
 * ```
 */
export function plotarrow(series, title, options = {}) {
    if (intrabarRun)
        return; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    const id = `arrow${c.arrowConfig.length}`;
    title ??= DEFAULT_OUTPUT_TITLES.arrow;
    const pick = (col, fallback, i) => col === undefined ? fallback : typeof col === 'string' ? col : col[i];
    const colorup = typeof options.colorup === 'string' ? options.colorup : '#00FF00';
    const colordown = typeof options.colordown === 'string' ? options.colordown : '#FF0000';
    c.arrowConfig.push({
        id,
        title,
        colorup,
        colordown,
        minheight: options.minheight ?? 5,
        maxheight: options.maxheight ?? 100,
        offset: options.offset,
        display: options.display,
        forceOverlay: options.force_overlay,
        ...(options.editable === false ? { editable: false } : {}),
    });
    c.outputs.push({ kind: 'arrow', id, title });
    const values = series.toArray();
    const b = bars();
    const off = options.offset ?? 0;
    c.outputValues[id] = outputSeries(values, b);
    for (let i = 0; i < b.length; i++) {
        const v = values[i];
        if (v === undefined || Number.isNaN(v) || v === 0)
            continue;
        const j = i + off;
        if (j < 0 || j >= b.length)
            continue;
        const color = v > 0 ? pick(options.colorup, '#00FF00', i) : pick(options.colordown, '#FF0000', i);
        if (color === undefined)
            continue; // na color: no arrow
        c.arrows.push({ time: b[j].time, id, value: v, color });
    }
}
/** Shared emitter for bgcolor()/barcolor(). A static color applies to every
 *  bar; a per-bar array (from color.when) skips undefined entries. The offset
 *  is baked in: the color computed at bar i lands on bar i + offset. */
function emitBarColors(kind, colors, options) {
    if (intrabarRun)
        return; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    const id = `${kind}${c.barColorConfig.filter((x) => x.kind === kind).length}`;
    c.barColorConfig.push({
        id,
        kind,
        title: options.title ?? DEFAULT_OUTPUT_TITLES[kind],
        offset: options.offset,
        forceOverlay: options.force_overlay,
        // a constant colour is a palette of one colour (PineScript); per-bar colours from constants keep theirs
        ...(typeof colors === 'string' ? { palette: [colors] } : paletteOfColors(colors) ? { palette: paletteOfColors(colors) } : {}),
        ...(options.editable === false ? { editable: false } : {}),
        outputIndex: c.outputs.length,
    });
    const b = bars();
    const off = options.offset ?? 0;
    const target = kind === 'bgcolor' ? c.bgColors : c.barColors;
    const forceOverlay = kind === 'bgcolor' && options.force_overlay === true;
    for (let i = 0; i < b.length; i++) {
        const col = typeof colors === 'string' ? colors : colors[i];
        if (!col)
            continue;
        const j = i + off;
        if (j < 0 || j >= b.length)
            continue;
        target.push(forceOverlay ? { time: b[j].time, color: col, id, forceOverlay } : { time: b[j].time, color: col, id });
    }
}
/**
 * Colours the background of the script's pane behind each bar.
 * @param colors - One colour for every bar, or one per bar from `color.when()` (no colour on an na entry).
 * @param options - `offset` (bars to move the colours by), `title` (default "Background Color"), `force_overlay`
 *   (true: colour the price chart's pane), `editable`. Default: `{}`.
 * @example
 * ```js
 * const rsi = ta.rsi(close, 14);
 * bgcolor(color.when(rsi.gt(70), color.new(color.red, 85)));
 * ```
 */
export function bgcolor(colors, options = {}) {
    if (ctx?.strict)
        checkColor('bgcolor(): the colour', colors);
    checkOptions('bgcolor', options, ['offset', 'title', 'force_overlay', 'editable']);
    emitBarColors('bgcolor', colors, options);
}
/**
 * Colours the chart's candles or bars, replacing their usual colours.
 * @param colors - One colour for every bar, or one per bar from `color.when()` (usual colour on an na entry).
 * @param options - `title` (default "Bar Color") and `editable`. Default: `{}`.
 * @example
 * ```js
 * const trendUp = close.gt(ta.sma(close, 50));
 * barcolor(color.when(trendUp, color.green, color.red));
 * ```
 */
export function barcolor(colors, options = {}) {
    if (ctx?.strict)
        checkColor('barcolor(): the colour', colors);
    checkOptions('barcolor', options, ['title', 'editable']);
    emitBarColors('barcolor', colors, options);
}
/** Colour of bar i: undefined when the argument is not given, 'transparent' for an na entry. */
function candleColor(col, i) {
    if (col === undefined)
        return undefined;
    if (typeof col === 'string')
        return col;
    return col[i] ?? 'transparent';
}
/** The bars where open, high, low and close are all not na (PineScript draws no candle / bar otherwise). */
function ohlcRows(o, h, l, cl) {
    const [ov, hv, lv, cv] = [o.toArray(), h.toArray(), l.toArray(), cl.toArray()];
    const rows = [];
    for (let i = 0; i < bars().length; i++) {
        const [open, high, low, close] = [ov[i], hv[i], lv[i], cv[i]];
        if (Number.isFinite(open) && Number.isFinite(high) && Number.isFinite(low) && Number.isFinite(close)) {
            rows.push({ i, open, high, low, close });
        }
    }
    return rows;
}
const staticColor = (col) => (typeof col === 'string' ? col : undefined);
/**
 * Colours of a plotcandle / plotbar argument left out, as scripts declare them and the chart draws
 * them (reference: body / bar #2962FF, wick #737375, border #000000; the wick and border do not follow the body).
 */
export const DEFAULT_CANDLE_COLORS = {
    /** Body colour (and the colour of `plotbar()` bars). */
    color: '#2962FF',
    /** Wick colour. */
    wickColor: '#737375',
    /** Border colour. */
    borderColor: '#000000',
};
/** The palettes of the per-bar colour arguments of a plotcandle / plotbar that have one. */
function candlePalettes(cols) {
    const palettes = {};
    for (const k of ['color', 'wickColor', 'borderColor']) {
        const pal = paletteOfColors(cols[k]);
        if (pal)
            palettes[k] = pal;
    }
    return Object.keys(palettes).length ? { palettes } : {};
}
/** A colour argument, or the default when it is left out. */
const orDefault = (col, fallback) => (col === undefined ? fallback : col);
/**
 * Draws candles from four Series (for example the candles of another symbol, or smoothed prices). A bar where one of
 * the four values is na has no candle.
 * @param open - Open of each candle.
 * @param high - High of each candle.
 * @param low - Low of each candle.
 * @param close - Close of each candle.
 * @param title - Name of the candles in the settings. Default: "PlotCandle".
 * @param options - Body, wick and border colours, display, force_overlay, editable. Default: `{}`.
 * @example
 * ```js
 * const o = ta.ema(open, 5), h = ta.ema(high, 5), l = ta.ema(low, 5), c = ta.ema(close, 5);
 * plotcandle(o, h, l, c, "Smoothed", { color: color.when(c.gt(o), color.teal, color.red) });
 * ```
 */
export function plotcandle(open, high, low, close, title, options = {}) {
    if (intrabarRun)
        return; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    const color = orDefault(options.color, DEFAULT_CANDLE_COLORS.color);
    const wickcolor = orDefault(options.wickcolor, DEFAULT_CANDLE_COLORS.wickColor);
    const bordercolor = orDefault(options.bordercolor, DEFAULT_CANDLE_COLORS.borderColor);
    const id = `plotcandle${c.candleConfig.filter((x) => x.kind === 'candle').length}`;
    title ??= DEFAULT_OUTPUT_TITLES.candle;
    c.candleConfig.push({
        id,
        kind: 'candle',
        title,
        color: staticColor(color),
        wickColor: staticColor(wickcolor),
        borderColor: staticColor(bordercolor),
        ...candlePalettes({ color, wickColor: wickcolor, borderColor: bordercolor }),
        display: options.display,
        forceOverlay: options.force_overlay,
        ...(options.editable === false ? { editable: false } : {}),
    });
    c.outputs.push({ kind: 'candle', id, title });
    const b = bars();
    c.plotCandles[id] = ohlcRows(open, high, low, close).map(({ i, ...ohlc }) => {
        const candle = { time: b[i].time, ...ohlc };
        const body = candleColor(color, i);
        const wickColor = candleColor(wickcolor, i);
        const borderColor = candleColor(bordercolor, i);
        if (body !== undefined)
            candle.color = body;
        if (wickColor !== undefined)
            candle.wickColor = wickColor;
        if (borderColor !== undefined)
            candle.borderColor = borderColor;
        if (options.force_overlay)
            candle.forceOverlay = true;
        return candle;
    });
}
/**
 * Draws open-high-low-close bars from four Series. A bar where one of the four values is na is not drawn.
 * @param open - Open of each bar.
 * @param high - High of each bar.
 * @param low - Low of each bar.
 * @param close - Close of each bar.
 * @param title - Name of the bars in the settings. Default: "PlotBar".
 * @param options - Colour, display, force_overlay, editable. Default: `{}`.
 * @example
 * ```js
 * plotbar(open, high, low, close, "Bars", { color: color.when(close.gt(open), color.green, color.red) });
 * ```
 */
export function plotbar(open, high, low, close, title, options = {}) {
    if (intrabarRun)
        return; // dropped: an intrabar run's outputs aren't read
    const c = collector();
    const barColor = orDefault(options.color, DEFAULT_CANDLE_COLORS.color);
    const id = `plotbar${c.candleConfig.filter((x) => x.kind === 'bar').length}`;
    title ??= DEFAULT_OUTPUT_TITLES.bar;
    c.candleConfig.push({
        id,
        kind: 'bar',
        title,
        color: staticColor(barColor),
        ...candlePalettes({ color: barColor }),
        display: options.display,
        forceOverlay: options.force_overlay,
        ...(options.editable === false ? { editable: false } : {}),
    });
    c.outputs.push({ kind: 'bar', id, title });
    const b = bars();
    c.plotBars[id] = ohlcRows(open, high, low, close).map(({ i, ...ohlc }) => {
        const bar = { time: b[i].time, ...ohlc };
        const color = candleColor(barColor, i);
        if (color !== undefined)
            bar.color = color;
        if (options.force_overlay)
            bar.forceOverlay = true;
        return bar;
    });
}
/**
 * Runs the callback once per bar, in order, and collects the returned values
 * into a Series. This is the escape hatch for PineScript logic the vectorized
 * model cannot express:
 *
 * - `var x = 0` / `x := ...` → a plain `let` variable captured by the closure
 * - per-bar `if` / `for` / `while` → native JS statements
 * - `src[k]` → `c.get(src, k)`; self-reference → `c.prev()`
 *
 * Returning a boolean collects 1/0; returning nothing collects na (NaN).
 *
 * ```typescript
 * let dir = 0;                          // var dir = 0
 * const trend = eachBar((c) => {
 *   if (c.close > c.get(close, 1)) dir = 1;   // dir := 1
 *   else if (c.close < c.get(close, 1)) dir = -1;
 *   return dir;
 * });
 * ```
 */
/** Initial history buffer of a script series and its growth factor (measured, issue #149). */
const HISTORY_START = 242;
const HISTORY_GROWTH = 1.618034;
/** The outer variables an eachBar() callback changes, by callback source (the same callback on every run). */
const outerWritesCache = new Map();
function outerWritesOf(fn) {
    const src = fn.toString();
    let found = outerWritesCache.get(src);
    if (!found) {
        found = outerWrites(src);
        if (outerWritesCache.size > 500)
            outerWritesCache.clear();
        outerWritesCache.set(src, found);
    }
    return found;
}
/**
 * Runs a function on every bar, oldest first, for logic that needs the bar's values one at a time (state, ifs,
 * loops). The function reads the bar through `c` (`c.close`, `c.get(series)`, `c.get(series, 1)` for one bar back)
 * and returns the bar's value of the Series that `eachBar` gives back (na when it returns nothing).
 * @param fn - Called once per bar with the bar's context; returns a number (or true / false) for that bar.
 * @returns Series of the values the function returned.
 * @example
 * ```js
 * const fast = ta.sma(close, 10);
 * let count = 0;
 * const streak = eachBar((c) => (count = c.get(close) > c.get(fast) ? count + 1 : 0));
 * plot(streak, "Bars above");
 * ```
 */
export function eachBar(fn) {
    return runBlock(fn);
}
function runBlock(fn, extra, 
/** The script's own callback, when fn wraps it (strategy.eachBar) */
own = fn) {
    collector(); // same lifecycle guard (and error message) as the declaration calls
    const b = bars();
    // An intrabar run ends on its bar: the chart's last bar stays the main run's.
    const lastIndex = intrabarRun ? intrabarRun.lastBarIndex : b.length - 1;
    let out = [];
    const cache = new Map();
    // history buffers by source: the slot of a Series made by the script (matched across incremental runs), or the Series
    const buffers = new Map();
    const bufferKey = (src) => incremental.slotOf(src) ?? src;
    let pendingError = null;
    let idx = 0;
    // An incremental run (#196): the block is matched by its order with the previous run; a resumed block starts on the
    // forming bar of the previous run, from its state at the end of the last confirmed bar.
    const run = incremental.active;
    const slot = run ? (run.block < 0 ? run.blockSlot++ : -1) : -1;
    if (run && slot < 0)
        incremental.nonIncremental('eachBar() inside eachBar()');
    if (run?.mode === 'record') {
        // a variable outside the callback that it changes is not put back by a resumed run: use persist()
        const written = outerWritesOf(own);
        if (written.length)
            incremental.nonIncremental(`eachBar() callback changes ${written.join(', ')} outside it (use persist())`);
    }
    let start = 0;
    let checkpoint = null;
    if (run?.mode !== 'resume')
        out = new Array(b.length).fill(NaN);
    else {
        const prev = run.prev?.blocks[slot];
        if (!prev)
            incremental.nonIncremental('a new eachBar() block');
        start = run.from;
        // the block's own array of the previous run: its first values are kept in place
        out = prev.out;
        out.length = b.length;
        for (let i = start; i < b.length; i++)
            out[i] = NaN;
        checkpoint = prev.checkpoint;
        // the block that draws puts the registry back to the last confirmed bar
        if (run.prev.drawingBlock === slot && checkpoint.drawings)
            restoreDrawingCheckpoint(checkpoint.drawings);
        if (extra)
            extra.restore(checkpoint.extra);
        for (const [key, state] of checkpoint.buffers)
            buffers.set(key, { ...state });
        pendingError = checkpoint.pendingError ? { ...checkpoint.pendingError } : null;
        for (const [box, value] of checkpoint.boxes) {
            const ref = run.boxes[box];
            if (!ref)
                incremental.nonIncremental('a persist() box of the previous run is missing');
            ref.set(incremental.copyValue(value));
        }
    }
    /** State at the end of the bar just run: the boxes this block owns, the history buffers */
    const takeCheckpoint = () => {
        const boxes = new Map();
        run.boxes.forEach((ref, box) => {
            if (run.next.boxOwner[box] === slot)
                boxes.set(box, incremental.copyValue(ref.get()));
        });
        const kept = new Map();
        for (const [key, state] of buffers)
            kept.set(key, { ...state });
        return {
            boxes,
            buffers: kept,
            pendingError: pendingError ? { ...pendingError } : null,
            drawings: saveDrawingCheckpoint(),
            extra: extra?.save(),
        };
    };
    // the last confirmed bar is before the first bar run (a new run of one bar): its state is the initial one
    if (run && b.length - 2 < start && !checkpoint)
        checkpoint = takeCheckpoint();
    const ctx = {
        get i() {
            return idx;
        },
        get n() {
            // the bar count changes with each new bar: a value read from it is not kept by an incremental run (the chart's
            // last bar of the intrabar runs of a backtest does not change)
            if (run && !intrabarRun)
                incremental.nonIncremental('BarContext.n');
            return lastIndex + 1;
        },
        get time() {
            return b[idx].time;
        },
        get open() {
            return b[idx].open;
        },
        get high() {
            return b[idx].high;
        },
        get low() {
            return b[idx].low;
        },
        get close() {
            return b[idx].close;
        },
        get volume() {
            return b[idx].volume ?? NaN;
        },
        get(src, offset = 0) {
            if (offset < 0)
                throw new RangeError(`c.get(): the offset cannot be negative (${offset} would read a future bar).`);
            if (!src.fullHistory && offset > 0) {
                const k = Math.floor(offset);
                if (k > MAX_BARS_BACK)
                    throw new Error(historyError(idx, k));
                let buffer = buffers.get(bufferKey(src));
                if (!buffer)
                    buffers.set(bufferKey(src), (buffer = { size: HISTORY_START, previous: 0, barMax: 0 }));
                if (k > buffer.barMax)
                    buffer.barMax = k;
            }
            let vals = cache.get(src);
            if (!vals) {
                vals = src.toArray();
                cache.set(src, vals);
            }
            const j = idx - offset;
            return j >= 0 && j < vals.length ? (vals[j] ?? NaN) : NaN;
        },
        prev(offset = 1) {
            const j = idx - Math.max(1, offset);
            return j >= 0 ? out[j] : NaN;
        },
    };
    const outerBlock = run ? run.block : -1;
    if (run)
        run.block = slot;
    try {
        for (idx = start; idx < b.length; idx++) {
            if (pendingError && pendingError.bar === idx)
                throw new Error(historyError(idx, pendingError.barsBack));
            currentBar = idx;
            setDrawingBar(idx, idx === lastIndex, lastIndex);
            const r = fn(ctx);
            out[idx] = typeof r === 'number' ? r : typeof r === 'boolean' ? (r ? 1 : 0) : NaN;
            // grow the history buffers from the largest reference of this bar
            for (const buffer of buffers.values()) {
                const k = buffer.barMax;
                if (k > buffer.size) {
                    const next = k - buffer.previous > 1 ? k : Math.round(buffer.size * HISTORY_GROWTH);
                    if (next > MAX_BARS_BACK && !pendingError)
                        pendingError = { bar: idx + 1, barsBack: next };
                    buffer.size = next;
                }
                buffer.previous = k;
                buffer.barMax = 0;
            }
            // the last confirmed bar (the forming bar is the last one): its state is where the next update starts
            if (run && idx === b.length - 2)
                checkpoint = takeCheckpoint();
        }
    }
    finally {
        currentBar = -1;
        setDrawingBar(null);
        if (run)
            run.block = outerBlock;
    }
    if (run)
        run.next.blocks[slot] = { out, checkpoint: checkpoint };
    return Series.fromArray(ctxBars, out);
}
/** Bar index of the running eachBar() callback, -1 outside eachBar(). */
let currentBar = -1;
// ── Strategy (declaration and strategy.* API; the host supplies the order engine) ──
/** The strategy of the current run; throws when the script did not declare strategy(). */
function strategyRun(caller) {
    const run = collector().strategy;
    if (!run)
        throw new Error(`${caller}: declare the script with strategy() first.`);
    return run;
}
function strategyEngine(caller) {
    const run = strategyRun(caller);
    if (!run.engine) {
        throw new Error(`${caller}: no strategy engine; pass it as executeScript(body, bars, inputs, chart, { strategyEngine }).`);
    }
    return run.engine;
}
/** The engine for an order call: order calls run inside strategy.eachBar(), at a bar close. */
function orderEngine(caller) {
    const engine = strategyEngine(caller);
    if (!strategyRun(caller).inLoop)
        throw new Error(`${caller} must be called inside strategy.eachBar().`);
    return engine;
}
/** Options without na (NaN) numbers and undefined values: in PineScript an na argument means "not given". */
function given(options) {
    const out = {};
    for (const [key, value] of Object.entries(options)) {
        if (value === undefined || (typeof value === 'number' && Number.isNaN(value)))
            continue;
        out[key] = value;
    }
    return out;
}
/** The engine for a `strategy.*` read: the values are per bar, so they are read inside strategy.eachBar(). */
function readEngine(caller) {
    const engine = strategyEngine(caller);
    if (!strategyRun(caller).inLoop)
        throw new Error(`${caller} must be read inside strategy.eachBar().`);
    return engine;
}
/** `strategy.*` variables that do not change from bar to bar, readable anywhere in the script. */
const STRATEGY_CONSTANT_VARIABLES = new Set(['initial_capital', 'account_currency']);
function strategyVariable(name) {
    const caller = `strategy.${name}`;
    const engine = STRATEGY_CONSTANT_VARIABLES.has(name) ? strategyEngine(caller) : readEngine(caller);
    const value = engine.get(name);
    if (value === undefined)
        throw new Error(`strategy.${name} is not provided by the strategy engine.`);
    return value;
}
function riskRule(rule) {
    if (intrabarRun)
        return; // declared by the main run
    const engine = strategyEngine(`strategy.risk.${rule.rule}()`);
    if (!engine.risk)
        throw new Error(`strategy.risk.${rule.rule}() is not provided by the strategy engine.`);
    engine.risk(rule);
}
/** PineScript `strategy()` declaration: script metadata and strategy properties. */
function declareStrategy(title, options = {}) {
    const c = collector();
    declare(c, 'strategy');
    c.title = title;
    c.shortTitle = options.shorttitle;
    c.overlay = options.overlay ?? false;
    c.precision = options.precision;
    c.format = options.format;
    c.scale = options.scale === 'right' || options.scale === 'left' || options.scale === 'none' ? options.scale : undefined;
    c.scaleMargins = declaredMargins('strategy()', options.scale_margins);
    setDrawingLimits({
        line: options.max_lines_count,
        label: options.max_labels_count,
        box: options.max_boxes_count,
        polyline: options.max_polylines_count,
    });
    const properties = { ...STRATEGY_DEFAULTS };
    const target = properties;
    for (const key of [...Object.keys(STRATEGY_DEFAULTS), 'currency']) {
        const value = options[key];
        if (value !== undefined)
            target[key] = value;
    }
    const factory = scriptOptions.strategyEngine;
    c.strategy = {
        properties,
        engine: factory?.({ properties, bars: ctxBars.bars, chart: chartCtx }),
        looped: false,
        inLoop: false,
    };
}
/**
 * Runs the strategy logic once per bar, in order, like {@link eachBar}. On each bar the engine first
 * fills the pending orders (`processBar`), then the callback runs at the bar close (order calls,
 * `strategy.*` variables), then `processClose` runs. A script has one strategy.eachBar() per run.
 * The callback's return values are collected into a Series, as with eachBar().
 */
function strategyEachBar(fn) {
    const run = strategyRun('strategy.eachBar()');
    const engine = strategyEngine('strategy.eachBar()');
    if (run.looped)
        throw new Error('strategy.eachBar() runs once per script run.');
    run.looped = true;
    const intrabar = intrabarRun;
    if (intrabar) {
        // Intrabar run: the bars before replay the main run's answers, the bar itself calls the engine (whose
        // orders the host is filling: no processBar / processClose).
        const varipState = varipRun;
        const replayLog = { answers: [], next: 0 };
        const replayed = replayEngine(replayLog);
        return runBlock((c) => {
            const replay = c.i < intrabar.bar;
            if (replay) {
                replayLog.answers = intrabar.recorder.answers[c.i] ?? [];
                replayLog.next = 0;
            }
            run.engine = replay ? replayed : intrabar.engine;
            varipState.mode = replay ? 'replay' : 'live';
            const starts = replay ? intrabar.recorder.varipStarts[c.i] ?? intrabar.recorder.varip : null;
            varipState.scratch = starts ? (starts.length ? [...starts] : NO_VARIP) : null;
            run.inLoop = true;
            try {
                return fn(c);
            }
            finally {
                run.inLoop = false;
                run.engine = intrabar.engine;
                varipState.mode = 'live';
                varipState.scratch = null;
            }
        }, undefined, fn);
    }
    const recorder = scriptOptions.recorder;
    // an incremental run keeps the engine state at the last confirmed bar: the engine has to save and restore it
    if (incremental.active) {
        if (recorder)
            incremental.nonIncremental('a strategy with intrabar runs (recorder)');
        if (!engine.save || !engine.restore)
            incremental.nonIncremental('a strategy engine without save() / restore()');
    }
    const extra = engine.save && engine.restore ? { save: () => engine.save(), restore: (s) => engine.restore(s) } : undefined;
    return runBlock((c) => {
        engine.processBar(c.i);
        if (recorder) {
            recorder.varipStarts[c.i] = [...recorder.varip];
            run.engine = recordingEngine(engine, (recorder.answers[c.i] = []));
        }
        run.inLoop = true;
        try {
            return fn(c);
        }
        finally {
            run.inLoop = false;
            run.engine = engine;
            engine.processClose(c.i);
        }
    }, extra, fn);
}
/** The engine of a main run that records its answers (see {@link StrategyRecorder}). */
function recordingEngine(engine, log) {
    const keep = (v) => {
        log.push(v);
        return v;
    };
    return {
        ...forward(engine),
        get: (name) => keep(engine.get(name)),
        openTrade: (index) => keep(engine.openTrade(index)),
        closedTrade: (index) => keep(engine.closedTrade(index)),
        defaultEntryQty: engine.defaultEntryQty ? (price) => keep(engine.defaultEntryQty(price)) : undefined,
    };
}
/** An engine that gives back recorded answers in order and drops the order calls (a replayed bar). */
function replayEngine(log) {
    const next = () => log.answers[log.next++];
    const none = () => { };
    return {
        processBar: none,
        processClose: none,
        entry: none,
        order: none,
        exit: none,
        close: none,
        close_all: none,
        cancel: none,
        cancel_all: none,
        risk: none,
        get: () => next(),
        openTrade: () => next(),
        closedTrade: () => next(),
        defaultEntryQty: () => next(),
    };
}
/** The calls of `engine`, bound to it. */
function forward(engine) {
    return {
        processBar: (bar) => engine.processBar(bar),
        processClose: (bar) => engine.processClose(bar),
        entry: (id, direction, options) => engine.entry(id, direction, options),
        order: (id, direction, options) => engine.order(id, direction, options),
        exit: (id, options) => engine.exit(id, options),
        close: (id, options) => engine.close(id, options),
        close_all: (options) => engine.close_all(options),
        cancel: (id) => engine.cancel(id),
        cancel_all: () => engine.cancel_all(),
        risk: engine.risk ? (rule) => engine.risk(rule) : undefined,
        get: (name) => engine.get(name),
        openTrade: (index) => engine.openTrade(index),
        closedTrade: (index) => engine.closedTrade(index),
        defaultEntryQty: engine.defaultEntryQty ? (price) => engine.defaultEntryQty(price) : undefined,
    };
}
const strategyMembers = {
    ...STRATEGY_CONSTANTS,
    eachBar: strategyEachBar,
    entry(id, direction, options = {}) {
        orderEngine('strategy.entry()').entry(id, direction, given(options));
    },
    order(id, direction, options = {}) {
        orderEngine('strategy.order()').order(id, direction, given(options));
    },
    exit(id, options = {}) {
        orderEngine('strategy.exit()').exit(id, given(options));
    },
    close(id, options = {}) {
        orderEngine('strategy.close()').close(id, given(options));
    },
    close_all(options = {}) {
        orderEngine('strategy.close_all()').close_all(given(options));
    },
    cancel(id) {
        orderEngine('strategy.cancel()').cancel(id);
    },
    cancel_all() {
        orderEngine('strategy.cancel_all()').cancel_all();
    },
    opentrade(index) {
        return readEngine('strategy.opentrade()').openTrade(index);
    },
    closedtrade(index) {
        return readEngine('strategy.closedtrade()').closedTrade(index);
    },
    default_entry_qty(fill_price) {
        const engine = readEngine('strategy.default_entry_qty()');
        if (!engine.defaultEntryQty)
            throw new Error('strategy.default_entry_qty() is not provided by the strategy engine.');
        return engine.defaultEntryQty(fill_price);
    },
    risk: {
        allow_entry_in: (direction) => riskRule({ rule: 'allow_entry_in', direction }),
        max_cons_loss_days: (count, alert_message) => riskRule(given({ rule: 'max_cons_loss_days', count, alert_message })),
        max_drawdown: (value, type, alert_message) => riskRule(given({ rule: 'max_drawdown', value, type, alert_message })),
        max_intraday_filled_orders: (count, alert_message) => riskRule(given({ rule: 'max_intraday_filled_orders', count, alert_message })),
        max_intraday_loss: (value, type, alert_message) => riskRule(given({ rule: 'max_intraday_loss', value, type, alert_message })),
        max_position_size: (contracts) => riskRule({ rule: 'max_position_size', contracts }),
    },
};
const variableGetters = {};
for (const name of [...STRATEGY_NUMBER_VARIABLES, ...STRATEGY_TEXT_VARIABLES]) {
    variableGetters[name] = { get: () => strategyVariable(name), enumerable: true };
}
/**
 * PineScript `strategy`: call it to declare a strategy, and use its members as the `strategy.*` namespace.
 * OakScriptJS does not fill orders: the host passes an engine in `executeScript(..., { strategyEngine })`,
 * and the order calls and `strategy.*` variables are forwarded to it.
 *
 * ```typescript
 * strategy('MA Cross', { initial_capital: 10000, default_qty_type: strategy.percent_of_equity, default_qty_value: 100 });
 * const up = ta.crossover(ta.sma(close, 9), ta.sma(close, 21));
 * strategy.eachBar((c) => {
 *   if (c.get(up) && strategy.position_size === 0) {
 *     strategy.entry('L', strategy.long);
 *     strategy.exit('X', { from_entry: 'L', stop: c.close * 0.95, limit: c.close * 1.15 });
 *   }
 * });
 * ```
 */
export const strategy = Object.defineProperties(Object.assign((title, options) => declareStrategy(title, options), strategyMembers), variableGetters);
sameKeys(true);
sameKeys(true);
/** The symbol fields a {@link SymbolInfo} gives to `syminfo.*` inside `request.security`. */
const SYMBOL_INFO_KEYS = [
    'timezone', 'session', 'regularSession', 'mintick', 'minmove', 'pricescale', 'pointvalue', 'mincontract', 'symbolType',
    'currency', 'basecurrency', 'root', 'description', 'prefix', 'ticker', 'country', 'currentContract', 'expirationDate',
    'sector', 'industry', 'isin', 'volumetype', 'employees', 'shareholders', 'sharesOutstandingTotal',
    'sharesOutstandingFloat', 'recommendations', 'targetPrice',
];
/**
 * Thrown by `executeScript` when `request.security` asked for bars of another symbol that `ChartContext.bars` did not
 * give (#179). `requests` lists them all, once each: load them, then run the script again.
 */
export class MissingSymbolDataError extends Error {
    requests;
    constructor(requests) {
        const bars = requests.filter((r) => !r.events);
        const events = requests.filter((r) => r.events);
        super([
            bars.length ? `request.security needs the bars of ${bars.map((r) => `${r.symbol} (${r.timeframe})`).join(', ')}: pass them with ChartContext.bars.` : '',
            events.length ? `The script needs the events of ${events.map((r) => r.symbol).join(', ')}: pass them with ChartContext.events.` : '',
        ].filter(Boolean).join(' '));
        this.requests = requests;
        this.name = 'MissingSymbolDataError';
    }
}
/** Requests of other symbols without bars in the current run. */
let missingSymbols = [];
let chartCtx = {};
function chartTimeframe() {
    collector();
    if (!chartCtx.timeframe) {
        throw new Error('The chart timeframe is not known: pass it as executeScript(body, bars, inputs, { timeframe }).');
    }
    return timeframeCore.info(chartCtx.timeframe);
}
function exchangeTimezone() {
    collector();
    if (!chartCtx.timezone) {
        throw new Error('The exchange time zone is not known: pass it as executeScript(body, bars, inputs, { timezone }).');
    }
    return chartCtx.timezone;
}
/**
 * The chart timeframe: its period and kind (`timeframe.period`, `timeframe.isintraday`...), from the chart context,
 * and `in_seconds(timeframe?)`, `from_seconds(seconds)`, `info(timeframe)` to work with timeframe strings.
 */
export const timeframe = {
    ...timeframeCore,
    get period() {
        return chartTimeframe().period;
    },
    get main_period() {
        const main = chartCtx.mainTimeframe;
        return main ? timeframeCore.info(main).period : chartTimeframe().period;
    },
    get multiplier() {
        return chartTimeframe().multiplier;
    },
    get isintraday() {
        return chartTimeframe().isintraday;
    },
    get isdaily() {
        return chartTimeframe().isdaily;
    },
    get isweekly() {
        return chartTimeframe().isweekly;
    },
    get ismonthly() {
        return chartTimeframe().ismonthly;
    },
    get isminutes() {
        return chartTimeframe().isminutes;
    },
    get isseconds() {
        return chartTimeframe().isseconds;
    },
    get isticks() {
        return chartTimeframe().isticks;
    },
    get isdwm() {
        return chartTimeframe().isdwm;
    },
    /** PineScript `timeframe.change(tf)`: 1 on bars that open a new `tf` period (0 on the first bar). */
    change(tf) {
        return changeOf(tf || chartTimeframe().period);
    },
    /** Seconds in `timeframe`; without it (or with "") the chart timeframe, as in PineScript. */
    in_seconds(tf) {
        return timeframeCore.in_seconds(tf === undefined || tf === '' ? chartTimeframe().period : tf);
    },
};
/** A symbol property that the host passes in the chart context. */
function symbolProperty(key) {
    collector();
    const value = chartCtx[key];
    if (value === undefined) {
        if (key === 'mintick' && chartCtx.minmove !== undefined && chartCtx.pricescale !== undefined) {
            return chartCtx.minmove / chartCtx.pricescale;
        }
        throw new Error(`syminfo.${key} is not known: pass it as executeScript(body, bars, inputs, { ${key} }).`);
    }
    return value;
}
/** A text value of the chart or the symbol that the host passes in the chart context; null (none) is "". */
function chartText(key, name) {
    collector();
    const value = chartCtx[key];
    if (value === undefined) {
        throw new Error(`${name} is not known: pass it as executeScript(body, bars, inputs, { ${key} }).`);
    }
    // PineScript's na text is "" (`na("")` is true)
    return value ?? '';
}
/** A number of the symbol that the host passes in the chart context; null (none) is na. */
function symbolNumber(key, name) {
    collector();
    const value = chartCtx[key];
    if (value === undefined) {
        throw new Error(`${name} is not known: pass it as executeScript(body, bars, inputs, { ${key} }).`);
    }
    return value ?? NaN;
}
/** A value of the analysts' figures of the symbol (`recommendations`, `targetPrice`); null (none) is na. */
function analystNumber(key, field, name) {
    collector();
    const group = chartCtx[key];
    if (group === undefined) {
        throw new Error(`${name} is not known: pass it as executeScript(body, bars, inputs, { ${key} }).`);
    }
    return group === null ? NaN : (group[field] ?? NaN);
}
/** The ticker id of the chart (or of the symbol of `request.security`); throws when not known. */
function chartTickerid() {
    collector();
    if (!chartCtx.tickerid) {
        throw new Error('The chart symbol is not known: pass it as executeScript(body, bars, inputs, { tickerid }).');
    }
    return chartCtx.tickerid;
}
/** A ticker id cut at its prefix: ["NASDAQ", "AAPL"], ["", "AAPL"] without one. */
function splitTickerid(tickerid) {
    const at = tickerid.indexOf(':');
    return at < 0 ? ['', tickerid] : [tickerid.slice(0, at), tickerid.slice(at + 1)];
}
/** Month codes of futures contracts (F = January ... Z = December). */
const CONTRACT_SUFFIX = /^(.+?)[FGHJKMNQUVXZ](\d{4}|\d{2})$/;
/** Root of a ticker: without the "1!" of a continuous future, or the month code and year of a future's contract. */
function tickerRoot(ticker, symbolType) {
    const continuous = /^(.+?)\d+!$/.exec(ticker);
    if (continuous)
        return continuous[1];
    const contract = symbolType === 'futures' ? CONTRACT_SUFFIX.exec(ticker) : null;
    return contract ? contract[1] : ticker;
}
/** A visible range value: the chart context's, else the time of bar `index` (NaN without bars). */
function visibleBarTime(value, index) {
    collector().usesVisibleRange = true;
    if (value !== undefined)
        return value;
    const bar = ctxBars.bars[index];
    return bar ? barTime(bar) : NaN;
}
function chartTypeIs(type) {
    collector();
    return (chartCtx.chartType ?? 'standard') === type;
}
/** `[minmove, pricescale]` of the chart symbol: from the chart context, else from its mintick. */
function symbolScale() {
    collector();
    const { minmove, pricescale } = chartCtx;
    if (minmove !== undefined && pricescale !== undefined)
        return [minmove, pricescale];
    const [move, scale] = tickScale(symbolProperty('mintick'), pricescale);
    return [minmove ?? move, scale];
}
/**
 * The chart symbol: ticker, exchange, currency, tick size, session, fundamentals..., from the chart context (inside
 * `request.security`, the requested symbol's). A field the
 * symbol has none of is na ("" for a text); a field the host did not give throws.
 */
export const syminfo = {
    get mintick() {
        return symbolProperty('mintick');
    },
    get minmove() {
        return symbolScale()[0];
    },
    get pricescale() {
        return symbolScale()[1];
    },
    get pointvalue() {
        return symbolProperty('pointvalue');
    },
    get mincontract() {
        return symbolProperty('mincontract');
    },
    get timezone() {
        return exchangeTimezone();
    },
    get tickerid() {
        return chartTickerid();
    },
    get main_tickerid() {
        const id = chartTickerid();
        return chartCtx.mainTickerid ?? id;
    },
    get ticker() {
        const id = chartTickerid();
        return chartCtx.ticker ?? splitTickerid(id)[1];
    },
    get prefix() {
        const id = chartTickerid();
        return chartCtx.prefix === undefined ? splitTickerid(id)[0] : (chartCtx.prefix ?? '');
    },
    get session() {
        collector();
        return chartCtx.sessionType ?? 'regular';
    },
    get type() {
        return chartText('symbolType', 'syminfo.type');
    },
    get currency() {
        return chartText('currency', 'syminfo.currency');
    },
    get basecurrency() {
        return chartText('basecurrency', 'syminfo.basecurrency');
    },
    get root() {
        if (chartCtx.root !== undefined)
            return chartText('root', 'syminfo.root');
        return tickerRoot(syminfo.ticker, chartCtx.symbolType);
    },
    get description() {
        return chartText('description', 'syminfo.description');
    },
    get country() {
        return chartText('country', 'syminfo.country');
    },
    get current_contract() {
        return chartText('currentContract', 'syminfo.current_contract');
    },
    get expiration_date() {
        return symbolNumber('expirationDate', 'syminfo.expiration_date');
    },
    get sector() {
        return chartText('sector', 'syminfo.sector');
    },
    get industry() {
        return chartText('industry', 'syminfo.industry');
    },
    get isin() {
        return chartText('isin', 'syminfo.isin');
    },
    get volumetype() {
        return chartText('volumetype', 'syminfo.volumetype');
    },
    get employees() {
        return symbolNumber('employees', 'syminfo.employees');
    },
    get shareholders() {
        return symbolNumber('shareholders', 'syminfo.shareholders');
    },
    get shares_outstanding_total() {
        return symbolNumber('sharesOutstandingTotal', 'syminfo.shares_outstanding_total');
    },
    get shares_outstanding_float() {
        return symbolNumber('sharesOutstandingFloat', 'syminfo.shares_outstanding_float');
    },
    get recommendations_buy() {
        return analystNumber('recommendations', 'buy', 'syminfo.recommendations_buy');
    },
    get recommendations_buy_strong() {
        return analystNumber('recommendations', 'buy_strong', 'syminfo.recommendations_buy_strong');
    },
    get recommendations_hold() {
        return analystNumber('recommendations', 'hold', 'syminfo.recommendations_hold');
    },
    get recommendations_sell() {
        return analystNumber('recommendations', 'sell', 'syminfo.recommendations_sell');
    },
    get recommendations_sell_strong() {
        return analystNumber('recommendations', 'sell_strong', 'syminfo.recommendations_sell_strong');
    },
    get recommendations_total() {
        return analystNumber('recommendations', 'total', 'syminfo.recommendations_total');
    },
    get recommendations_date() {
        return analystNumber('recommendations', 'date', 'syminfo.recommendations_date');
    },
    get target_price_average() {
        return analystNumber('targetPrice', 'average', 'syminfo.target_price_average');
    },
    get target_price_high() {
        return analystNumber('targetPrice', 'high', 'syminfo.target_price_high');
    },
    get target_price_low() {
        return analystNumber('targetPrice', 'low', 'syminfo.target_price_low');
    },
    get target_price_median() {
        return analystNumber('targetPrice', 'median', 'syminfo.target_price_median');
    },
    get target_price_estimates() {
        return analystNumber('targetPrice', 'estimates', 'syminfo.target_price_estimates');
    },
    get target_price_date() {
        return analystNumber('targetPrice', 'date', 'syminfo.target_price_date');
    },
};
function calendar(fn) {
    return ((time, timezone) => {
        const tz = timezone ?? exchangeTimezone();
        return time instanceof Series ? Series.fromArray(ctxBars, time.toArray().map((t) => fn(t, tz))) : fn(time, tz);
    });
}
/**
 * The year of a time (2025...). Works on one time or on a Series of times (`year(time)` gives the value of each bar).
 * @example
 * ```js
 * const newYear = year(time).neq(year(time).offset(1));
 * bgcolor(color.when(newYear, color.new(color.blue, 80)));
 * ```
 */
export const year = calendar(timeCore.year);
/**
 * The month of a time, 1 (January) to 12. Works on one time or on a Series of times (`month(time)` gives the value of each bar).
 * @example
 * ```js
 * const january = month(time).eq(1);
 * bgcolor(color.when(january, color.new(color.teal, 85)));
 * ```
 */
export const month = calendar(timeCore.month);
/**
 * The week of the year of a time, 1 to 53. Works on one time or on a Series of times (`weekofyear(time)` gives the value of each bar).
 * @example
 * ```js
 * plot(weekofyear(time), "Week");
 * ```
 */
export const weekofyear = calendar(timeCore.weekofyear);
/**
 * The day of the month of a time, 1 to 31. Works on one time or on a Series of times (`dayofmonth(time)` gives the value of each bar).
 * @example
 * ```js
 * plot(dayofmonth(time, "UTC"), "Day of month");
 * ```
 */
export const dayofmonth = calendar(timeCore.dayofmonth);
/**
 * The day of the week of a time, 1 (Sunday) to 7 (Saturday), on one time or a Series of times; compare it with the
 * `dayofweek.monday`... constants.
 * @example
 * ```js
 * const monday = dayofweek(time).eq(dayofweek.monday);
 * bgcolor(color.when(monday, color.new(color.gray, 90)));
 * ```
 */
export const dayofweek = Object.assign(calendar(timeCore.dayofweek), scriptConstants.daysOfWeek);
/**
 * The hour of a time, 0 to 23. Works on one time or on a Series of times (`hour(time)` gives the value of each bar).
 * @example
 * ```js
 * const morning = hour(time).lt(12);
 * bgcolor(color.when(morning, color.new(color.orange, 90)));
 * ```
 */
export const hour = calendar(timeCore.hour);
/**
 * The minute of a time, 0 to 59. Works on one time or on a Series of times (`minute(time)` gives the value of each bar).
 * @example
 * ```js
 * plot(minute(time), "Minute");
 * ```
 */
export const minute = calendar(timeCore.minute);
/**
 * The second of a time, 0 to 59. Works on one time or on a Series of times (`second(time)` gives the value of each bar).
 * @example
 * ```js
 * plot(second(time), "Second");
 * ```
 */
export const second = calendar(timeCore.second);
export function timestamp(first, ...rest) {
    if (typeof first === 'number') {
        const [m, d, h, mi, s] = rest;
        return timeCore.timestamp(exchangeTimezone(), first, m, d, h, mi, s);
    }
    if (rest.length === 0)
        return timeCore.timestamp(first);
    const [y, m, d, h, mi, s] = rest;
    return timeCore.timestamp(first, y, m, d, h, mi, s);
}
/**
 * Whether a time is inside a session (trading hours).
 * @param time - A time in UNIX milliseconds, e.g. `c.get(time)` in `eachBar()` (`c.time` is in the unit of the bars).
 * @param session - Session hours and days: "0930-1600", "0930-1600:23456" (Monday to Friday), "1800-0500" (overnight).
 * @param timezone - Time zone of the session hours. Default: the exchange's.
 * @returns true when the time is in the session.
 * @example
 * ```js
 * const regular = eachBar((c) => inSession(c.get(time), "0930-1600"));
 * bgcolor(color.when(regular, color.new(color.blue, 92)));
 * ```
 */
export function inSession(time, session, timezone) {
    return timeCore.inSession(time, session, timezone ?? exchangeTimezone());
}
/**
 * Text functions: `str.tostring` (a number as text), `str.format` (a pattern with values), `str.format_time` (a date),
 * search, replace, split, case... `str.format_time` and the dates of `str.format` use the exchange's time zone by
 * default.
 * @example
 * ```js
 * eachBar((c) => {
 *   if (c.get(barstate.islast) === 1) log.info(str.format("Close {0} at {1}", c.get(close), str.format_time(c.get(time), "HH:mm")));
 * });
 * ```
 */
export const str = strictNamespace('str', {
    ...strCore,
    // format.mintick uses the chart symbol's tick and price scale (syminfo.mintick, syminfo.pricescale)
    tostring: ((value, format, mintick, pricescale) => format === 'mintick' && mintick === undefined
        ? strCore.tostring(value, format, syminfo.mintick, pricescale ?? syminfo.pricescale)
        : strCore.tostring(value, format, mintick, pricescale)),
    // the exchange time zone by default; the documentation is the library function's
    format_time: ((time, format = "yyyy-MM-dd'T'HH:mm:ssZ", timezone) => strCore.format_time(time, format, timezone ?? exchangeTimezone())),
    format: ((pattern, ...args) => formatMessage(pattern, args, exchangeTimezone)),
});
// ── Session values (issue #100) ──────────────────────────────────────────────
/** Bar time in ms (PineScript `time`). */
function barTime(bar) {
    return bar.time * (chartCtx.timeUnit === 'ms' ? 1 : 1000);
}
const toSpec = (s) => (typeof s === 'string' ? { session: s } : s);
let sessionCache = null;
/** Session calendars of the run (loaded bars and regular hours), built from the chart context. */
function sessionBars() {
    const tz = exchangeTimezone();
    const tf = chartTimeframe().period;
    if (!chartCtx.session) {
        throw new Error('The session is not known: pass it as executeScript(body, bars, inputs, { session }).');
    }
    if (sessionCache?.ctx !== chartCtx) {
        const loaded = toSpec(chartCtx.session);
        const regular = chartCtx.regularSession ? toSpec(chartCtx.regularSession) : loaded;
        sessionCache = {
            ctx: chartCtx,
            bars: new SessionBars(new TradingCalendar(tz, loaded), tf),
            regular: new SessionBars(new TradingCalendar(tz, { holidays: loaded.holidays, ...regular }), tf),
        };
    }
    return sessionCache;
}
function perBar(fn) {
    const times = ctxBars.bars.map(barTime);
    return Series.fromArray(ctxBars, times.map((t, i) => fn(t, i, times)));
}
/** A Series that can also be called, like PineScript's `time` (variable) and `time(...)` (function). */
function callableSeries(series, fn) {
    Object.setPrototypeOf(fn, Series.prototype);
    Object.assign(fn, series);
    return fn;
}
/** `time(tf, session, timezone)` / `time_close(...)` periods of the run's chart (see session/context `sessionPeriods`). */
function chartSessionPeriods(timeframeString, session, timezone) {
    const { bars } = sessionBars();
    return sessionPeriods(bars, { ...chartCtx, timezone: exchangeTimezone() }, timeframeString, session, timezone);
}
/**
 * The open time of the period of `tf` that holds each bar, in UNIX milliseconds; na on bars outside `session`.
 * @param tf - Timeframe of the periods: "D", "W", "60"... Default: the chart's.
 * @param session - Session hours, e.g. "0930-1600"; bars outside it give na. Default: the symbol's.
 * @param timezone - Time zone of the session hours. Default: the exchange's.
 * @returns Series of period open times.
 */
function timeFunction(tf, session, timezone) {
    collector();
    const { open } = chartSessionPeriods(tf || chartTimeframe().period, session, timezone);
    return perBar((t) => open(t));
}
/**
 * The close time of the period of `tf` that holds each bar, in UNIX milliseconds; na on bars outside `session`.
 * @param tf - Timeframe of the periods: "D", "W", "60"... Default: the chart's.
 * @param session - Session hours, e.g. "0930-1600"; bars outside it give na. Default: the symbol's.
 * @param timezone - Time zone of the session hours. Default: the exchange's.
 * @returns Series of period close times.
 */
function timeCloseFunction(tf, session, timezone) {
    collector();
    const { close } = chartSessionPeriods(tf || chartTimeframe().period, session, timezone);
    return perBar((t) => close(t));
}
/** Current time of the run in ms, see `ChartContext.now`. */
let runNow = NaN;
/** The current time in ms, the same on every bar of a run (`ChartContext.now`). */
export const timenow = new Series(ctxBars, () => {
    incremental.nonIncremental('timenow');
    return runNow;
});
/**
 * The open time of each bar, in UNIX milliseconds (a Series). Called as `time(tf?, session?, timezone?)`: the open
 * time of the `tf` period that holds the bar, na outside `session`.
 * @example
 * ```js
 * const newDay = time("D").neq(time("D").offset(1));
 * bgcolor(color.when(newDay, color.new(color.gray, 85)));
 * ```
 */
export const time = callableSeries(new Series(ctxBars, (b) => barTime(b)), timeFunction);
/**
 * The close time of each bar, in UNIX milliseconds (a Series). Called as `time_close(tf?, session?, timezone?)`: the
 * close time of the `tf` period that holds the bar, na outside `session`.
 * @example
 * ```js
 * plot(time_close.sub(time).div(60000), "Bar minutes");
 * ```
 */
export const time_close = callableSeries(new Series(ctxBars, (_b, i) => sessionBars().bars.closeOf(barTime(ctxBars.bars[i]), chartTimeframe().period)), timeCloseFunction);
/** 00:00 UTC of the trading day of each bar, in ms. */
export const time_tradingday = new Series(ctxBars, (b) => sessionBars().bars.tradingDayTime(barTime(b)));
function changeOf(tf, firstBar = false) {
    const { bars } = sessionBars();
    // a bar without a period (after an early close) is no change, and neither is the bar after it
    const changed = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a !== b;
    return perBar((t, i, times) => ((i > 0 ? changed(bars.timeOf(t, tf), bars.timeOf(times[i - 1], tf)) : firstBar) ? 1 : 0));
}
/**
 * Default anchor of `ta.vwap` (#173, #178): the first bar and each bar whose trading day differs from the last bar
 * that has one. Bars after an early close have no day: the first of them continues the day before it, each further
 * one starts a new sum, and the next day starts on its first bar (where `timeframe.change("D")` is false). On
 * D / W / M charts every bar.
 */
function vwapAnchor() {
    if (chartTimeframe().isdwm)
        return barFlag(() => true);
    const { bars } = sessionBars();
    let last = NaN;
    let previous = NaN;
    return perBar((t, i) => {
        const day = bars.timeOf(t, '1D');
        const isNew = i === 0 || (Number.isNaN(day) ? Number.isNaN(previous) : day !== last);
        if (!Number.isNaN(day))
            last = day;
        previous = day;
        return isNew ? 1 : 0;
    });
}
function flag(key) {
    return keptFlag(`session.${key}`, () => {
        const { bars, regular } = sessionBars();
        const values = sessionFlags(ctxBars.bars.map(barTime), bars, regular)[key];
        return Series.fromArray(ctxBars, values.map((v) => (v ? 1 : 0)));
    });
}
/**
 * The flag series made on the bars of the run, by name: a script reads `barstate.islast` or `session.ismarket` on
 * every bar of its loop (`c.get(barstate.islast)`), and making the series again on each read made the run's time grow
 * with the square of its bars (a year of 1-minute bars did not finish). A series is made again when the bars or what
 * the flags read from the chart change.
 */
const keptFlags = new Map();
function keptFlag(name, make) {
    const stamp = [
        ctxBars.version,
        ctxBars.bars.length,
        chartCtx.realtime,
        chartCtx.lastBarConfirmed,
        chartCtx.lastBarNew,
        intrabarRun ? intrabarRun.lastBarIndex : '',
    ].join('|');
    const kept = keptFlags.get(name);
    if (kept && kept.stamp === stamp)
        return kept.series;
    const series = make();
    keptFlags.set(name, { stamp, series });
    return series;
}
/** A 1 / 0 Series from a per-bar test on the bar index and the number of bars. */
function barFlag(test) {
    const n = ctxBars.bars.length;
    return Series.fromArray(ctxBars, Array.from({ length: n }, (_, i) => (test(i, n) ? 1 : 0)));
}
/**
 * An intrabar run reads the flag on the same bars as the run before, with at most one bar more, and the flags only
 * differ on their last bars: the values are kept between runs (the series only reads them).
 */
const FLAG_TAIL = 3;
const flagValues = new Map();
function namedFlag(name, test) {
    return keptFlag(`barstate.${name}`, () => flagSeries(name, test));
}
function flagSeries(name, test) {
    if (!intrabarRun)
        return barFlag(test);
    const n = ctxBars.bars.length;
    let values = flagValues.get(name);
    if (!values || values.length > n) {
        values = Array.from({ length: n }, (_, i) => (test(i, n) ? 1 : 0));
        flagValues.set(name, values);
    }
    else {
        const from = Math.max(0, Math.min(values.length, n) - FLAG_TAIL);
        values.length = n;
        for (let i = from; i < n; i++)
            values[i] = test(i, n) ? 1 : 0;
    }
    return Series.fromArray(ctxBars, values);
}
/** Number of bars of the chart: an intrabar run ends before the chart's last bar. */
const chartBarCount = (n) => (intrabarRun ? intrabarRun.lastBarIndex + 1 : n);
const lastRealtime = (i, n) => i === n - 1 && chartCtx.realtime === true;
/**
 * The state of each bar (1 / 0 per bar): first, last, confirmed, realtime... All bars but the last are confirmed history bars. The last bar is
 * confirmed only when the host says so (`ChartContext.lastBarConfirmed`, e.g. the closing update of a realtime
 * bar), and is a realtime bar only when it receives live updates (`ChartContext.realtime`); without live updates
 * it is a history bar.
 * `islastconfirmedhistory` is the last bar when it is confirmed and not realtime, else the bar before it.
 */
export const barstate = {
    get isfirst() { return namedFlag('isfirst', (i) => i === 0); },
    get islast() { return namedFlag('islast', (i, n) => i === chartBarCount(n) - 1); },
    get isconfirmed() { return namedFlag('isconfirmed', (i, n) => i < n - 1 || chartCtx.lastBarConfirmed === true); },
    get isrealtime() { return namedFlag('isrealtime', lastRealtime); },
    get ishistory() { return namedFlag('ishistory', (i, n) => !lastRealtime(i, n)); },
    get isnew() { return namedFlag('isnew', (i, n) => !lastRealtime(i, n) || chartCtx.lastBarNew !== false); },
    get islastconfirmedhistory() {
        return namedFlag('islastconfirmedhistory', (i, n) => {
            // moves to the next bar with each new bar: not kept by an incremental run (#196), but the same in the intrabar
            // runs of a backtest (#206)
            if (!intrabarRun)
                incremental.nonIncremental('barstate.islastconfirmedhistory');
            const lastConfirmed = chartCtx.lastBarConfirmed === true && chartCtx.realtime !== true;
            const count = chartBarCount(n);
            return i === (lastConfirmed ? count - 1 : count - 2);
        });
    },
};
/**
 * Trading session flags of each bar (1 / 0 per bar): first and last bar of the session, market, pre-market and
 * post-market hours; and the session types `session.regular` / `session.extended`.
 * First and last bars are per session period; market / pre / post market use the regular hours.
 */
export const session = {
    regular: 'regular',
    extended: 'extended',
    get isfirstbar() { return flag('isfirstbar'); },
    get islastbar() { return flag('islastbar'); },
    get ismarket() { return flag('ismarket'); },
    get ispremarket() { return flag('ispremarket'); },
    get ispostmarket() { return flag('ispostmarket'); },
    get isfirstbar_regular() { return flag('isfirstbar_regular'); },
    get islastbar_regular() { return flag('islastbar_regular'); },
};
// ── request.security (issue #101) ─────────────────────────────────────────────
/** Options of `request.security`: gaps (`barmerge.gaps_on` / `gaps_off`) and lookahead (`barmerge.lookahead_on` / `lookahead_off`). */
export const barmerge = {
    gaps_on: 'gaps_on',
    gaps_off: 'gaps_off',
    lookahead_on: 'lookahead_on',
    lookahead_off: 'lookahead_off',
};
const HEIKIN_ASHI = 'heikinashi:';
/** Symbol ids for `request.security`: `ticker.heikinashi(symbol)` asks for Heikin Ashi bars, `ticker.standard(symbol)` for the standard ones. */
export const ticker = {
    heikinashi(symbol) {
        return HEIKIN_ASHI + symbol;
    },
    standard(symbol) {
        return symbol.startsWith(HEIKIN_ASHI) ? symbol.slice(HEIKIN_ASHI.length) : symbol;
    },
};
function valuesOf(value, length) {
    if (!(value instanceof Series))
        return new Array(length).fill(Number(value));
    if (value.bars !== ctxBars.bars) {
        throw new Error('request.security(): the expression returned a series computed on the chart bars. ' +
            'Compute the series inside the expression, e.g. () => ta.ema(close, 10).');
    }
    return value.toArray().slice();
}
/**
 * PineScript `request.security` on a timeframe equal to or higher than the chart's. For the chart symbol
 * (`syminfo.tickerid`, `""`, `ticker.heikinashi(...)`, `ticker.standard(...)`) the higher-timeframe bars are built by
 * grouping the chart bars; another symbol's bars come from `ChartContext.bars` (#179) and are merged on the chart bars
 * by close time (lookahead off) or by open time / trading day (lookahead on), see `securityOther`. `expression` runs
 * on those bars (its `ta.*` calls, tuples, `timeframe.*` and `syminfo.*` see them). A lower timeframe throws.
 *
 * A symbol that does not exist (bars []) stops the script with "Invalid symbol: X", or gives na with
 * `ignore_invalid_symbol`.
 *
 * PineScript rules: lookahead off shows a period's value from the
 * bar that completes it; lookahead on from its first bar; gaps on keeps only the bar where the value appears.
 * Built bars can differ from the exchange's bars (official open / close, volume).
 */
function security(symbol, timeframe, expression, gaps = barmerge.gaps_off, lookahead = barmerge.lookahead_off, ignore_invalid_symbol = false) {
    collector();
    // other bars merged on the chart bars: not resumed by an incremental run (#196)
    incremental.nonIncremental('request.security');
    const heikin = symbol.startsWith(HEIKIN_ASHI);
    const base = heikin ? symbol.slice(HEIKIN_ASHI.length) : symbol;
    const chart = chartTimeframe();
    const tf = timeframeCore.info(timeframe || chart.period).period;
    if (base !== '' && base !== chartCtx.tickerid) {
        return externalSecurity(base, heikin, tf, expression, gaps, lookahead, ignore_invalid_symbol, false);
    }
    const ticks = timeframeCore.info(tf).isticks && tf !== chart.period;
    if (ticks || timeframeCore.in_seconds(tf) < timeframeCore.in_seconds(chart.period)) {
        // a lower timeframe of the chart symbol, or its ticks: its bars come from ChartContext.bars (#181, #214)
        return externalSecurity(chartCtx.tickerid ?? '', heikin, tf, expression, gaps, lookahead, ignore_invalid_symbol, true);
    }
    const chartBars = ctxBars.bars;
    const times = chartBars.map(barTime);
    let htf;
    let group;
    let latest;
    if (tf === chart.period) {
        htf = chartBars;
        group = chartBars.map((_, i) => i);
        latest = group;
    }
    else {
        const { bars: loaded, regular } = sessionBars();
        // D / W / M periods follow the regular hours; intraday periods the loaded session
        const calendar = timeframeCore.info(tf).isdwm ? regular : loaded;
        const starts = times.map((t) => calendar.timeOf(t, tf));
        const dayPeriods = times.map((t, i) => {
            const at = loaded.locateBar(t);
            const periods = at ? calendar.calendar.periods(at.date) : [];
            return periods.length ? calendar.timeOf(periods[0][0], tf) : starts[i];
        });
        const tfInfo = timeframeCore.info(tf);
        strayPeriods(starts, dayPeriods, times, loaded, tfInfo.isdwm ? null : timeframeCore.in_seconds(tf) * 1000);
        const reaches = times.map((t) => loaded.closeOf(t, chart.period) >= calendar.periodEnd(t, tf));
        ({ group, latest } = periodsOf(starts, dayPeriods, reaches));
        const unit = chartCtx.timeUnit === 'ms' ? 1 : 1000;
        // a higher-timeframe bar ends at the bar that completes it (no value from after the completion)
        const after = afterCompletion(group, latest);
        const kept = (_, i) => !after[i];
        htf = resample(chartBars.filter(kept), starts.map((s) => s / unit).filter(kept)).bars;
    }
    if (heikin)
        htf = heikinAshi(htf);
    const savedCtx = chartCtx;
    let result;
    let values;
    ctxBars.setAll(htf);
    chartCtx = { ...chartCtx, timeframe: tf, mainTimeframe: chartCtx.mainTimeframe ?? chartCtx.timeframe };
    try {
        result = expression();
        const parts = Array.isArray(result) ? result : [result];
        values = parts.map((p) => valuesOf(p, htf.length));
    }
    finally {
        ctxBars.setAll(chartBars);
        chartCtx = savedCtx;
    }
    const mapped = values.map((v) => Series.fromArray(ctxBars, mapToChart(v, group, latest, lookahead === barmerge.lookahead_on, gaps === barmerge.gaps_on)));
    return (Array.isArray(result) ? mapped : mapped[0]);
}
/**
 * Runs `expression` on the bars of `symbol` / `tf` given by `ChartContext.bars` (#179, #181). Bars not given: the
 * request is recorded for the {@link MissingSymbolDataError} and the expression runs on no bar. `own`: the chart
 * symbol, whose calendar defaults to the chart's.
 */
function runExternal(symbol, heikin, tf, expression, ignoreInvalid, own) {
    let bars = chartCtx.bars?.(symbol, tf);
    if (bars === undefined && !missingSymbols.some((r) => r.symbol === symbol && r.timeframe === tf)) {
        missingSymbols.push({ symbol, timeframe: tf });
    }
    if (bars !== undefined && bars.length === 0 && !ignoreInvalid)
        throw new Error(`Invalid symbol: ${symbol}`);
    bars ??= [];
    if (heikin)
        bars = heikinAshi(bars);
    const given = chartCtx.symbolInfo?.(symbol);
    const info = own ? { ...chartCtx, ...given } : (given ?? {});
    const chartBars = ctxBars.bars;
    const savedCtx = chartCtx;
    let result;
    let values;
    ctxBars.setAll(bars);
    // the expression sees that symbol: its ticker, timeframe, calendar and properties (the chart's own symbol stays the
    // main one)
    const seen = {
        ...chartCtx,
        tickerid: symbol,
        timeframe: tf,
        mainTickerid: chartCtx.mainTickerid ?? chartCtx.tickerid,
        mainTimeframe: chartCtx.mainTimeframe ?? chartCtx.timeframe,
    };
    for (const key of SYMBOL_INFO_KEYS)
        seen[key] = info[key];
    chartCtx = seen;
    try {
        result = expression();
        const parts = Array.isArray(result) ? result : [result];
        values = parts.map((p) => valuesOf(p, bars.length));
    }
    finally {
        ctxBars.setAll(chartBars);
        chartCtx = savedCtx;
    }
    return { bars, info, result, values };
}
/** The chart for the merge functions of `security/other`. */
function mergeChart() {
    return {
        timeframe: chartTimeframe().period,
        timezone: chartCtx.timezone,
        session: chartCtx.session,
        timeUnit: chartCtx.timeUnit,
        // the realtime rule applies to a last bar that receives live updates
        lastBarConfirmed: chartCtx.realtime !== true,
    };
}
/**
 * `request.security` of another symbol (#179), or of the chart symbol on a lower timeframe (#181): its bars from
 * `ChartContext.bars`, merged by `securityOther`.
 */
function externalSecurity(symbol, heikin, tf, expression, gaps, lookahead, ignoreInvalid, own) {
    const { bars, info, result, values } = runExternal(symbol, heikin, tf, expression, ignoreInvalid, own);
    const index = securityOther(ctxBars.bars, bars, tf, mergeChart(), {
        gaps: gaps === barmerge.gaps_on,
        lookahead: lookahead === barmerge.lookahead_on,
        other: info,
    });
    const mapped = values.map((v) => Series.fromArray(ctxBars, index.map((j) => (j < 0 ? NaN : (v[j] ?? NaN)))));
    return (Array.isArray(result) ? mapped : mapped[0]);
}
/**
 * PineScript `request.security_lower_tf(symbol, timeframe, expression, ignore_invalid_symbol)` (#181): for each
 * chart bar, the array of the values of `expression` on the bars of the lower timeframe that the chart bar contains
 * (those whose close is after the open of the chart bar and at or before its close; empty when there are none).
 * The bars come from `ChartContext.bars`, for the chart symbol (`""`, `syminfo.tickerid`) as for another symbol.
 * Returns one array per chart bar (oldest first), or one such list per tuple part.
 * @throws Error when `timeframe` is higher than the chart timeframe
 */
function security_lower_tf(symbol, timeframe, expression, ignore_invalid_symbol = false) {
    collector();
    incremental.nonIncremental('request.security_lower_tf');
    const heikin = symbol.startsWith(HEIKIN_ASHI);
    const base = heikin ? symbol.slice(HEIKIN_ASHI.length) : symbol;
    const chart = chartTimeframe();
    const tf = timeframeCore.info(timeframe || chart.period).period;
    if (timeframeCore.in_seconds(tf) > timeframeCore.in_seconds(chart.period)) {
        throw new Error(`request.security_lower_tf: timeframe "${tf}" is higher than the chart timeframe "${chart.period}".`);
    }
    const own = base === '' || base === chartCtx.tickerid;
    const ticker = own ? (chartCtx.tickerid ?? '') : base;
    const { bars, info, result, values } = runExternal(ticker, heikin, tf, expression, ignore_invalid_symbol, own);
    const ranges = securityLowerTf(ctxBars.bars, bars, tf, mergeChart(), { other: info });
    const mapped = values.map((v) => ranges.map(([from, to]) => v.slice(from, to)));
    return (Array.isArray(result) ? mapped : mapped[0]);
}
/**
 * PineScript `request.seed(source, symbol, expression, ignore_invalid_symbol)` (#205): `expression` on a seed data
 * series, on the chart timeframe. The series is the symbol `ChartContext.seedSymbol(source, symbol)` (default
 * `"<SOURCE>:<SYMBOL>"` upper-cased), read as `request.security(<that symbol>, "", expression)`.
 */
function seed(source, symbol, expression, ignore_invalid_symbol = false) {
    const ticker = chartCtx.seedSymbol?.(source, symbol) ?? `${source.toUpperCase()}:${symbol.toUpperCase()}`;
    return security(ticker, '', expression, barmerge.gaps_off, barmerge.lookahead_off, ignore_invalid_symbol);
}
/** PineScript `request.*`: `security` (issue #101, other symbols #179, lower timeframes #181), `security_lower_tf` and `seed` (#205). */
/** PineScript parameters of `request.security` / `request.security_lower_tf`, in their positional order. */
const SECURITY_PARAMETERS = ['symbol', 'timeframe', 'expression', 'gaps', 'lookahead', 'ignore_invalid_symbol', 'currency', 'calc_bars_count'];
const SECURITY_LOWER_TF_PARAMETERS = ['symbol', 'timeframe', 'expression', 'ignore_invalid_symbol', 'currency', 'ignore_invalid_timeframe', 'calc_bars_count'];
const SEED_PARAMETERS = ['source', 'symbol', 'expression', 'ignore_invalid_symbol', 'calc_bars_count'];
/** `currency` and `calc_bars_count` change the values in PineScript: they throw instead of being ignored. */
function unsupportedSecurityArgs(name, currency, calcBarsCount) {
    if (currency !== undefined && currency !== '' && currency !== 'NONE') {
        throw new Error(`${name}(): the currency argument (conversion of the values) is not supported.`);
    }
    if (calcBarsCount !== undefined)
        throw new Error(`${name}(): the calc_bars_count argument is not supported.`);
}
/** `request.security` with PineScript's named arguments: `request.security(sym, "D", () => close, { lookahead: barmerge.lookahead_on })`. */
function securityCall(...args) {
    const a = namedArguments('request.security', SECURITY_PARAMETERS, args);
    unsupportedSecurityArgs('request.security', a[6], a[7]);
    return security(a[0], a[1], a[2], a[3], a[4], a[5]);
}
/** `request.security_lower_tf` with PineScript's named arguments. */
function securityLowerTfCall(...args) {
    const a = namedArguments('request.security_lower_tf', SECURITY_LOWER_TF_PARAMETERS, args);
    unsupportedSecurityArgs('request.security_lower_tf', a[4], a[6]);
    if (a[5] !== undefined && a[5] !== false)
        throw new Error('request.security_lower_tf(): the ignore_invalid_timeframe argument is not supported.');
    return security_lower_tf(a[0], a[1], a[2], a[3]);
}
/** `request.seed` with PineScript's named arguments. */
function seedCall(...args) {
    const a = namedArguments('request.seed', SEED_PARAMETERS, args);
    unsupportedSecurityArgs('request.seed', undefined, a[4]);
    return seed(a[0], a[1], a[2], a[3]);
}
// ── request.dividends / request.splits / request.earnings (#211) ─────────────
/** The events of `ticker` ("" or the chart's: the chart symbol); {} while the host has not given them (the run ends with
 *  a MissingSymbolDataError). */
function symbolEvents(ticker) {
    collector();
    const symbol = ticker === '' ? chartTickerid() : ticker;
    const events = chartCtx.events?.(symbol);
    if (events === undefined) {
        if (!missingSymbols.some((r) => r.events && r.symbol === symbol))
            missingSymbols.push({ symbol, timeframe: '', events: true });
        return {};
    }
    return events;
}
/** One value of each event; throws when no event has it (the host does not have it), na where one has none. */
function eventField(list, field, name, ticker) {
    if (list.length && list.every((e) => e[field] === undefined)) {
        throw new Error(`${name}: the ${String(field)} values of ${ticker || 'the chart symbol'} are not known.`);
    }
    return list.map((e) => {
        const v = e[field];
        return typeof v === 'number' ? v : NaN;
    });
}
/** A Series of event values on the chart bars, placed by PineScript's rules (see `security/events`). */
function eventSeries(times, values, gaps, lookahead) {
    incremental.nonIncremental('request.dividends / splits / earnings');
    const opens = ctxBars.bars.map(barTime);
    const tf = chartTimeframe().period;
    const span = timeframeCore.info(tf).isticks ? 0 : timeframeCore.in_seconds(tf) * 1000;
    const { bars } = sessionBars();
    // a bar without a session period closes where the next one opens
    const closes = opens.map((t, i) => {
        const c = bars.closeOf(t, tf);
        return Number.isFinite(c) ? c : (opens[i + 1] ?? t + span);
    });
    const order = times.map((_, i) => i).sort((a, b) => times[a] - times[b]);
    const events = order.map((i) => ({ time: times[i], value: values[i] }));
    return Series.fromArray(ctxBars, eventsOnBars(opens, closes, tf, events, { gaps: gaps === barmerge.gaps_on, lookahead: lookahead === barmerge.lookahead_on }));
}
/** Dividends: the fields of `request.dividends` (`dividends.gross`, `dividends.net`) and the next announced dividend of the chart symbol. */
export const dividends = {
    net: 'net',
    gross: 'gross',
    /** Amount of the next dividend (net), na when none is announced */
    get future_amount() {
        return nextDividend()?.net ?? NaN;
    },
    /** Ex-date of the next dividend (ms) */
    get future_ex_date() {
        return nextDividend()?.time ?? NaN;
    },
    /** Payment date of the next dividend (ms) */
    get future_pay_date() {
        return nextDividend()?.payDate ?? NaN;
    },
};
/** Stock splits: the fields of `request.splits` (`splits.numerator`, `splits.denominator`). */
export const splits = { numerator: 'numerator', denominator: 'denominator' };
/** Earnings: the fields of `request.earnings` (`earnings.actual`, `earnings.estimate`...) and the next earnings release of the chart symbol. */
export const earnings = {
    actual: 'actual',
    estimate: 'estimate',
    standardized: 'standardized',
    /** Estimated earnings per share of the next release */
    get future_eps() {
        return nextEarnings()?.estimate ?? NaN;
    },
    /** Estimated revenue of the next release */
    get future_revenue() {
        return nextEarnings()?.revenueEstimate ?? NaN;
    },
    /** Time of the next release (ms) */
    get future_time() {
        return nextEarnings()?.time ?? NaN;
    },
    /** End of the fiscal period of the next release (ms) */
    get future_period_end_time() {
        return nextEarnings()?.periodEnd ?? NaN;
    },
};
/** The first event after the current time of the run in the chart symbol's list, when the host gives the announced ones. */
function nextEvent(kind) {
    const events = symbolEvents('');
    if (!Object.keys(events).length)
        return undefined;
    if (!events.future?.[kind])
        throw new Error(`${kind}.future_*: the announced ${kind} of ${chartTickerid()} are not known.`);
    return events[kind]?.find((e) => e.time > runNow);
}
const nextDividend = () => nextEvent('dividends');
const nextEarnings = () => nextEvent('earnings');
const DIVIDENDS_PARAMETERS = ['ticker', 'field', 'gaps', 'lookahead', 'ignore_invalid_symbol', 'currency'];
const SPLITS_PARAMETERS = ['ticker', 'field', 'gaps', 'lookahead', 'ignore_invalid_symbol'];
/**
 * PineScript `request.dividends(ticker, field, gaps, lookahead, ignore_invalid_symbol, currency)`: the dividend per
 * share (`dividends.net`, default, or `dividends.gross`) as declared, from the bar after its ex-date's day (see
 * `security/events`). na before the first dividend. The events come from `ChartContext.events`.
 */
function dividendsCall(...args) {
    const a = namedArguments('request.dividends', DIVIDENDS_PARAMETERS, args);
    unsupportedSecurityArgs('request.dividends', a[5], undefined);
    const ticker = a[0] ?? '';
    const field = a[1] ?? dividends.net;
    if (field !== dividends.net && field !== dividends.gross)
        throw new Error(`request.dividends(): unknown field "${field}": dividends.net or dividends.gross.`);
    const list = symbolEvents(ticker).dividends ?? [];
    const values = field === dividends.gross ? list.map((d) => d.gross ?? d.net) : eventField(list, 'net', 'request.dividends', ticker);
    return eventSeries(list.map((d) => d.time), values, a[2], a[3]);
}
/**
 * PineScript `request.splits(ticker, field, gaps, lookahead, ignore_invalid_symbol)`: the numerator
 * (`splits.numerator`) or the denominator (`splits.denominator`) of the last split, from the bar after its day.
 */
function splitsCall(...args) {
    const a = namedArguments('request.splits', SPLITS_PARAMETERS, args);
    const ticker = a[0] ?? '';
    const field = a[1];
    if (field !== splits.numerator && field !== splits.denominator) {
        throw new Error('request.splits(): the field is splits.numerator or splits.denominator.');
    }
    const list = symbolEvents(ticker).splits ?? [];
    return eventSeries(list.map((s) => s.time), eventField(list, field, 'request.splits', ticker), a[2], a[3]);
}
/**
 * PineScript `request.earnings(ticker, field, gaps, lookahead, ignore_invalid_symbol, currency)`: earnings per share of
 * the last release (`earnings.actual`, default, `earnings.estimate` or `earnings.standardized`), from the bar after the
 * period of the chart timeframe it was published in (the next day on a daily chart).
 */
function earningsCall(...args) {
    const a = namedArguments('request.earnings', DIVIDENDS_PARAMETERS, args);
    unsupportedSecurityArgs('request.earnings', a[5], undefined);
    const ticker = a[0] ?? '';
    const field = a[1] ?? earnings.actual;
    if (field !== earnings.actual && field !== earnings.estimate && field !== earnings.standardized) {
        throw new Error(`request.earnings(): unknown field "${field}": earnings.actual, earnings.estimate or earnings.standardized.`);
    }
    // announced releases still to come have no values yet
    const list = (symbolEvents(ticker).earnings ?? []).filter((e) => e.time <= runNow);
    return eventSeries(list.map((e) => e.time), eventField(list, field, 'request.earnings', ticker), a[2], a[3]);
}
const requestMembers = strictNamespace('request', {
    security: securityCall,
    security_lower_tf: securityLowerTfCall,
    seed: seedCall,
    dividends: dividendsCall,
    splits: splitsCall,
    earnings: earningsCall,
});
/**
 * Data from other symbols, timeframes and sources: `request.security` (another symbol or timeframe),
 * `request.security_lower_tf` (the lower-timeframe bars inside each bar), `request.seed` (a separately published data series),
 * dividends, splits and earnings. Call it before any `eachBar()` loop.
 * @example
 * ```js
 * const dailyClose = request.security("", "D", () => close);
 * plot(dailyClose, "Daily close");
 * ```
 */
export const request = requestMembers;
sameKeys(true);
const loopBar = () => currentBar;
function drawings(name, members, all) {
    const out = drawingNamespace(name, members, loopBar);
    return Object.defineProperty(out, 'all', { get: all, enumerable: true });
}
// The members are typed by their modules, so that the editor shows each function's documentation.
const lineNs = drawings('line', { ...lineCore, ...scriptConstants.lineStyles }, () => lineCore.all());
/**
 * Lines between two chart points: `line.new()` draws one, `line.set_*` / `line.get_*` move and read it, `line.style_*`
 * are its styles, `line.all` lists the live lines.
 */
export const line = lineNs;
const labelNs = drawings('label', { ...labelCore, ...scriptConstants.labelStyles }, () => labelCore.all());
/**
 * Text boxes and shapes at a chart point: `label.new()` draws one, `label.set_*` / `label.get_*` change and read it,
 * `label.style_*` are its styles, `label.all` lists the live labels.
 */
export const label = labelNs;
const boxNs = drawings('box', { ...boxCore }, () => boxCore.all());
/**
 * Rectangles between two x coordinates and two prices, with optional text: `box.new()` draws one, `box.set_*` /
 * `box.get_*` change and read it, `box.all` lists the live boxes.
 */
export const box = boxNs;
const linefillNs = drawings('linefill', { ...linefillCore }, () => linefillCore.all());
/**
 * Colour fills between two lines that follow the lines when they move: `linefill.new()`, `linefill.set_color()`,
 * `linefill.all`.
 */
export const linefill = linefillNs;
// clear_all / reset_id_counter reset the module between tests: not for scripts
const { clear_all: _clearAll, reset_id_counter: _resetIds, ...polylineMembers } = polylineCore;
void _clearAll;
void _resetIds;
const polylineNs = drawings('polyline', polylineMembers, () => polylineCore.all());
/**
 * Shapes through many chart points, straight or curved, open or closed and filled: `polyline.new()`,
 * `polyline.delete()`, `polyline.all`.
 */
export const polyline = polylineNs;
const tableNs = drawings('table', { ...tableCore }, () => tableCore.all());
/**
 * Tables fixed at a place of the pane, for values and dashboards: `table.new()` creates one, `table.cell()` fills it,
 * `table.all` lists the live tables. The live tables go to `result.tables`.
 */
export const table = tableNs;
sameKeys(true);
/** PineScript `position.*` constants (table positions). */
export { position };
/** Text constants: `text.format_*` (bold, italic), `text.align_*` (alignment) and `text.wrap_*` (wrapping). */
export const text = { ...textCore };
// The constant namespaces (`shape.triangleup`, `size.small`, `xloc.bar_time`...), each documented in constants.ts.
export { shape, location, size, xloc, yloc, extend, display, format, font, scale, order, currency, adjustment } from './constants.js';
/**
 * The chart the script runs on (its colours, visible bars and chart type) and `chart.point.*`, which makes the points
 * of drawings. `chart.point.now(price?)` is the point of the current bar
 * (index, time, and `price`, default the close), so it runs inside eachBar().
 */
export const chart = {
    /** Chart foreground colour (PineScript `chart.fg_color`), from the chart context. */
    get fg_color() {
        return chartText('foregroundColor', 'chart.fg_color');
    },
    /** Chart background colour (PineScript `chart.bg_color`), from the chart context. */
    get bg_color() {
        return chartText('backgroundColor', 'chart.bg_color');
    },
    /** Time (ms) of the first bar in view (PineScript `chart.left_visible_bar_time`), from the chart context; without it,
     *  of the first bar. */
    get left_visible_bar_time() {
        return visibleBarTime(chartCtx.leftVisibleBarTime, 0);
    },
    /** Time (ms) of the last bar in view (PineScript `chart.right_visible_bar_time`), from the chart context; without it,
     *  of the last bar. */
    get right_visible_bar_time() {
        return visibleBarTime(chartCtx.rightVisibleBarTime, ctxBars.bars.length - 1);
    },
    /** The chart is not one of the types below (PineScript `chart.is_standard`). */
    get is_standard() {
        return chartTypeIs('standard');
    },
    get is_heikinashi() {
        return chartTypeIs('heikinashi');
    },
    get is_renko() {
        return chartTypeIs('renko');
    },
    get is_kagi() {
        return chartTypeIs('kagi');
    },
    get is_linebreak() {
        return chartTypeIs('linebreak');
    },
    get is_pnf() {
        return chartTypeIs('pnf');
    },
    get is_range() {
        return chartTypeIs('range');
    },
    point: {
        ...chartPointCore,
        now(price) {
            collector();
            if (currentBar < 0) {
                throw new Error('chart.point.now() needs a current bar: call it inside eachBar().');
            }
            const bar = ctxBars.bars[currentBar];
            return chartPointCore.new_point(barTime(bar), currentBar, price ?? bar.close);
        },
    },
};
/**
 * Makes a Series from an array of numbers, one per bar (oldest first), e.g. values collected inside `eachBar()`.
 * @param values - One value per bar; NaN is na.
 * @returns Series of the values.
 * @example
 * ```js
 * const ranges = [];
 * eachBar((c) => { ranges.push(c.high - c.low); });
 * plot(seriesOf(ranges), "Range");
 * ```
 */
export function seriesOf(values) {
    collector();
    return Series.fromArray(ctxBars, values);
}
/**
 * Declares a condition users can create an alert on (in the app's alert dialog). It does not send an alert itself.
 * @param condition - Series that is true (non-zero) on the bars where the alert fires.
 * @param title - Name of the condition in the alert dialog.
 * @param message - Default text of the alert. Default: the title.
 * @example
 * ```js
 * const cross = ta.crossover(close, ta.sma(close, 50));
 * alertcondition(cross, "Price above SMA 50", "Close crossed above its 50-bar average");
 * ```
 */
export function alertcondition(condition, title, message) {
    const c = collector();
    const id = `alert${c.alertConfig.length}`;
    c.alertConfig.push({ id, title, message });
    const values = condition.toArray();
    const b = ctxBars.bars;
    const times = [];
    for (let i = 0; i < values.length && i < b.length; i++) {
        const v = values[i];
        if (!isNA(v) && v !== 0)
            times.push(b[i].time);
    }
    const last = values.length ? values[values.length - 1] : NaN;
    c.alerts.push({ id, title, message, triggered: !isNA(last) && last !== 0, times });
}
const ALERT_FREQUENCIES = ['all', 'once_per_bar', 'once_per_bar_close'];
/**
 * PineScript `alert(message, freq)`, with the `alert.freq_*` constants: the calls are collected per bar with their
 * message and frequency (`result.alertCalls`) for the host's alert engine, which fires the ones made on the realtime
 * bar. Called inside eachBar() / strategy.eachBar() it is a call on the current bar; at the top level of the script
 * (which PineScript runs on every bar) it is a call on every bar, `message` then being a text or one text per bar
 * (a bar whose text is na makes no call). Default frequency: `alert.freq_once_per_bar`.
 */
function alertImpl(message, freq = 'once_per_bar') {
    const c = collector();
    if (!ALERT_FREQUENCIES.includes(freq)) {
        throw new Error(`alert(): freq must be alert.freq_all, alert.freq_once_per_bar or alert.freq_once_per_bar_close, not ${String(freq)}.`);
    }
    c.hasAlertFunction = true;
    const b = ctxBars.bars;
    const textAt = (i) => (typeof message === 'string' ? message : message[i]);
    const call = (i) => {
        const text = textAt(i);
        if (text === undefined || text === null)
            return;
        c.alertCalls.push({ time: b[i].time, message: String(text), freq });
    };
    if (currentBar >= 0)
        call(currentBar);
    else
        for (let i = 0; i < b.length; i++)
            call(i);
}
const alertMembers = Object.assign(alertImpl, {
    freq_all: 'all',
    freq_once_per_bar: 'once_per_bar',
    freq_once_per_bar_close: 'once_per_bar_close',
});
/**
 * Sends an alert message while the script runs (to the alerts set on the script), with the `alert.freq_*`
 * constants for how often it may fire.
 * @example
 * ```js
 * eachBar((c) => {
 *   if (c.get(close) > c.get(high, 1)) alert("New high", alert.freq_once_per_bar_close);
 * });
 * ```
 */
export const alert = alertMembers;
sameKeys(true);
/** The most messages a run keeps: the newest ones. */
export const MAX_LOG_ENTRIES = 10_000;
let logLineResolver = null;
/**
 * Host-side: how the host finds the line of the script that called log.*(). Scripts never call it.
 * @param resolver - Gets the stack of the call (an Error's `stack`) and gives the line in the script's own source;
 *   null (the default): messages have no line.
 */
export function setLogLineResolver(resolver) {
    logLineResolver = resolver;
}
function logImpl(level, message, args) {
    const c = collector();
    const b = ctxBars.bars;
    const line = logLineResolver ? logLineResolver(new Error().stack ?? '') : undefined;
    const add = (i) => {
        const text = typeof message === 'string' ? message : message[i];
        if (text === undefined || text === null)
            return;
        // A Series argument gives its value on the bar.
        const values = args.map((a) => (a instanceof Series ? a.get(i) : a));
        const entry = {
            bar: i,
            time: b[i].time,
            level,
            message: args.length ? formatMessage(String(text), values, exchangeTimezone) : String(text),
        };
        if (line !== undefined)
            entry.line = line;
        c.logs.push(entry);
    };
    if (currentBar >= 0)
        add(currentBar);
    else
        for (let i = 0; i < b.length; i++)
            add(i);
    if (c.logs.length > MAX_LOG_ENTRIES * 2)
        c.logs.splice(0, c.logs.length - MAX_LOG_ENTRIES);
}
const logMembers = strictNamespace('log', {
    info(message, ...args) {
        logImpl('info', message, args);
    },
    warning(message, ...args) {
        logImpl('warning', message, args);
    },
    error(message, ...args) {
        logImpl('error', message, args);
    },
});
/**
 * Messages for the logs panel: `log.info`, `log.warning` and `log.error`. Inside `eachBar()` a call makes a message on
 * the current bar; at the top level, one message per bar. With arguments the message is a `str.format()` pattern.
 * @example
 * ```js
 * eachBar((c) => {
 *   if (c.get(volume) > 2 * c.get(ta.sma(volume, 20))) log.info("Volume spike: {0}", c.get(volume));
 * });
 * ```
 */
export const log = logMembers;
sameKeys(true);
/** The messages of a resumed run calculated from bar `from`: those of the run before on the bars before `from`, then the
 *  new ones on the bars from `from` (the top-level log calls of a resumed run make them again on every bar). */
function resumedLogs(before, now, from) {
    const kept = (before ?? []).filter((e) => e.bar < from);
    const logs = kept.concat((now ?? []).filter((e) => e.bar >= from));
    return logs.length ? logs.slice(-MAX_LOG_ENTRIES) : undefined;
}
// ── Convenience re-exports ───────────────────────────────────────────────────
export { Series, BarData };
export { STRATEGY_DEFAULTS } from '../strategy/index.js';
// the run manages the random generators: a script that reset them would restart every seeded sequence mid-run
const { saveRandom: _saveRandom, restoreRandom: _restoreRandom, resetRandom: _resetRandom, ...mathScript } = mathCore;
void _saveRandom;
void _restoreRandom;
void _resetRandom;
/**
 * Math functions and constants for numbers and Series: rounding, min and max, powers and logarithms, trigonometry,
 * random numbers, `math.pi`... A Series argument gives a Series, numbers give a number. `math.round_to_mintick`
 * uses the symbol's tick size.
 * @example
 * ```js
 * const range = math.abs(close.sub(open));
 * plot(math.round(ta.sma(range, 10), 2), "Body");
 * ```
 */
export const math = strictNamespace('math', {
    ...mathScript,
    // the generators start again on each run: a resumed run would draw other numbers (#206)
    random: ((min, max, seed) => {
        incremental.nonIncremental('math.random');
        return mathCore.random(min, max, seed);
    }),
    round_to_mintick: ((number, mintick) => {
        const tick = mintick ?? syminfo.mintick;
        return number instanceof Series ? mathCore.round_to_mintick(number, tick) : mathCore.round_to_mintick(number, tick);
    }),
});
// ── calc: plain-English names ────────────────────────────────────────────────
/** A number as a Series of the bars of the run. */
const asSeries = (v) => (typeof v === 'number' ? Series.constant(ctxBars, v) : v);
/** The kinds of `calc.average()`. */
const AVERAGE_KINDS = {
    simple: (s, n) => taSeries.sma(s, n),
    exponential: (s, n) => taSeries.ema(s, n),
    weighted: (s, n) => taSeries.wma(s, n),
    smoothed: (s, n) => taSeries.rma(s, n),
    hull: (s, n) => taSeries.hma(s, n),
    'volume-weighted': (s, n) => ta.vwma(s, n),
};
function checkLength(fn, length) {
    if (typeof length !== 'number' || !Number.isInteger(length) || length < 1) {
        throw new ScriptError(`calc.${fn}(): the length is a whole number of bars, 1 or more, got ${shown(length)}.`);
    }
    return length;
}
/** The conditions of `calc.all()` / `calc.any()` as Series; at least one is needed. */
function conditionsOf(name, conditions) {
    if (!conditions.length)
        throw new ScriptError(`${name}(): give at least one condition, e.g. ${name}(close.gt(open), volume.gt(0)).`);
    return conditions.map(asSeries);
}
const calcMembers = strictNamespace('calc', outsideBarLoops({
    /** Moving average of the last `length` values: kind 'simple' (default), 'exponential', 'weighted', 'smoothed', 'hull' or 'volume-weighted'. */
    average(source, length, kind = 'simple') {
        const fn = AVERAGE_KINDS[kind];
        if (!fn)
            throw new ScriptError(`calc.average(): the kind is one of ${Object.keys(AVERAGE_KINDS).map((k) => `'${k}'`).join(', ')}, got ${shown(kind)}.`);
        return fn(asSeries(source), checkLength('average', length));
    },
    /** 1 on the bar where `a` crosses above `b`. */
    crossesAbove: (a, b) => ta.crossover(asSeries(a), b),
    /** 1 on the bar where `a` crosses below `b`. */
    crossesBelow: (a, b) => ta.crossunder(asSeries(a), b),
    /** 1 on the bar where `a` and `b` cross, either way. */
    crosses: (a, b) => ta.cross(asSeries(a), asSeries(b)),
    /** 1 where `a` is above `b`. */
    above: (a, b) => asSeries(a).gt(b),
    /** 1 where `a` is below `b`. */
    below: (a, b) => asSeries(a).lt(b),
    /** 1 where `value` is between `low` and `high` (both included). */
    between: (value, lowLimit, highLimit) => asSeries(value).gte(lowLimit).and(asSeries(value).lte(highLimit)),
    /** The value `bars` bars before (1: the previous bar). */
    previous: (source, bars = 1) => asSeries(source).offset(checkLength('previous', bars)),
    /** The difference with the value `bars` bars before. */
    change: (source, bars = 1) => taSeries.change(asSeries(source), checkLength('change', bars)),
    /** The change in percent since `bars` bars before; NaN when the earlier value is 0. */
    percentChange: (source, bars = 1) => {
        const s = asSeries(source);
        const before = s.offset(checkLength('percentChange', bars));
        return before.eq(0).iff(NaN, s.sub(before).div(before).mul(100));
    },
    /** The highest value of the last `length` bars. */
    highest: (source, length) => ta.highest(asSeries(source), checkLength('highest', length)),
    /** The lowest value of the last `length` bars. */
    lowest: (source, length) => ta.lowest(asSeries(source), checkLength('lowest', length)),
    /** 1 when the value rose on each of the last `bars` bars. */
    isRising: (source, bars = 1) => taSeries.rising(asSeries(source), checkLength('isRising', bars)),
    /** 1 when the value fell on each of the last `bars` bars. */
    isFalling: (source, bars = 1) => taSeries.falling(asSeries(source), checkLength('isFalling', bars)),
    /** Standard deviation of the last `length` values. */
    standardDeviation: (source, length) => taSeries.stdev(asSeries(source), checkLength('standardDeviation', length)),
    /** `whenTrue` where the condition holds, else `whenFalse`. */
    ifElse: (condition, whenTrue, whenFalse) => asSeries(condition).iff(whenTrue, whenFalse),
    /** 1 where every condition holds. */
    all: (...conditions) => conditionsOf('calc.all', conditions).reduce((x, y) => x.and(y)),
    /** 1 where one of the conditions holds. */
    any: (...conditions) => conditionsOf('calc.any', conditions).reduce((x, y) => x.or(y)),
}, 'calc'));
/**
 * Plain-English names for the most used calculations (`calc.average`, `calc.crossesAbove`...), beside the `ta.*` ones.
 * They take Series or numbers and give a Series; a condition gives 1 where true and 0 where false.
 */
export const calc = calcMembers;
sameKeys(true);
/**
 * Comparisons of two numbers with a tolerance of 1e-10 (`compare.eq(0.1 + 0.2, 0.3)` is true), for the plain numbers
 * of a bar loop.
 */
export const compare = compareCore;
export { isInputActive } from '../runtime/input-active.js';
// ── defineIndicator ─────────────────────────────────────────────────────────
export { defineIndicator, } from './define.js';
export { formula, evaluateFormula, FORMULA_FUNCTIONS } from './formula.js';
export { defineIndicatorFromJson, indicatorBodyFromJson, checkIndicatorJson, } from './json.js';
//# sourceMappingURL=index.js.map