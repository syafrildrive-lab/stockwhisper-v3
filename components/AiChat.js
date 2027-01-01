"use client";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui";

export default function AiChat() {
  const [status, setStatus] = useState("cek");
  const [pin, setPin] = useState("");
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [models, setModels] = useState([]);
  const [model, setModel] = useState("");
  const [pesan, setPesan] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const logRef = useRef(null);

  async function muatModel() {
    const r = await fetch("/api/ai/models", { cache: "no-store" });
    if (r.status === 401) {
      setStatus("kunci");
      return false;
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Gagal memuat daftar model.");
    const list = Array.isArray(j.models) ? j.models : [];
    setModels(list);
    setModel((lama) => (lama && list.some((m) => m.id === lama) ? lama : list[0]?.id || ""));
    setStatus("buka");
    return true;
  }

  useEffect(() => {
    muatModel().catch((e) => {
      setStatus("kunci");
      setUnlockError(e.message || "Gagal memeriksa sesi.");
    });
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [pesan, loading]);

  async function unlock(e) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      setUnlockError("PIN harus 6 digit angka.");
      return;
    }
    setUnlockLoading(true);
    setUnlockError("");
    try {
      const r = await fetch("/api/ai/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setUnlockError(j.error || "PIN salah.");
        setPin("");
        return;
      }
      setPin("");
      await muatModel();
    } catch {
      setUnlockError("Gagal menghubungi server. Coba lagi.");
    } finally {
      setUnlockLoading(false);
    }
  }

  async function kirim(e) {
    e?.preventDefault();
    const teks = input.trim();
    if (!teks || loading) return;
    if (!model) {
      setError("Pilih model dulu.");
      return;
    }
    const berikut = [...pesan, { role: "user", content: teks }];
    setPesan(berikut);
    setInput("");
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages: berikut }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) {
        setPesan([]);
        setStatus("kunci");
        setUnlockError("Sesi berakhir. Masukkan PIN lagi.");
        return;
      }
      if (!r.ok) throw new Error(j.error || "Gagal mendapatkan jawaban.");
      setPesan((p) => [...p, { role: "assistant", content: j.message.content }]);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  if (status === "cek") {
    return (
      <section className="panel aipanel aichat">
        <div className="phead">
          <h2>AI Chat</h2>
          <span>Khusus PIN</span>
        </div>
        <div className="sk2" aria-hidden="true">
          <Skeleton h={40} />
          <Skeleton w="92%" h={120} />
          <Skeleton h={44} />
        </div>
      </section>
    );
  }

  if (status === "kunci") {
    return (
      <section className="panel aipanel aichat">
        <div className="phead">
          <h2>AI Chat</h2>
          <span>Khusus PIN</span>
        </div>
        <form className="aiunlock" onSubmit={unlock}>
          <label htmlFor="ai-pin">Masukkan PIN 6 digit</label>
          <input
            id="ai-pin"
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="••••••"
            aria-invalid={unlockError ? "true" : undefined}
            autoFocus
          />
          <button className="btnind" type="submit" disabled={unlockLoading || pin.length !== 6}>
            {unlockLoading ? "Memeriksa..." : "Buka"}
          </button>
          {unlockError && (
            <p className="aierror" role="alert">
              {unlockError}
            </p>
          )}
        </form>
      </section>
    );
  }

  const free = models.filter((m) => m.provider === "openrouter");
  const gateway = models.filter((m) => m.provider === "gateway");

  return (
    <section className="panel aipanel aichat">
      <div className="phead">
        <h2>AI Chat</h2>
        <span>{models.length ? models.length + " model" : "Model belum tersedia"}</span>
      </div>
      <div className="aichattop">
        <label htmlFor="ai-model">Model</label>
        <select
          id="ai-model"
          value={model}
          onChange={(e) => {
            setModel(e.target.value);
            setError("");
          }}
          disabled={!models.length || loading}
        >
          {!models.length && <option value="">Tidak ada model tersedia</option>}
          {free.length > 0 && (
            <optgroup label="OpenRouter Free">
              {free.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} · {m.nama}
                </option>
              ))}
            </optgroup>
          )}
          {gateway.length > 0 && (
            <optgroup label="Gateway">
              {gateway.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} · {m.nama}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>
      <div className="aichatlog" ref={logRef} aria-live="polite">
        {!pesan.length && !loading && (
          <p className="kosong">Tanya apa saja. Riwayat chat tidak disimpan.</p>
        )}
        {pesan.map((m, i) => (
          <div key={i} className={"aimsg " + (m.role === "user" ? "user" : "bot")}>
            <b>{m.role === "user" ? "Kamu" : "AI"}</b>
            <p>{m.content}</p>
          </div>
        ))}
        {loading && (
          <div className="aimsg bot">
            <b>AI</b>
            <p className="aimengetik">Sedang menjawab...</p>
          </div>
        )}
      </div>
      {error && (
        <p className="aierror" role="alert">
          {error}
        </p>
      )}
      <form className="aichatform" onSubmit={kirim}>
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Tulis pesan..."
          aria-label="Pesan"
          disabled={loading}
        />
        <button className="btnind" type="submit" disabled={loading || !input.trim() || !model}>
          {loading ? "Mengirim..." : "Kirim"}
        </button>
      </form>
    </section>
  );
}
