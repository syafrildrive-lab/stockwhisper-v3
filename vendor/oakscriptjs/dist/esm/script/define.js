import { createScriptRun, executeScript, ScriptError, } from './index.js';
/**
 * The sample bars on which the declarations are read: 200 days of prices around 5000, far from the 0-100 range of
 * oscillators, so that indicator(..., { pane: 'auto' }) tells a price line from an oscillator.
 */
const PROBE_BARS = Array.from({ length: 200 }, (_, i) => {
    const close = 5000 + 300 * Math.sin(i / 9) + 120 * Math.sin(i / 3.1) + i;
    const open = 5000 + 300 * Math.sin((i - 1) / 9) + 120 * Math.sin((i - 1) / 3.1) + i - 1;
    return { time: 86400 * (i + 1), open, high: Math.max(open, close) + 25, low: Math.min(open, close) - 25, close, volume: 1e6 + 2e5 * Math.sin(i / 5) };
});
const slug = (title) => title.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'indicator';
/**
 * Host-side: makes an indicator of a script body, for a program that runs scripts (a script does not call it):
 *
 * ```js
 * const ewo = defineIndicator(() => {
 *   indicator('Elliott Wave Oscillator');
 *   const fast = input.int(5, 'Fast length', { minval: 1 });
 *   const slow = input.int(35, 'Slow length', { minval: 1 });
 *   plot(ta.ema(close, fast).sub(ta.ema(close, slow)), 'EWO', { style: plot.style_histogram });
 * });
 * ewo.inputConfig;                        // the two inputs, for a settings dialog
 * ewo.calculate(bars, { fast_length: 8 }).plots.plot0;
 * ```
 *
 * The declarations are read from a first run on two sample bars, the first time they are asked for. Strict mode is on
 * by default (see {@link DefineIndicatorOptions}).
 * @param body - The script: a function that runs its statements (`indicator()`, inputs, plots...).
 * @param options - Strict mode and the other run options. Default: `{}`.
 * @returns The indicator: its declarations (title, inputs, outputs) and `calculate` / `run` / `createRun`.
 */
export function defineIndicator(body, options = {}) {
    if (typeof body !== 'function') {
        throw new TypeError('defineIndicator(): give the script as a function, e.g. defineIndicator(() => { indicator("My indicator"); plot(close); }).');
    }
    const strict = options.strict ?? true;
    const runOptions = { strict, palette: options.palette ?? true, plotIds: options.plotIds ?? 'index' };
    const warn = options.onWarning === undefined ? (m) => console.warn(m) : options.onWarning;
    let probe = null;
    const declared = () => {
        if (probe)
            return probe;
        let run;
        try {
            run = executeScript(body, PROBE_BARS, {}, {}, runOptions);
        }
        catch (err) {
            if (err instanceof ScriptError)
                throw err;
            const why = err instanceof Error ? err.message : String(err);
            throw new Error(`defineIndicator(): the script could not run on sample bars, so its settings are unknown: ${why}`, { cause: err });
        }
        if (run.strategyConfig)
            throw new Error('defineIndicator(): this script declares strategy(); write indicator("...") instead.');
        if (run.metadata.title === 'Untitled' && run.inputConfig.length + run.plotConfig.length > 0) {
            throw new Error('defineIndicator(): start the script with indicator("Its title"), e.g. indicator("My RSI").');
        }
        probe = run;
        return run;
    };
    const report = (run) => {
        const d = declared();
        // pane 'auto': the pane chosen on the sample bars, whatever the bars of the run
        if (d.metadata.pane === 'auto') {
            run.metadata.overlay = d.metadata.overlay;
            if (run.result.metadata)
                run.result.metadata.overlay = d.metadata.overlay;
        }
        if (warn)
            for (const w of run.warnings)
                warn(`${d.metadata.title}: ${w}`);
        return run;
    };
    const execute = (bars, inputs = {}, chart = {}) => {
        declared();
        return report(executeScript(body, bars, inputs, chart, runOptions));
    };
    return {
        get id() {
            return slug(declared().metadata.title);
        },
        get metadata() {
            const m = declared().metadata;
            return { ...m, shortTitle: m.shortTitle ?? m.title };
        },
        get inputConfig() {
            return declared().inputConfig;
        },
        get defaultInputs() {
            return { ...declared().defaultInputs };
        },
        get plotConfig() {
            return declared().plotConfig;
        },
        get hlineConfig() {
            return declared().hlineConfig;
        },
        get fillConfig() {
            return declared().fillConfig;
        },
        get shapeConfig() {
            return declared().shapeConfig;
        },
        get arrowConfig() {
            return declared().arrowConfig;
        },
        get barColorConfig() {
            return declared().barColorConfig;
        },
        get candleConfig() {
            return declared().candleConfig;
        },
        get alertConditions() {
            return declared().alertConfig;
        },
        get outputs() {
            return declared().outputs;
        },
        calculate: (bars, inputs, chart) => execute(bars, inputs, chart).result,
        run: execute,
        createRun(inputs = {}, chart = {}) {
            declared();
            const live = createScriptRun(body, inputs, chart, runOptions);
            return {
                update(bars, next) {
                    const u = report(live.update(bars, next));
                    return Object.assign(u.result, { from: u.from });
                },
                get fullRunReason() {
                    return live.fullRunReason;
                },
            };
        },
    };
}
//# sourceMappingURL=define.js.map