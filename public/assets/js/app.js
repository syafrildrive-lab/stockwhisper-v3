/* StockWhisper IHSG Heatmap — frontend starter.
   Default data is explicitly simulated. Replace API adapters before using live market data. */
const $ = (id) => document.getElementById(id);
let stocks = [], selectedTicker = "BBCA", activeRange = "1D", chart, candleSeries, volumeSeries;
let watchlist = new Set(JSON.parse(localStorage.getItem("sw_heatmap_watchlist") || "[]"));
let currentCandles = [];

const money = (n) => n >= 1e12 ? `Rp ${(n/1e12).toFixed(2)} T` : n >= 1e9 ? `Rp ${(n/1e9).toFixed(2)} M` : `Rp ${Math.round(n).toLocaleString("id-ID")}`;
const compact = (n) => n >= 1e9 ? `${(n/1e9).toFixed(1)}B` : n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : `${(n/1e3).toFixed(0)}K`;
const price = (n) => Number(n).toLocaleString("id-ID");
const pct = (n) => `${n > 0 ? "+" : ""}${Number(n).toFixed(2)}%`;

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} pada ${url}`);
  return r.json();
}
async function loadMarket() {
  try {
    const [market, list] = await Promise.all([getJSON("/api/market/summary"), getJSON("/api/market/stocks")]);
    stocks = list.stocks || [];
    renderSummary(market);
    populateSectors();
    renderHeatmap();
    $("dataNote").textContent = `${list.mode || "SIMULASI"} · ${list.updatedAt || "waktu tidak tersedia"} · ${list.note || ""}`;
    if (!stocks.some(s => s.ticker === selectedTicker) && stocks.length) selectedTicker = stocks[0].ticker;
    await selectStock(selectedTicker);
  } catch (e) {
    $("dataNote").textContent = `Gagal memuat API: ${e.message}. Jalankan melalui Vercel atau gunakan npm run dev.`;
    $("heatmapGrid").innerHTML = '<div class="empty-state">Data tidak dapat dimuat.</div>';
  }
}
function renderSummary(m) {
  $("ihsgValue").textContent = m.ihsg?.toLocaleString("id-ID") ?? "—";
  $("ihsgChange").textContent = pct(m.changePercent || 0);
  $("ihsgChange").className = (m.changePercent || 0) >= 0 ? "positive" : "negative";
  $("advancers").textContent = m.advancers ?? "—";
  $("decliners").textContent = m.decliners ?? "—";
  $("marketValue").textContent = money(m.marketValue || 0);
}
function populateSectors() {
  const select = $("sectorFilter"), current = select.value;
  const sectors = [...new Set(stocks.map(s => s.sector))].sort();
  select.innerHTML = '<option value="ALL">Semua sektor</option>' + sectors.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("");
  if ([...select.options].some(o => o.value === current)) select.value = current;
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function tileClass(change) {
  if (change >= 2) return "heat-up-strong";
  if (change > 0) return "heat-up";
  if (change <= -2) return "heat-down-strong";
  if (change < 0) return "heat-down";
  return "heat-flat";
}
function renderHeatmap() {
  const q = $("searchInput").value.trim().toLowerCase(), sector = $("sectorFilter").value, sort = $("sortSelect").value;
  let rows = stocks.filter(s => (sector === "ALL" || s.sector === sector) && (!q || s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)));
  rows.sort((a,b) => sort === "changeDesc" ? b.changePercent-a.changePercent : sort === "changeAsc" ? a.changePercent-b.changePercent : sort === "volume" ? b.volume-a.volume : sort === "value" ? b.value-a.value : b.marketCap-a.marketCap);
  $("stockCount").textContent = `${rows.length} saham`;
  $("heatmapGrid").innerHTML = rows.length ? rows.map(s => `
    <button class="stock-tile ${tileClass(s.changePercent)} ${s.ticker===selectedTicker?"selected":""}" data-ticker="${escapeHTML(s.ticker)}" title="${escapeHTML(s.name)} · ${pct(s.changePercent)}">
      <span class="ticker">${escapeHTML(s.ticker)}</span>
      <span class="change">${pct(s.changePercent)}</span>
      <span class="tile-price">${price(s.price)}</span>
    </button>`).join("") : '<div class="empty-state">Tidak ada saham yang cocok.</div>';
  $("heatmapGrid").querySelectorAll(".stock-tile").forEach(btn => btn.addEventListener("click", () => selectStock(btn.dataset.ticker)));
}
async function selectStock(ticker) {
  const s = stocks.find(x => x.ticker === ticker); if (!s) return;
  selectedTicker = ticker; renderHeatmap();
  $("detailTicker").textContent = s.ticker; $("detailName").textContent = s.name;
  $("detailPrice").textContent = price(s.price);
  $("detailChange").textContent = `${pct(s.changePercent)} (${s.change > 0 ? "+" : ""}${price(s.change)})`;
  $("detailChange").className = s.changePercent >= 0 ? "positive" : "negative";
  $("detailVolume").textContent = `${compact(s.volume)} lembar`;
  $("detailValue").textContent = money(s.value);
  $("detailCap").textContent = money(s.marketCap);
  $("detailSector").textContent = s.sector;
  $("watchBtn").textContent = watchlist.has(ticker) ? "★" : "☆";
  $("watchBtn").classList.toggle("saved", watchlist.has(ticker));
  await loadCandles(ticker, activeRange);
}
function makeChart() {
  if (chart || !window.LightweightCharts) return;
  const el = $("chart");
  chart = LightweightCharts.createChart(el, {
    width: el.clientWidth, height: el.clientHeight,
    layout: { background: { color: "#111c28" }, textColor: "#91a2b3", fontSize: 10 },
    grid: { vertLines: { color: "#1c2a37" }, horzLines: { color: "#1c2a37" } },
    rightPriceScale: { borderColor: "#2a3a49" },
    timeScale: { borderColor: "#2a3a49", timeVisible: true, secondsVisible: false },
    crosshair: { mode: LightweightCharts.CrosshairMode.Normal }
  });
  candleSeries = chart.addSeries(LightweightCharts.CandlestickSeries, { upColor: "#22b987", downColor: "#e35d68", borderUpColor: "#22b987", borderDownColor: "#e35d68", wickUpColor: "#22b987", wickDownColor: "#e35d68" });
  volumeSeries = chart.addSeries(LightweightCharts.HistogramSeries, { priceFormat: { type: "volume" }, priceScaleId: "" });
  volumeSeries.priceScale().applyOptions({ scaleMargins: { top: .82, bottom: 0 } });
  new ResizeObserver(() => chart.applyOptions({ width: el.clientWidth, height: el.clientHeight })).observe(el);
}
async function loadCandles(ticker, range) {
  $("chartSubtitle").textContent = `Candlestick · ${range}`;
  $("chartStatus").textContent = "Memuat candle…";
  try {
    const data = await getJSON(`/api/stocks/${encodeURIComponent(ticker)}/ohlcv?range=${range}`);
    makeChart();
    if (!chart) throw new Error("Library chart tidak termuat. Periksa koneksi internet.");
    const candles = data.candles || [];
    currentCandles = candles;
    if (window.renderSMC) renderSMC(candles);
    if (window.renderInd) renderInd(candles);
    candleSeries.setData(candles.map(c => ({ time:c.time, open:c.open, high:c.high, low:c.low, close:c.close })));
    volumeSeries.setData(candles.map(c => ({ time:c.time, value:c.volume, color:c.close >= c.open ? "#22b98766" : "#e35d6866" })));
    chart.timeScale().fitContent();
    $("chartStatus").textContent = `${data.mode || "SIMULASI"} · ${candles.length} candle`;
  } catch(e) { $("chartStatus").textContent = `Chart error: ${e.message}`; }
}
$("searchInput").addEventListener("input", renderHeatmap);
$("sectorFilter").addEventListener("change", renderHeatmap);
$("sortSelect").addEventListener("change", renderHeatmap);
$("refreshBtn").addEventListener("click", loadMarket);
$("timeframes").addEventListener("click", e => {
  const b = e.target.closest("[data-range]"); if (!b) return;
  activeRange = b.dataset.range;
  document.querySelectorAll(".tf").forEach(x => x.classList.toggle("active", x === b));
  loadCandles(selectedTicker, activeRange);
});
$("watchBtn").addEventListener("click", () => {
  if (watchlist.has(selectedTicker)) watchlist.delete(selectedTicker); else watchlist.add(selectedTicker);
  localStorage.setItem("sw_heatmap_watchlist", JSON.stringify([...watchlist]));
  $("watchBtn").textContent = watchlist.has(selectedTicker) ? "★" : "☆";
  $("watchBtn").classList.toggle("saved", watchlist.has(selectedTicker));
});
$("fullscreenBtn").addEventListener("click", async () => {
  const el = $("chart");
  if (!document.fullscreenElement) await el.requestFullscreen?.(); else await document.exitFullscreen?.();
  setTimeout(() => chart?.applyOptions({width:el.clientWidth,height:el.clientHeight}),100);
});
$("openAnalysisBtn").addEventListener("click", () => {
  alert(`Integrasi halaman analisis ${selectedTicker} disiapkan untuk tahap integrasi dengan StockWhisper utama.`);
});
loadMarket();
