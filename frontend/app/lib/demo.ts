// Sample data for demo mode, built from the demo journal that ships with JournalBook.
import { DEMO_DATA } from "../components/JournalBook";
import type { BackendJournalEntry, BackendProducer } from "../types/journal";

export const DEMO_PRODUCER_ID = "elif_korkmaz";

const firstDay = DEMO_DATA.diary[0];

export const DEMO_PRODUCER: BackendProducer = {
  id: DEMO_PRODUCER_ID,
  name: DEMO_DATA.artisan.name,
  email: "",
  phone: "",
  city: DEMO_DATA.artisan.location,
  expertise: ["Takı & Kolye"],
  experience: "",
  learned_from: [],
  learned_other: "",
  bio: DEMO_DATA.productMeaning,
  created_at: null,
};

export const DEMO_ENTRIES: BackendJournalEntry[] = DEMO_DATA.diary.map((entry, index) => ({
  id: index + 1,
  producer_id: DEMO_PRODUCER_ID,
  product_name: DEMO_DATA.productName,
  day: entry.day,
  raw_note: entry.note,
  generated_story: entry.story,
  emotions: entry.emotions,
  challenge: entry.challenge,
  challenge_impact: entry.challengeImpact,
  photo_path: entry.image,
  created_at: null,
}));

export const DEMO_CHAT: { from: "user" | "bot"; text: string }[] = [
  { from: "bot", text: "Merhaba! Ben Lumina AI, senin dijital asistanın.\n\nSana nasıl yardımcı olabilirim?" },
  { from: "user", text: "Yeni ürün" },
  { from: "bot", text: "Harika! Ürününün adı ne?" },
  { from: "user", text: DEMO_DATA.productName },
  { from: "bot", text: "Not aldım. Bugün ne yaptığını kısaca anlatır mısın?" },
  { from: "user", text: firstDay.note },
  { from: "bot", text: `Notundan şu hikayeyi hazırladım:\n\n${firstDay.story}\n\nOnaylıyor musun?` },
  { from: "user", text: "Evet" },
  { from: "bot", text: "Kaydettim. Ürün bitince bana haber ver." },
  { from: "user", text: "Ürünüm tamamlandı" },
  { from: "bot", text: `Tebrikler! ${DEMO_DATA.productName} için üretim hikayesi tamamlandı.` },
];

export const DEMO_EMAIL = {
  productName: DEMO_DATA.productName,
  producerName: DEMO_DATA.artisan.name,
  summary: DEMO_DATA.productMeaning,
  excerpt: firstDay.story,
  emotions: firstDay.emotions,
  firstDay: firstDay.day,
};
