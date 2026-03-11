import type { BackendProducer, BackendJournalEntry, JournalData, DiaryEntry } from "../types/journal";

const DEFAULT_IMAGES = [
  "/urun_yapim_sureci_fotosu.png",
  "/urun_yapim_sureci_fotosu_2.png",
  "/urun_yapim_sureci_fotosu_panda.png",
];

const FINAL_PRODUCT_IMAGE = "/urun_bitmis_hali.png";
const envApiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const API_BASE = (envApiBase && envApiBase.length > 0 ? envApiBase : "http://localhost:8000").replace(/\/+$/, "");

function resolvePhotoPath(photoPath: string | null | undefined): string {
  const raw = (photoPath || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

  const normalized = raw.replace(/\\/g, "/");
  if (normalized.startsWith("/uploads/")) return `${API_BASE}${normalized}`;
  if (normalized.startsWith("uploads/")) return `${API_BASE}/${normalized}`;

  return normalized.startsWith("/") ? normalized : `/${normalized}`;
}

export function transformToJournalData(
  producer: BackendProducer,
  entries: BackendJournalEntry[],
): JournalData {
  const byCreated = [...entries].sort((a, b) => {
    const aTs = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bTs = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (aTs !== bTs) return aTs - bTs;
    return a.id - b.id;
  });

  const latestEntry = byCreated[byCreated.length - 1];
  const productName = latestEntry?.product_name?.trim() || "Yapım Günlüğü";
  const scopedEntries = productName
    ? byCreated.filter((entry) => (entry.product_name || "").trim() === productName)
    : byCreated;
  const orderedEntries = [...scopedEntries].sort((a, b) => {
    const aDay = a.day ?? Number.MAX_SAFE_INTEGER;
    const bDay = b.day ?? Number.MAX_SAFE_INTEGER;
    if (aDay !== bDay) return aDay - bDay;
    return a.id - b.id;
  });

  const diary: DiaryEntry[] = orderedEntries.map((entry, index) => {
    const resolvedPhoto = resolvePhotoPath(entry.photo_path);
    const fallbackImage = index === orderedEntries.length - 1
      ? FINAL_PRODUCT_IMAGE
      : DEFAULT_IMAGES[index % DEFAULT_IMAGES.length];

    return {
      day: entry.day ?? index + 1,
      image: resolvedPhoto || fallbackImage,
      note: entry.raw_note,
      story: entry.generated_story,
      emotions: entry.emotions ?? [],
      challenge: entry.challenge ?? "",
      challengeImpact: entry.challenge_impact ?? "",
    };
  });

  return {
    productName,
    productMeaning: producer.bio || "",
    artisan: {
      name: producer.name,
      location: producer.city,
    },
    estimatedDelivery: "",
    diary,
  };
}

