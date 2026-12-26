/**
 * @fileoverview Input helper functions for indicator parameters
 * These functions create input definitions that can be used with the indicator system.
 * @module input
 */
/**
 * Input helper functions for creating indicator parameters
 */
export const input = {
    /**
     * Create an integer input parameter
     * @param defaultValue - Default value for the input
     * @param options - Additional options (min, max, step, title)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const length = input.int(14, { min: 1, max: 500, title: 'Length' });
     * console.log(length.value); // 14
     * ```
     */
    int(defaultValue, options = {}) {
        return {
            type: 'int',
            defaultValue,
            value: defaultValue,
            title: options.title,
            min: options.min,
            max: options.max,
            step: options.step ?? 1,
        };
    },
    /**
     * Create a float input parameter
     * @param defaultValue - Default value for the input
     * @param options - Additional options (min, max, step, title)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const multiplier = input.float(2.5, { min: 0.1, max: 10, step: 0.1, title: 'Multiplier' });
     * console.log(multiplier.value); // 2.5
     * ```
     */
    float(defaultValue, options = {}) {
        return {
            type: 'float',
            defaultValue,
            value: defaultValue,
            title: options.title,
            min: options.min,
            max: options.max,
            step: options.step ?? 0.1,
        };
    },
    /**
     * Create a source input parameter (for selecting price data type)
     * @param defaultValue - Default source type (default: 'close')
     * @param options - Additional options (title)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const src = input.source('close', { title: 'Source' });
     * console.log(src.value); // 'close'
     * ```
     */
    source(defaultValue = 'close', options = {}) {
        return {
            type: 'source',
            defaultValue,
            value: defaultValue,
            title: options.title,
            options: ['open', 'high', 'low', 'close', 'hl2', 'hlc3', 'ohlc4', 'hlcc4', 'volume'],
        };
    },
    /**
     * Create a boolean input parameter
     * @param defaultValue - Default value for the input
     * @param options - Additional options (title)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const showSignal = input.bool(true, { title: 'Show Signal' });
     * console.log(showSignal.value); // true
     * ```
     */
    bool(defaultValue, options = {}) {
        return {
            type: 'bool',
            defaultValue,
            value: defaultValue,
            title: options.title,
        };
    },
    /**
     * Create a string input parameter
     * @param defaultValue - Default value for the input
     * @param options - Additional options (title, options for dropdown)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const maType = input.string('SMA', { title: 'MA Type', options: ['SMA', 'EMA', 'WMA'] });
     * console.log(maType.value); // 'SMA'
     * ```
     */
    string(defaultValue, options = {}) {
        return {
            type: 'string',
            defaultValue,
            value: defaultValue,
            title: options.title,
            options: options.options,
        };
    },
    /**
     * Create a multi-line text input parameter (PineScript `input.text_area`, #184)
     * @param defaultValue - Default text; lines are separated by "
  "
     * @param options - Additional options (title)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const list = input.text_area('AAPL, MSFT
  BTCUSD', { title: 'Symbol list' });
     * console.log(list.value); // 'AAPL, MSFT
  BTCUSD'
     * ```
     */
    text_area(defaultValue, options = {}) {
        return {
            type: 'text_area',
            defaultValue,
            value: defaultValue,
            title: options.title,
        };
    },
    /**
     * Create a timeframe input parameter (PineScript `input.timeframe`)
     * @param defaultValue - Default timeframe string ("60", "1D", "W"); "" means the chart timeframe
     * @param options - Additional options (title, options for dropdown)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const htf = input.timeframe('1D', { title: 'Higher timeframe' });
     * console.log(htf.value); // '1D'
     * ```
     */
    timeframe(defaultValue, options = {}) {
        return {
            type: 'timeframe',
            defaultValue,
            value: defaultValue,
            title: options.title,
            options: options.options,
        };
    },
    /**
     * Create a session input parameter (PineScript `input.session`)
     * @param defaultValue - Default session string ("0930-1600", "0930-1600:23456")
     * @param options - Additional options (title, options for dropdown)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const rth = input.session('0930-1600', { title: 'Regular hours' });
     * console.log(rth.value); // '0930-1600'
     * ```
     */
    session(defaultValue, options = {}) {
        return {
            type: 'session',
            defaultValue,
            value: defaultValue,
            title: options.title,
            options: options.options,
        };
    },
    /**
     * Create a symbol input parameter (PineScript `input.symbol`): a ticker id ("NASDAQ:MSFT") that an application can
     * edit with a symbol picker (#180)
     * @param defaultValue - Default ticker id
     * @param options - Additional options (title, options for dropdown)
     * @returns Input value object
     */
    symbol(defaultValue, options = {}) {
        return {
            type: 'symbol',
            defaultValue,
            value: defaultValue,
            title: options.title,
            options: options.options,
        };
    },
    /**
     * Create a date/time input parameter (PineScript `input.time`)
     * @param defaultValue - Default UNIX time in milliseconds, e.g. `time.timestamp('2024-01-01')`
     * @param options - Additional options (title)
     * @returns Input value object
     *
     * @example
     * ```typescript
     * const start = input.time(time.timestamp('2024-01-01'), { title: 'Start' });
     * console.log(start.value); // 1704067200000
     * ```
     */
    time(defaultValue, options = {}) {
        return {
            type: 'time',
            defaultValue,
            value: defaultValue,
            title: options.title,
        };
    },
};
// Freeze the input object to prevent accidental modifications
Object.freeze(input);
//# sourceMappingURL=input.js.map