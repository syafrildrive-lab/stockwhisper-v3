/**
 * @fileoverview Types and constants of the PineScript `strategy.*` API.
 *
 * OakScriptJS does not simulate orders. The script API (`oakscriptjs/script`) declares the strategy,
 * forwards every `strategy.*` call to a {@link StrategyEngine} that the host supplies, and reads the
 * `strategy.*` variables from it. The engine fills the orders, keeps the trades and computes the
 * results.
 *
 * Names follow PineScript v6: option objects use the PineScript argument names, and the engine
 * receives them unchanged. An `na` (NaN) numeric argument is removed before the call, since in
 * PineScript it means "not given". The deprecated `when` argument does not exist: use `if`.
 *
 * @module strategy
 */
/** PineScript `strategy.*` constants. */
export const STRATEGY_CONSTANTS = {
    long: 'long',
    short: 'short',
    fixed: 'fixed',
    cash: 'cash',
    percent_of_equity: 'percent_of_equity',
    commission: { percent: 'percent', cash_per_contract: 'cash_per_contract', cash_per_order: 'cash_per_order' },
    direction: { all: 'all', long: 'long', short: 'short' },
    oca: { none: 'none', cancel: 'cancel', reduce: 'reduce' },
};
/** Default values of the `strategy()` options, used for every option a strategy leaves out. */
export const STRATEGY_DEFAULTS = {
    pyramiding: 0,
    calc_on_order_fills: false,
    calc_on_every_tick: false,
    calc_on_every_history_tick: false,
    backtest_fill_limits_assumption: 0,
    // v6 values; PineScript v5: fixed / 1 / 1000000 and margins 0
    default_qty_type: 'percent_of_equity',
    default_qty_value: 100,
    initial_capital: 100000,
    slippage: 0,
    commission_type: 'percent',
    commission_value: 0,
    process_orders_on_close: false,
    close_entries_rule: 'FIFO',
    margin_long: 100,
    margin_short: 100,
    calc_bars_count: 0,
    risk_free_rate: 2,
    use_bar_magnifier: false,
    fill_orders_on_standard_ohlc: false,
};
/** Numeric `strategy.*` variables. */
export const STRATEGY_NUMBER_VARIABLES = [
    'position_size',
    'position_avg_price',
    'equity',
    'initial_capital',
    'netprofit',
    'netprofit_percent',
    'openprofit',
    'openprofit_percent',
    'grossprofit',
    'grossprofit_percent',
    'grossloss',
    'grossloss_percent',
    'opentrades',
    'closedtrades',
    'wintrades',
    'losstrades',
    'eventrades',
    'avg_trade',
    'avg_trade_percent',
    'avg_winning_trade',
    'avg_winning_trade_percent',
    'avg_losing_trade',
    'avg_losing_trade_percent',
    'max_drawdown',
    'max_drawdown_percent',
    'max_runup',
    'max_runup_percent',
    'max_contracts_held_all',
    'max_contracts_held_long',
    'max_contracts_held_short',
    'margin_liquidation_price',
];
/** Text `strategy.*` variables. */
export const STRATEGY_TEXT_VARIABLES = ['position_entry_name', 'account_currency'];
//# sourceMappingURL=index.js.map