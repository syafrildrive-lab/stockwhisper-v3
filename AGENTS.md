## Agent Reach
- Untuk cari/baca internet pakai CLI `agent-reach`, contoh:
    - `agent-reach web search "<query>" --limit 5`
    - `agent-reach web read <url>`
    - `agent-reach channels` untuk lihat channel yang tersedia
- Channel tanpa login saja: web, github, youtube. Channel yang butuh login (twitter, reddit, instagram, facebook) jangan dipakai.
- Output-nya JSON, ringkas hasilnya, jangan tempel mentah-mentah.
- Kalau agent-reach kena rate limit, langsung pakai websearch bawaan, jangan berhenti, jangan sleep, jangan tanya dulu.
- Satu ticker maksimal 1 search agent-reach, query-nya digabung.
