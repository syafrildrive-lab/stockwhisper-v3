export async function GET() {
  const body = {
    filter: [{ left: "type", operation: "equal", right: "stock" }],
    options: { lang: "en" }, markets: ["indonesia"],
    symbols: { query: { types: [] }, tickers: [] },
    columns: ["name","description","sector","close","change_abs","change","volume","market_cap_basic"],
    sort: { sortBy: "market_cap_basic", sortOrder: "desc" },
    range: [0, 200],
  };
  const r = await fetch("https://scanner.tradingview.com/indonesia/scan", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), next: { revalidate: 60 },
  });
  if (!r.ok) return Response.json({ mode: "LIVE", stocks: [] }, { status: 502 });
  const j = await r.json();
  const stocks = (j.data || []).map((x) => {
    const d = x.d;
    return { ticker: d[0], name: d[1], sector: d[2] || "Lainnya", price: d[3],
      change: d[4], changePercent: d[5], volume: d[6] || 0,
      value: (d[3] || 0) * (d[6] || 0), marketCap: d[7] || 0 };
  }).filter((s) => s.price > 0 && s.marketCap > 0);
  return Response.json({ mode: "LIVE", updatedAt: new Date().toISOString(), stocks });
}
