const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";
export const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";
export const GATEWAY_CHAT_URL = "https://ai-gateway.vercel.sh/v1/chat/completions";

const CACHE_MS = 60 * 60 * 1000;
const MAKS_FREE = 15;

export const GATEWAY_MODELS = [
  { id: "openai/gpt-4o-mini", nama: "GPT-4o mini", provider: "gateway", label: "Gateway" },
  { id: "openai/gpt-4.1-nano", nama: "GPT-4.1 nano", provider: "gateway", label: "Gateway" },
  { id: "meta/llama-3.3-70b", nama: "Llama 3.3 70B", provider: "gateway", label: "Gateway" },
];

let cache = { exp: 0, models: null };
let pending = null;

function nol(v) {
  if (v === undefined || v === null || v === "") return false;
  return Number(v) === 0;
}

async function ambilOpenRouterFree() {
  const r = await fetch(OPENROUTER_MODELS_URL, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!r.ok) throw new Error("OpenRouter models " + r.status);
  const j = await r.json();
  const data = Array.isArray(j?.data) ? j.data : [];
  return data
    .filter(
      (m) =>
        typeof m?.id === "string" &&
        m.id.endsWith(":free") &&
        nol(m?.pricing?.prompt) &&
        nol(m?.pricing?.completion)
    )
    .slice(0, MAKS_FREE)
    .map((m) => ({
      id: m.id,
      nama: m.name || m.id,
      provider: "openrouter",
      label: "OpenRouter Free",
    }));
}

export async function getOpenRouterFree() {
  if (cache.models && cache.exp > Date.now()) return cache.models;
  if (!pending) {
    pending = ambilOpenRouterFree()
      .then((models) => {
        cache = { exp: Date.now() + CACHE_MS, models };
        return models;
      })
      .catch(() => (cache.models ? cache.models : []))
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export async function getSemuaModel() {
  const free = await getOpenRouterFree();
  return [...free, ...GATEWAY_MODELS];
}

export async function cariModel(id) {
  if (typeof id !== "string" || !id) return null;
  const semua = await getSemuaModel();
  const model = semua.find((m) => m.id === id);
  if (!model) return null;
  if (model.provider === "openrouter" && !model.id.endsWith(":free")) return null;
  return model;
}
