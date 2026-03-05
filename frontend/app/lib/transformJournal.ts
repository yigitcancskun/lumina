import type { BackendProducer, BackendJournalEntry, JournalData, DiaryEntry } from "../types/journal";

const DEFAULT_IMAGES = [
  "/urun_yapim_sureci_fotosu.png",
  "/urun_yapim_sureci_fotosu_2.png",
  "/urun_yapim_sureci_fotosu_panda.png",
  "/urun_bitmis_hali.png",
];

export function transformToJournalData(
  producer: BackendProducer,
  entries: BackendJournalEntry[],
): JournalData {
  const productName = entries[0]?.product_name || "Yapım Günlüğü";

  const diary: DiaryEntry[] = entries.map((entry, index) => ({
    day: entry.day ?? index + 1,
    image: DEFAULT_IMAGES[index % DEFAULT_IMAGES.length],
    note: entry.raw_note,
    story: entry.generated_story,
  }));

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
