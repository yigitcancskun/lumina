import type {
  BackendProducer,
  BackendJournalEntry,
  StoryRequest,
  StoryResponse,
} from "../types/journal";

const API_BASE = "http://localhost:8000";

export async function fetchProducer(producerId: string): Promise<BackendProducer> {
  const res = await fetch(`${API_BASE}/producers/${producerId}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Üretici bulunamadı");
    throw new Error(`API hatası: ${res.status}`);
  }
  return res.json();
}

export async function fetchJournalEntries(producerId: string): Promise<BackendJournalEntry[]> {
  const res = await fetch(`${API_BASE}/producers/${producerId}/journal`);
  if (!res.ok) throw new Error(`API hatası: ${res.status}`);
  return res.json();
}

export async function fetchProducers(): Promise<{ id: string; name: string; city: string; expertise: string[] }[]> {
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
