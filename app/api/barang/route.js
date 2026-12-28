export const dynamic = "force-dynamic";

export async function GET(req) {
  const u = new URL(req.url);
  const tk = (u.searchParams.get("tk") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const p1 = u.searchParams.get("p1");
  const p2 = u.searchParams.get("p2");
  if (!tk || !p1 || !p2) return Response.json({ error: "parameter kurang" }, { status: 400 });
  const sym = tk + ".JK";
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const r = await fetch(
        `https://${host}/v8/finance/chart/${sym}?period1=${p1}&period2=${p2}&interval=1d&includePrePost=false`,
        { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" }
      );
      if (!r.ok) continue;
      const j = await r.json();
      if (j?.chart?.result?.[0]?.timestamp) return Response.json(j);
    } catch (e) {}
  }
  return Response.json({ error: "Yahoo tidak menjawab" }, { status: 502 });
}
