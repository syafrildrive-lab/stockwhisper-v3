export async function GET() {
  let ihsg = 0, changePercent = 0;
  try {
    const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/%5EJKSE?range=5d&interval=1d",
      { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 60 } });
    const m = (await r.json())?.chart?.result?.[0]?.meta;
    ihsg = m?.regularMarketPrice || 0;
    const prev = m?.chartPreviousClose || m?.previousClose || 0;
    if (ihsg && prev) changePercent = ((ihsg - prev) / prev) * 100;
  } catch (e) {}
  let advancers = 0, decliners = 0, marketValue = 0;
  try {
    const body = {
      filter: [{ left: "type", operation: "equal", right: "stock" }],
      options: { lang: "en" }, markets: ["indonesia"],
      symbols: { query: { types: [] }, tickers: [] },
      columns: ["close", "change", "volume"],
      sort: { sortBy: "volume", sortOrder: "desc" }, range: [0, 1000],
    };
    const r = await fetch("https://scanner.tradingview.com/indonesia/scan", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), next: { revalidate: 60 },
    });
    const j = await r.json();
    (j.data || []).forEach((x) => {
      const d = x.d;
      if (d[1] > 0) advancers++; else if (d[1] < 0) decliners++;
      marketValue += (d[0] || 0) * (d[2] || 0);
    });
  } catch (e) {}
  return Response.json({ mode: "LIVE", ihsg, changePercent, advancers, decliners, marketValue,
    updatedAt: new Date().toISOString() });
}
