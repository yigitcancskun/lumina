import type {
  BackendProducer,
  BackendJournalEntry,
  StoryRequest,
  StoryResponse,
} from "../types/journal";

import { DEMO_ENTRIES, DEMO_PRODUCER, DEMO_PRODUCER_ID } from "./demo";
import { isDemo } from "./isDemo";

const envApiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const API_BASE = (envApiBase && envApiBase.length > 0
  ? envApiBase
  : "http://localhost:8000"
).replace(/\/+$/, "");

export async function fetchProducer(producerId: string): Promise<BackendProducer> {
  if (isDemo) {
    if (producerId !== DEMO_PRODUCER_ID) throw new Error("Üretici bulunamadı");
    return DEMO_PRODUCER;
  }
  const res = await fetch(`${API_BASE}/producers/${producerId}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Üretici bulunamadı");
    throw new Error(`API hatası: ${res.status}`);
  }
  return res.json();
}

export async function fetchJournalEntries(producerId: string): Promise<BackendJournalEntry[]> {
  if (isDemo) return producerId === DEMO_PRODUCER_ID ? DEMO_ENTRIES : [];
  const res = await fetch(`${API_BASE}/producers/${producerId}/journal`);
  if (!res.ok) throw new Error(`API hatası: ${res.status}`);
  return res.json();
}

export async function fetchProducers(): Promise<{ id: string; name: string; city: string; expertise: string[] }[]> {
  if (isDemo) return [DEMO_PRODUCER];
  const res = await fetch(`${API_BASE}/producers`);
  if (!res.ok) throw new Error(`API hatası: ${res.status}`);
  return res.json();
}

export async function generateStory(req: StoryRequest): Promise<StoryResponse> {
  const res = await fetch(`${API_BASE}/generate-story`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `API hatası: ${res.status}`);
  }
  return res.json();
}
