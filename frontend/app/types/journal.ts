/* ── Backend response shapes ── */

export interface BackendProducer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  expertise: string[];
  experience: string;
  learned_from: string[];
  learned_other: string;
  bio: string;
  created_at: string | null;
}

export interface BackendJournalEntry {
  id: number;
  producer_id: string;
  product_name: string;
  day: number | null;
  raw_note: string;
  generated_story: string;
  emotions: string[];
  challenge: string;
  challenge_impact: string;
  photo_path: string;
  created_at: string | null;
}

/* ── Frontend display shapes (JournalBook) ── */

export interface DiaryEntry {
  day: number;
  image: string;
  note: string;
  story: string;
  emotions: string[];
  challenge: string;
  challengeImpact: string;
}

export interface JournalData {
  productName: string;
  productMeaning: string;
  artisan: {
    name: string;
    location: string;
  };
  estimatedDelivery: string;
  diary: DiaryEntry[];
}

/* ── Story generation ── */

export interface StoryRequest {
  note: string;
  artisan_id: string;
  product_name: string;
  day: number | null;
  challenge: string;
  challenge_impact: string;
}

export interface StoryResponse {
  story: string;
  emotions: string[];
}
