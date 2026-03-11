# ABOUTPROJECT.md — Lumina Proje Dokumantasyonu

> Bu dosya, projedeki **her dosyanin ne oldugunu, ne yaptigini ve birbirleriyle nasil haberlestigini** cok detayli sekilde aciklar.

---

## 1. Proje Ozeti

**Lumina** ("Made For You"), Turkiye'deki kadin zanaatkarlari dijital dunyayla bulusturan bir platformdur. Zanaatkarlar uretim sureclerini gunluk notlari ve fotograflarla kaydeder; bir **RAG (Retrieval-Augmented Generation) pipeline** bu ham notlari siirsel, duygusal Turkce hikaye paragrafina donusturur. Alicilar, urunun arkasindaki insani hikayeyi kesfeder.

**Temel Ozellikler:**
- AI ile hikaye uretimi (LangChain + GPT pipeline)
- Duygu analizi (her hikayeden otomatik duygu etiketleri)
- WhatsApp uzerinden gunluk girisi (Twilio entegrasyonu)
- Aliciya e-posta ile hikaye linki gonderme (Resend API)
- Scroll-driven video deneyimi (320 karelik canvas animasyon)
- Interaktif sayfa-cevirme kitabi (react-pageflip)
- Palmer-tarz suruklenir urun galerisi (floating canvas)
- Cok asamali onboarding wizard'i

**Teknik Stack:**
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Framer Motion, react-pageflip, lucide-react
- **Backend:** FastAPI (Python), SQLAlchemy ORM, SQLite, ChromaDB, LangChain, OpenAI API
- **Entegrasyonlar:** Twilio (WhatsApp), Resend (E-posta), OpenAI Whisper (ses transkripsiyonu)
- **Port:** Frontend `localhost:1881`, Backend `localhost:8000`

**Kurucu:** Yigit

---

## 2. Dizin Yapisi

```
mega-proje-2/
├── .gitignore                  # Git ignore kurallari
├── AGENTS.md                   # Agent/gelistirme gecmisi ve notlar
├── ABOUTPROJECT.md             # Bu dosya
├── gitignore.md                # Gitignore ile ilgili notlar
├── journal.db                  # Kok dizindeki SQLite DB (kullanilmiyor, asil backend/ icinde)
│
├── .claude/                    # Claude Code yapilandirmasi
│   ├── launch.json
│   └── settings.local.json
│
├── AGENTS-INFO-FILE/           # Proje dokumanlari ve videolar
│   ├── Kayit 2.mp4
│   ├── Kayit 2026-03-03 225021.mp4
│   └── MadeForYou_Proje_Dokumani_v2.docx
│
├── backend/                    # Python FastAPI backend
│   ├── .env                    # API anahtarlari (OPENAI, TWILIO, RESEND)
│   ├── main.py                 # FastAPI uygulamasi ve endpoint'ler
│   ├── database.py             # SQLAlchemy ORM modelleri
│   ├── rag_engine.py           # ChromaDB + LangChain RAG pipeline
│   ├── seed_data.py            # Ornek zanaakar profilleri ve not→hikaye ciftleri
│   ├── email_service.py        # Resend API ile e-posta gonderimi
│   ├── create_template.py      # Twilio WhatsApp template olusturma scripti
│   ├── whatsapp_handler.py     # WhatsApp webhook router (Twilio)
│   ├── whatsapp_state.py       # WhatsApp konusma durum makinesi
│   ├── whatsapp_utils.py       # Telefon normalizasyonu, mesaj gonderimi, medya indirme
│   ├── requirements.txt        # Python bagimliliklari
│   ├── test2.json              # Test verisi
│   ├── test3.json              # Test verisi
│   ├── test_rag_engine_prompt.py   # RAG prompt testi
│   ├── test_whatsapp_flow.py       # WhatsApp akis testi
│   ├── journal.db              # SQLite veritabani (git disi)
│   ├── chroma_db/              # ChromaDB vektor deposu (git disi)
│   └── uploads/                # WhatsApp'tan gelen fotograflar
│       └── elif_korkmaz/       # Uretici bazli klasorler
│
├── frontend/                   # Next.js frontend
│   ├── package.json            # Paket yapilandirmasi (port: 1881)
│   ├── tsconfig.json           # TypeScript yapilandirmasi
│   ├── next.config.ts          # Next.js yapilandirmasi
│   ├── eslint.config.mjs       # ESLint yapilandirmasi
│   │
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout (fontlar, metadata, favicon)
│   │   ├── page.tsx            # Ana sayfa (Landing Page)
│   │   ├── globals.css         # Global CSS (reset, animasyonlar, tema)
│   │   │
│   │   ├── auth/
│   │   │   └── page.tsx        # Kayit Ol / Giris Yap sayfasi
│   │   │
│   │   ├── components/
│   │   │   ├── Hero.tsx        # Scroll-driven video canvas biliseni
│   │   │   └── JournalBook.tsx # Interaktif sayfa-cevirme kitabi
│   │   │
│   │   ├── demo/
│   │   │   └── page.tsx        # Scroll video demo sayfasi
│   │   │
│   │   ├── discover/
│   │   │   ├── page.tsx        # Urun galerisi (floating canvas)
│   │   │   └── product/
│   │   │       └── page.tsx    # Urun detay + JournalBook
│   │   │
│   │   ├── journal/
│   │   │   ├── page.tsx        # Uretici listesi + demo gunluk
│   │   │   └── [producerId]/
│   │   │       ├── page.tsx    # Uretici gunlugu (dinamik route)
│   │   │       └── new/
│   │   │           └── page.tsx # Yeni hikaye olusturma formu
│   │   │
│   │   ├── lib/
│   │   │   ├── api.ts          # Backend API helper fonksiyonlari
│   │   │   └── transformJournal.ts  # Backend veri → JournalBook donusturucusu
│   │   │
│   │   ├── onboarding/
│   │   │   └── page.tsx        # Uretici onboarding wizard
│   │   │
│   │   ├── story/
│   │   │   └── [token]/
│   │   │       └── page.tsx    # Alici hikaye sayfasi (token bazli)
│   │   │
│   │   └── types/
│   │       └── journal.ts      # TypeScript interface tanimlari
│   │
│   └── public/                 # Statik dosyalar
│       ├── Lumina.png          # Ana logo
│       ├── madeforyou-icon-*.png   # Farkli boyutlarda ikonlar
│       ├── madeforyouyazililogo.png # Yazili logo
│       ├── urun1.png           # Urun gorseli (seffaf PNG)
│       ├── urun_bitmis_hali.png    # Bitmis urun fotosu
│       ├── urun_yapim_sureci_fotosu*.png # Yapim sureci fotolari
│       ├── pexels-*.jpg        # Hero floating kart fotolari
│       ├── main.mp4            # Kaynak video (scroll icin)
│       ├── frames/             # 320 adet video karesi (frame_0001.jpg - frame_0320.jpg)
│       └── *.svg               # Next.js varsayilan SVG'ler
```

---

## 3. Backend Dosyalari — Detayli Aciklama

### 3.1 `backend/main.py` — FastAPI Uygulamasi

**Amac:** Projenin HTTP API sunucusu. Frontend, WhatsApp ve dis servislerle haberlesmenin tek giris noktasi.

**Pydantic Modelleri:**
- `StoryRequest`: Hikaye uretim istegi (`note`, `artisan_id`, `product_name`, `day`, `challenge`, `challenge_impact`)
- `StoryResponse`: Uretilen hikaye + duygu etiketleri
- `ProducerOnboarding`: Uretici kayit verisi (isim, email, telefon, sehir, uzmanlik, 8 kisilik sorusu)
- `ConsumerOnboarding`: Tuketici kayit verisi (ilgi alanlari, tercihler)

**Lifespan (Baslatma):**
- `init_db()` ile SQLite tablolari olusturulur
- `seed_database()` ile ChromaDB ornek verilerle doldurulur

**Endpoint'ler:**

| Endpoint | Metod | Aciklama |
|---|---|---|
| `/health` | GET | Saglik kontrolu → `{"status":"ok"}` |
| `/onboarding/producer` | POST | Uretici kaydeder → SQLite + ChromaDB + WhatsApp hosgeldin mesaji |
| `/onboarding/consumer` | POST | Tuketici kaydeder → SQLite |
| `/producers` | GET | Tum ureticileri listeler (id, name, city, expertise) |
| `/producers/{id}` | GET | Uretici detayi (tum alanlar) |
| `/producers/{id}/journal` | GET | Ureticinin gunluk girdilerini gune gore siralar |
| `/generate-story` | POST | Ham not → siirsel hikaye + duygu analizi + SQLite + ChromaDB |
| `/analyze-emotions` | POST | Mevcut bir entry icin duygu analizi calistir |
| `/story/{token}` | GET | Alici tokeni ile urun + gunluk verisini dondurur |
| `/seed` | POST | ChromaDB'yi sifirdan doldurur (gelistirme) |
| `/whatsapp/webhook` | POST | WhatsApp mesajlarini alir (Twilio webhook) |
| `/whatsapp/health` | GET | WhatsApp entegrasyon sagligi |
| `/whatsapp/debug/{phone}` | GET | Telefon numarasina gore uretici ve durum sorgulama |

**CORS:** `localhost:1881`, `127.0.0.1:1881` + ngrok (dev modunda)

**WhatsApp Entegrasyon Akisi:**
1. Uretici onboarding tamamlandiginda telefon `phone_e164` formatina normalizlenir
2. `send_welcome_template()` ile WhatsApp hosgeldin mesaji gonderilir (fire-and-forget)
3. WhatsApp router `main.py`'a mount edilir

---

### 3.2 `backend/database.py` — Veritabani Modelleri

**Amac:** SQLAlchemy ORM ile SQLite veritabani yonetimi.

**Engine:** `sqlite:///journal.db`, synchroous (SQLite lokal, async gerekmiyor)

**Tablolar:**

1. **`producers`** — Uretici profilleri
   - `id` (String, PK): Slug formatinda (`elif_korkmaz`)
   - `name`, `email`, `phone`, `phone_e164`, `city`: Iletisim bilgileri
   - `expertise` (JSON Text): Uzmanlik alanlari listesi
   - `experience`, `learned_from` (JSON), `learned_other`: Deneyim bilgileri
   - `q_ilk_goster`, `q_satmak_zor`, `q_hazir_anla`, `q_yillarca_sakla`, `q_kimin_icin`: Kisilik sorulari (eski)
   - `q_baslatan_an`, `q_uretmeyen_gun`, `q_eller_bilir`: Kisilik sorulari (aktif)
   - `bio`, `created_at`

2. **`consumers`** — Tuketici profilleri
   - `id` (UUID, PK): Otomatik UUID
   - `interests`, `gift_priority`, `what_influences`, `buy_for` (hepsi JSON Text)
   - `style_pref`, `created_at`

3. **`journal_entries`** — Gunluk girdileri
   - `id` (Integer, autoincrement, PK)
   - `producer_id` (FK → producers): Hangi ureticiye ait
   - `product_name`: Urun adi
   - `day`: Gunluk gun numarasi
   - `raw_note`: Zanaatkarin ham notu
   - `generated_story`: AI tarafindan uretilen siirsel hikaye
   - `emotions` (JSON Text): Duygu etiketleri listesi
   - `challenge`: Zorluk notu
   - `challenge_impact`: Zorlugun etkisi
   - `photo_path`: Yerel fotograf yolu
   - `source`: "web" veya "whatsapp"
   - `created_at`

4. **`conversation_states`** — WhatsApp konusma durumlari
   - `phone_e164` (PK): Telefon numarasi
   - `producer_id` (FK): Bagli uretici
   - `state`: Durum makinesi ("idle", "awaiting_product_name", "diary_active", "awaiting_story_confirmation")
   - `current_product_name`: Aktif urun adi
   - `current_day`: Kacinci gun
   - `pending_entry` (JSON): Onay bekleyen hikaye
   - `updated_at`

5. **`products`** — Urunler
   - `id` (Integer, PK)
   - `producer_id` (FK): Uretici
   - `name`: Urun adi
   - `status`: "in_progress" veya "completed"
   - `created_at`, `completed_at`

6. **`buyer_tokens`** — Alici hikaye tokenleri
   - `token` (String, PK): `secrets.token_urlsafe(16)` ile uretilen benzersiz token
   - `product_id` (FK), `producer_id` (FK)
   - `buyer_email`, `buyer_name`, `created_at`

**Yardimci Fonksiyonlar:**
- `make_producer_id(name)`: Turkce karakterleri (cgiosu) cevirip slug uretir
- `init_db()`: Tablolari olusturur + `_migrate_db()` ile eksik sutunlari ekler
- `get_session()`: Yeni DB oturumu dondurur

---

### 3.3 `backend/rag_engine.py` — RAG Pipeline

**Amac:** Zanaatkarin ham, kisa, bozuk notlarini ChromaDB'den alinan baglam ile siirsel gunluk paragrafina donusturur.

**Bilesenler:**

- **ChromaDB:** `PersistentClient(path="./chroma_db")`, `artisan_contexts` koleksiyonu, cosine benzerlik
- **Embedding:** `OpenAIEmbeddings(model="text-embedding-3-large")`
- **LLM (hikaye):** `ChatOpenAI(model="gpt-5.4", temperature=0.8)`
- **LLM (duygu):** `ChatOpenAI(model="gpt-4o-mini", temperature=0.3)`
- **LLM (siniflandirma):** `ChatOpenAI(model="gpt-4o-mini", temperature=0)`
- **LLM (chatbot):** `ChatOpenAI(model="gpt-4o-mini", temperature=0.7)`

**Prompt Sistemi:**
- **Hikaye uretimi:** Turkce sistem prompt'u: "Sen bir zanaatkarin gunluk defterini yazan edebiyatcisin." Kurallar: 3-4 cumle, birinci tekil sahis, somut detaylari koru, yapay olma. LCEL zinciri: `RunnablePassthrough → Prompt → LLM → StrOutputParser`
- **Duygu analizi:** 2-3 Turkce duygu etiketi uretir (sabir, tutku, huzur vb.)
- **Mesaj siniflandirma:** WhatsApp mesajini "diary" (uretim ile ilgili) veya "empathy" (kisisel) olarak siniflandirir
- **Empati cevabi:** Uretim disi mesajlara sicak, destekleyici 1-2 cumle cevap uretir
- **RAG chatbot:** Genel WhatsApp asistani — uretici baglami ve durum bilgisi ile anlamli cevaplar uretir

**Ana Fonksiyonlar:**
- `seed_database(force)`: ChromaDB'yi ornek verilerle doldurur
- `generate_story(note, artisan_id, product_name)`: RAG ile hikaye uretir
- `analyze_emotions(story)`: Hikayeden duygu etiketleri cikarir
- `classify_message(message)`: Mesaj turunu belirler (diary/empathy)
- `generate_empathy_response(message, name)`: Empati cevabi uretir
- `chat_with_producer(...)`: RAG tabanli chatbot cevabi
- `add_producer_context(producer_id, data)`: Onboarding verisini ChromaDB'ye ekler (profil + kisilik)
- `add_journal_to_chromadb(...)`: Uretilen hikayeyi geri besleme olarak ChromaDB'ye ekler

---

### 3.4 `backend/seed_data.py` — Ornek Zanaakar Verileri

**Amac:** ChromaDB'nin ilk doldurulmasi icin 3 zanaakar profili ve 12 ornek not→hikaye cifti saglar.

**Profiller:**

| Zanaakar | Sehir | Alan | Yazi Tarzi |
|---|---|---|---|
| Elif Korkmaz | Istanbul | Taki & Kolye | Sicak, samimi, doga metaforlari |
| Ayse Demir | Gaziantep | Seramik & Comlek | Sade, guclu, dogrudan, Anadolu |
| Zeynep Yilmaz | Bursa | Dokuma & Tekstil | Sabirl, ritimli, geleneksel, bilge |

Her profil `artisan_id`, `name`, `location`, `craft_type`, `voice_description`, `style_keywords` ve 3-5 `examples[]` (not→hikaye ciftleri) icerir.

`get_seed_documents()`: Profilleri duz dokumanlara cevirir → her profil 1 profil dokumani + N ornek dokumani uretir. Toplam ~15 ChromaDB dokumani.

---

### 3.5 `backend/email_service.py` — E-posta Servisi

**Amac:** Urun tamamlandiginda aliciya hikaye linki gondermek icin Resend API kullanir.

**Isleyis:**
1. `send_buyer_story_email(buyer_email, buyer_name, producer_name, product_name, token)` cagirilir
2. `{FRONTEND_URL}/story/{token}` formatinda hikaye URL'i olusturulur
3. Premium HTML e-posta sablonu olusturulur (koyu tema, Poppins fontu, gold CTA butonu)
4. Resend API uzerinden gonderilir

**Ortam Degiskenleri:** `RESEND_API_KEY`, `FRONTEND_URL`, `RESEND_FROM`

---

### 3.6 `backend/create_template.py` — Twilio Template Scripti

**Amac:** Twilio Content API uzerinden WhatsApp quick-reply template olusturan tek seferlik script.

**Isleyis:**
1. Eski template varsa siler (TWILIO_CONTENT_SID)
2. `lumina_welcome_v3` adinda yeni template olusturur
3. 3 butonlu quick-reply: "Yeni siparisim var mi?", "Yeni urun paylas", "Destek"
4. Template'i WhatsApp icin onaya gonderir
5. Basarili olursa `.env`'ye eklenecek SID'i yazdirir

---

### 3.7 `backend/whatsapp_handler.py` — WhatsApp Webhook Router

**Amac:** Twilio'dan gelen WhatsApp mesajlarini alip islenmesini saglayan FastAPI router.

**Endpoint'ler:**
- `POST /whatsapp/webhook`: Ana webhook. Twilio imza dogrulamasi, form-encoded veri parsielama, durum makinesine yonlendirme, cevaplari Twilio API ile gonderme
- `GET /whatsapp/health`: Saglik kontrolu
- `GET /whatsapp/debug/{phone}`: Debug — uretici ve konusma durumu sorgulama

**Twilio Veri Alanlari:** `From`, `Body`, `NumMedia`, `MediaUrl0`, `MediaContentType0`, `ButtonPayload`

**Guvenlik:** `TWILIO_SKIP_VALIDATION=true` ile dev modunda imza kontrolu atlanir.

---

### 3.8 `backend/whatsapp_state.py` — Konusma Durum Makinesi

**Amac:** WhatsApp uzerinden zanaakar ile etkilesimi yoneten kural tabanli durum makinesi.

**Durumlar:**

```
idle → awaiting_product_name → diary_active → awaiting_story_confirmation → diary_active
                                    ↓ (urun tamamlandi)
                                   idle
```

1. **idle:** Hos geldin menusu gosterilir. "Siparis" → diary baslar, "Yeni urun" → urun adi sorulur, "Destek" → destek mesaji
2. **awaiting_product_name:** Urun adi beklenir, alininca `diary_active`'e gecer
3. **diary_active:**
   - Metin veya fotograf gelirse → `classify_message()` ile siniflandirilir
   - "diary" ise → `generate_story()` + `analyze_emotions()` → onizleme gonderilir
   - "empathy" ise → `generate_empathy_response()` ile sicak cevap verilir
   - "Urunum tamamlandi" → urun tamamlanir, `idle`'a doner
   - Fotograf gelirse → `downloads/` klasorune kaydedilir
4. **awaiting_story_confirmation:** "Evet" → SQLite + ChromaDB'ye kaydedilir, "Hayir" → iptal

**Mesaj Tanima:**
- `_is_order_request()`: "siparisim var mi", "siparis" vb.
- `_is_new_product_request()`: "yeni urun"
- `_is_support_request()`: "destek"
- `_is_completion_message()`: "urunum tamamlandi", "bitti"
- `_is_greeting_or_entry_request()`: "selam", "merhaba"

---

### 3.9 `backend/whatsapp_utils.py` — WhatsApp Yardimci Fonksiyonlar

**Amac:** Telefon normalizasyonu, Twilio mesaj gonderimi, medya indirme ve ses transkripsiyonu.

**Fonksiyonlar:**
- `normalize_phone_to_e164(raw)`: Turk telefon formatlarini E.164'e cevirir (`0532...` → `+90532...`)
- `extract_phone_from_twilio(from)`: `whatsapp:+905...` → `+905...`
- `send_whatsapp_message(to, body)`: Twilio API ile metin mesaji gonderir
- `send_welcome_template(to, name)`: Template veya duz metin hos geldin mesaji
- `download_media(url, path)`: Twilio medya URL'inden fotograf/ses indirir (Basic auth)
- `transcribe_voice(path)`: OpenAI Whisper ile `.ogg` ses dosyasini Turkce'ye transkrip eder

---

### 3.10 `backend/requirements.txt` — Python Bagimliliklari

```
fastapi, uvicorn[standard], langchain, langchain-openai, langchain-community,
chromadb, python-dotenv, pydantic, twilio, httpx, openai, python-multipart
```

---

## 4. Frontend Dosyalari — Detayli Aciklama

### 4.1 `frontend/app/layout.tsx` — Root Layout

**Amac:** Tum sayfalari saran ust duzey layout. Fontlari yukler, metadata tanimlar.

**Fontlar (Google Fonts):**
- **Outfit** (`--font-outfit`): Ilk tasarimda kullanilmis, simdi sinirli kullanim
- **Inter** (`--font-inter`): Body/UI metinleri, form alanlari
- **Poppins** (`--font-poppins`): Ana font — basliklar, butonlar, genel UI
- **Rajdhani** (`--font-rajdhani`): "lumina." logo yazisi icin
- **Press Start 2P** (`--font-press-start-2p`): Retro/pixel fontfor (ozel kullanim)

**Metadata:** Title: "Lumina — Handcrafted by Turkish Artisans", favicon: `/Lumina.png`

---

### 4.2 `frontend/app/page.tsx` — Ana Sayfa (Landing Page)

**Amac:** Platformun ana tanitim sayfasi. Tamamen client-side (`"use client"`), Tailwind CSS yok, tamamen inline stiller.

**Bolumlere Genel Bakis:**

1. **Navbar (sticky):** Logo (Lumina.png + Rajdhani "lumina.") + desktop nav linkleri + mobile hamburger menu. Koyu arka plan (`rgba(0,0,0,0.85)`) + backdrop blur.

2. **Hero Section (100vh):**
   - **Layer 1:** Dot grid pattern (`.dot-grid` CSS class)
   - **Layer 2:** 3 animasyonlu glow orb (altin, mor, turuncu) — `hero-orb-1/2/3` keyframe animasyonlari
   - **Layer 3:** 3 yuzen zanaakar foto karti — glassmorphism, `card-breathe` animasyonu
   - **Layer 4:** Staggered Framer Motion icerik — "MVP Yayinda" badge → buyuk "lumina." baslik (gradient-text animasyonu) → subtitle → CTA butonu (`/demo`'ya yonlendirir)

3. **Nasil Calisir? (#features):** 3 adimli aciklama — zanaakar yazar, AI donusturur, alici okur

4. **Kim Icin?:** 3 kart — Zanaakarlar, Alicilar, Meraklilar

5. **Teknoloji (#tech):** 6 kart — Next.js 16, FastAPI, LangChain+GPT-4o, ChromaDB, SQLite, Framer Motion

6. **Ekip (#ekip):** Tek kisi — Yigit (Kurucu & Gelistirici)

7. **Sunduklarimiz (#sunduk):** MVP'deki 6 ozellik kartlari (AI hikaye, duygu analizi, onboarding, semantik arama, scroll deneyimi, urun kesfi)

8. **Sunacaklarimiz (#sunacak):** Gelecek 4 ozellik (gorsel AI, kisisel mektup, video hikaye, kisisellestirmis kesif)

9. **Iletisim (#iletisim):** Ad Soyad + E-posta form (MVP: sadece UI, backend baglanmamis)

10. **Footer:** Logo + "2026"

**Nav Linkleri:** Nasil Calisir?, Sunduklarimiz, Sunacaklarimiz, Demo, Gunlukler, Teknoloji, Iletisim

---

### 4.3 `frontend/app/globals.css` — Global Stiller

**Amac:** Tum CSS reset kurallari, tema degiskenleri, animasyon keyframe'leri ve bilesin-spesifik stiller.

**Icerik:**

- **CSS Reset:** `*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }`
- **CSS Degiskenleri:** `--bg` (#000), `--fg` (#fff), `--accent` (gold), `--cream` (#f0ebe3), `--paper` (#faf7f2)
- **Landing Page efektleri:** `.gradient-text`, `.dot-grid`, `.btn-glow`, `hero-orb-1/2/3`, `float-card-1/2/3`, `marquee`, `scroll-bounce`
- **Onboarding efektleri:** `float-orb-1/2/3/4`, `.onboarding-grain` (fractalNoise texture), `.chip-selected`, `.progress-glow`
- **Journal/Kitap efektleri:** `.journal-book-wrapper` (perspective), `.journal-flipbook`, `.journal-page` (paper texture), `.journal-nav-btn`, `.journal-navbar`, `.journal-mvp-badge`, `.journal-curl-hint`, `.journal-story-dropcap`, `.journal-page-indicator`

**Onemli Not:** Tailwind CSS tamamen kaldirildi. Tum stiller ya inline ya da bu dosyadaki class'larla.

---

### 4.4 `frontend/app/components/Hero.tsx` — Scroll-Driven Video

**Amac:** Apple tarz scroll-driven video deneyimi. Kullanici kaydirdikca video ilerler.

**Teknik Detay:**
1. 320 adet JPEG kare (`/frames/frame_0001.jpg` - `frame_0320.jpg`) yuklenir
2. Tam ekran `<canvas>` olusturulur
3. `framer-motion`'in `useScroll()` ile `scrollYProgress` izlenir
4. Her scroll degisiminde ilgili kare canvas'a cizilir (`drawFrame()`)
5. Canvas goruntu orani korunarakcover-fit hesaplanir

**UI:**
- `position: fixed` canvas arka plan
- Yukleme ekrani: "Deneyim yukleniyor..."
- Hero basligi: "Ureten kadinin hikayesini kesfet." + "asagi kaydir" animasyonlu ok

---

### 4.5 `frontend/app/components/JournalBook.tsx` — Interaktif Kitap

**Amac:** `react-pageflip` kutuphanesi ile sayfa-cevirme efektli interaktif gunluk kitabi.

**DEMO_DATA (export):** "Mor Menekse Enerjisi" urunun 4 gunluk yapim gunlugu — her girdide day, image, note, story, emotions, challenge, challengeImpact.

**Sayfa Turleri (hepsi `forwardRef` ile):**

1. **CoverPage:** Koyu gradient arka plan, noise texture, gold cerceve, urun adi, zanaakar adi/sehir, logo. Sayfa kivirma hint animasyonu.

2. **PhotoPage:** Tam ekran fotograf + gradient scrim + "Gun X" badge + zanaakar notu (italik, tirnak icinde)

3. **StoryPage:** Drop cap (ilk harf buyuk, gold renk) + hikaye metni + duygu etiketleri (pill badge'ler) + zorluk karti (kirmizimsi tonlar) + urun bilgisi (alt kisim)

4. **FinalPage:** "Yolculuk Basladi" + urun adi + tahmini teslim + paylasim butonlari (WhatsApp, X, LinkedIn, Instagram) + zanaakar imzasi + logo

**Navigasyon:** Sayfa nokta gostergeleri + `‹` / `›` butonlari

**Sayfa Sirasi:** Kapak → [Foto → Hikaye] × N → Final

---

### 4.6 `frontend/app/demo/page.tsx` — Demo Sayfasi

**Amac:** Scroll video deneyimini gosteren sayfa. `Hero` bilesenini kullankir.

**Yapisi:**
1. `<Hero />` biliseni (canvas animasyon)
2. 2 ara bolum — duygusal Turkce basliklar
3. Final CTA: "Emegin ozunu kesfet." → `/discover`'a yonlendirir

---

### 4.7 `frontend/app/discover/page.tsx` — Urun Galerisi (Floating Canvas)

**Amac:** Palmer Pottery'den ilham alan, suruklenebilir sonsuz canvas uzerinde yuzen urunler.

**Teknik:**
- 3000x3000px sanal canvas, `framer-motion` `useMotionValue` ile pan ve zoom
- Pointer drag: `onPointerDown/Move/Up`, `hasMoved` ref ile drag/click ayrimi
- Wheel zoom: `MIN_SCALE: 0.4` — `MAX_SCALE: 1.6`, animasyonlu
- Token destegi: URL'de `?token=...` varsa backend'den urun verisini ceker

**Urun Gosterimi:**
- Her urun: PNG gorseli + hover'da `drop-shadow` glow efekti + isim etiketi + duygu tag'leri
- Tiklaninca: `/journal/{producerId}` sayfasina gider

**UI Overlay'leri:**
- Sol ust: `← Ana Sayfa` geri butonu
- Alt orta: "menu" ve "filtrele" butonlari (UI only)
- Sag alt: "Kesfetmek icin kaydir" + zoom `−` / `+` butonlari

---

### 4.8 `frontend/app/discover/product/page.tsx` — Urun Detay Sayfasi

**Amac:** Secilen urunun JournalBook kitabi ile detayli goruntulenmesi.

**Yapisi:**
- Glassmorphism navbar: "Galeriye Don" + logo + "URETICILERIMIZE KATIL" CTA
- Hero header: "Zanaatkarin Gunlugu" badge + urun adi + zanaakar bilgisi
- JournalBook biliseni (DEMO_DATA ile)
- Footer

---

### 4.9 `frontend/app/journal/page.tsx` — Gunluk Ana Sayfasi

**Amac:** Tum ureticileri listeler, tiklaninca ilgili ureticinin gunlugune gider.

**Isleyis:**
1. `fetchProducers()` ile backend'den uretici listesi cekilir
2. Her uretici bir kart olarak gosterilir (isim, sehir, uzmanlik tag'leri)
3. "Demo Gunlugu Gor" butonu ile DEMO_DATA'li JournalBook gosterilir

---

### 4.10 `frontend/app/journal/[producerId]/page.tsx` — Uretici Gunlugu

**Amac:** Belirli bir ureticinin gunluk girdilerini JournalBook olarak gosterir.

**Isleyis:**
1. URL'den `producerId` alinir
2. `Promise.all()` ile hem uretici profili hem gunluk girdileri cekilir
3. `transformToJournalData()` ile backend verisi JournalBook formatina donusturulur
4. Loading, error, empty durumlari yonetilir

---

### 4.11 `frontend/app/journal/[producerId]/new/page.tsx` — Yeni Hikaye Formu

**Amac:** Uretici icin yeni gunluk girdisi olusturma formu.

**Form Alanlari:**
- Ham Not (textarea, zorunlu)
- Urun Adi + Gun numarasi
- Zorluk sorulari (opsiyonel): "Bu adimda karsilastigin en buyuk zorluk neydi?" + "Bu zorluk seni nasil etkiledi?"

**Isleyis:**
1. Form doldurulur → "Hikaye Olustur" butonuna basilir
2. `POST /generate-story` cagirilir
3. Uretilen hikaye + duygu etiketleri onizleme olarak gosterilir
4. "Gunluge Don" butonu ile gunluk sayfasina yonlendirilir

---

### 4.12 `frontend/app/onboarding/page.tsx` — Uretici Onboarding

**Amac:** Yeni zanaakar kaydinin alinmasi icin cok adimli wizard.

**3 Adim:**
1. **Adim 0:** Isim + Telefon (WhatsApp) girisi
2. **Adim 1:** 5 kisilik sorusu:
   - "Seni bu ise baslatan an neydi?"
   - "Uretmedigin bir gun nasil gecer?"
   - "Ellerinin en iyi bildigi sey nedir?"
   - "Bir urunun bittiginde ilk kime gosterirsin?"
   - "Urunlerini kimin icin yapiyorsun?"
3. **Adim 2:** KVKK onayi + "Basvurumu Gonder" butonu

**Tasarim:**
- Sicak krem gradient arka plan + grain texture overlay (`.onboarding-grain`)
- 4 yuzen animasyonlu orb (amber, rose, lavender, warm)
- Glassmorphism step kartlari (`backdrop-filter: blur(40px)`)
- Staggered giriş animasyonlari + gold temanli progress bar

**Submit:** `POST /onboarding/producer` → basari → 3 saniye sonra `/discover`'a yonlendirme

---

### 4.13 `frontend/app/auth/page.tsx` — Kimlik Dogrulama Sayfasi

**Amac:** Basit Kayit Ol / Giris Yap tab'li form. MVP'de gercek auth yok.

**Isleyis:**
- Kayit: Isim + Email → `localStorage`'a `mfy_user` olarak kaydeder → `/onboarding`'e yonlendirir
- Giris: Sadece Email → `localStorage`'a kaydeder → `/discover`'a yonlendirir

**Tasarim:** Onboarding ile ayni dil — krem gradient, glassmorphism kart, gold accent tab'lar.

---

### 4.14 `frontend/app/story/[token]/page.tsx` — Alici Hikaye Sayfasi

**Amac:** E-posta ile gonderilen tokenli link uzerinden alicinin urune eristigi sayfa.

**Akis:**
1. Alici e-postadadaki `/story/{token}` linkine tiklar
2. Scroll video deneyimi (Hero biliseni) gosterilir
3. 2 ara bolum — duygusal basliklar
4. Final CTA: "Urununuzu Kesfedin" → `/discover?token={token}` sayfasina yonlendirir

---

### 4.15 `frontend/app/lib/api.ts` — Backend API Helper'lari

**Amac:** Backend ile haberlesmeyi merkezilestiren fonksiyonlar.

**Yapilandirma:** `API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"`

**Fonksiyonlar:**
- `fetchProducer(id)`: `GET /producers/{id}` → `BackendProducer`
- `fetchJournalEntries(id)`: `GET /producers/{id}/journal` → `BackendJournalEntry[]`
- `fetchProducers()`: `GET /producers` → liste
- `generateStory(req)`: `POST /generate-story` → `StoryResponse`

---

### 4.16 `frontend/app/lib/transformJournal.ts` — Veri Donusturucu

**Amac:** Backend'den gelen ham veriyi JournalBook bileseninin beklendigi `JournalData` formatina donusturur.

**Donusum:**
- `raw_note` → `note`
- `generated_story` → `story`
- `challenge_impact` → `challengeImpact`
- Gorsel: Placeholder gorsellerden dongusel atama, son girdi icin bitmis urun fotosu

---

### 4.17 `frontend/app/types/journal.ts` — TypeScript Tanimlari

**Interface'ler:**
- `BackendProducer`: Backend'den gelen uretici verisi
- `BackendJournalEntry`: Backend'den gelen gunluk girdisi
- `DiaryEntry`: Frontend JournalBook icin gunluk girdisi
- `JournalData`: JournalBook bileseninin prop'u (productName, artisan, diary[])
- `StoryRequest`: Hikaye uretim istegi
- `StoryResponse`: Uretilen hikaye + duygular

---

## 5. Konfigruasyon Dosyalari

### 5.1 `frontend/package.json`
- **Port:** `dev` ve `start` script'lari `1881` portunda calisir
- **Bagimliliklar:** next@16.1.6, react@19.2.3, framer-motion, lucide-react, react-pageflip
- **Dev Bagimliliklari:** TypeScript, ESLint, @types/*

### 5.2 `.gitignore`
- `node_modules/`, `.next/`, `.env*` dosyalari, medya dosyalari (`*.mp4`, `*.mov`), SQLite DB'ler (`backend/*.db`), ChromaDB (`backend/chroma_db/`), Python cache (`__pycache__/`)

### 5.3 `frontend/tsconfig.json`
- Next.js varsayilan TypeScript yapilandirmasi

### 5.4 `frontend/eslint.config.mjs`
- Next.js varsayilan ESLint yapilandirmasi

---

## 6. Public Dosyalar (frontend/public/)

| Dosya | Aciklama |
|---|---|
| `Lumina.png` | Ana logo — tum sayfalarda, favicon olarak da kullanilir |
| `madeforyou-icon-256x256.png` | 256px ikon |
| `madeforyou-icon-512x512.png` | 512px ikon |
| `madeforyou-icon-1024x1024.png` | 1024px ikon |
| `madeforyouyazililogo.png` | Ikon + "made for you." yazili yatay logo |
| `urun1.png` | Kolyenin seffaf arka planli PNG'si (galeri ve glow efekti icin) |
| `urun_bitmis_hali.png` | Bitmis urun fotosu (JournalBook son girdisi) |
| `urun_yapim_sureci_fotosu.png` | Yapim sureci foto 1 |
| `urun_yapim_sureci_fotosu_2.png` | Yapim sureci foto 2 |
| `urun_yapim_sureci_fotosu_panda.png` | Yapim sureci foto 3 |
| `pexels-tkirkgoz-17368204.jpg` | Hero floating kart foto 1 |
| `pexels-mykon-30070220.jpg` | Hero floating kart foto 2 |
| `pexels-yasin-onus-520099596-34470066.jpg` | Hero floating kart foto 3 |
| `main.mp4` | Scroll video'nun kaynak videosu (frame extraction icin) |
| `Hands_Connecting_Video_Generation.mp4` | Ek video |
| `frames/frame_0001.jpg - frame_0320.jpg` | 320 video karesi (JPEG, en yuksek kalite) |
| `*.svg` | Next.js varsayilan SVG dosyalari (file, globe, next, vercel, window) |

---

## 7. Veri Akisi Diyagramlari

### 7.1 Uretici Onboarding Akisi
```
Kullanici (Frontend /onboarding)
  → POST /onboarding/producer (isim, telefon, 5 soru)
  → SQLite: producers tablosuna kayit
  → ChromaDB: profil + kisilik dokumanlari eklenir
  → Twilio: WhatsApp hosgeldin mesaji gonderilir
  → Frontend: /discover'a yonlendirme
```

### 7.2 Hikaye Uretim Akisi (Web)
```
Uretici (Frontend /journal/{id}/new)
  → POST /generate-story (ham not, uretici_id, urun_adi, gun, zorluk)
  → ChromaDB'den baglam cekilir (retrieve)
  → OpenAI GPT: siirsel hikaye uretilir (LCEL zinciri)
  → OpenAI GPT: duygu etiketleri cikarilir
  → SQLite: journal_entries'e kaydedilir
  → ChromaDB'ye geri besleme olarak eklenir
  → Frontend: hikaye onizlemesi gosterilir
```

### 7.3 WhatsApp Gunluk Akisi
```
Zanaakar (WhatsApp mesaj/foto gonderir)
  → Twilio webhook → POST /whatsapp/webhook
  → whatsapp_handler.py: imza dogrulama + veri cikartma
  → whatsapp_state.py: durum makinesine yonlendirme
    → diary mesaji ise:
      → Foto varsa: indirilir (uploads/{producer_id}/)
      → generate_story() + analyze_emotions()
      → Onizleme gonderilir
      → "Evet" → SQLite + ChromaDB'ye kayit
    → empathy mesaji ise:
      → generate_empathy_response() → sicak cevap
  → Cevap Twilio API ile gonderilir
```

### 7.4 Alici Hikaye Akisi
```
Urun tamamlandiginda:
  → BuyerToken olusturulur (token_urlsafe)
  → email_service.send_buyer_story_email(alici_email, token)
  → Alici e-postadaki linke tiklar → /story/{token}
  → Scroll video deneyimi → /discover?token={token}
  → Backend'den urun + gunluk verisi cekilir → galeri goruntulenir
```

---

## 8. Ortam Degiskenleri

### Backend (.env)
| Degisken | Aciklama |
|---|---|
| `OPENAI_API_KEY` | OpenAI API anahtari (embedding + generation) |
| `TWILIO_ACCOUNT_SID` | Twilio hesap SID'i |
| `TWILIO_AUTH_TOKEN` | Twilio authentication token |
| `TWILIO_WHATSAPP_FROM` | Twilio WhatsApp gonderici numarasi |
| `TWILIO_CONTENT_SID` | WhatsApp template SID'i |
| `TWILIO_SKIP_VALIDATION` | Dev modunda Twilio imza kontrolunu atla |
| `RESEND_API_KEY` | Resend e-posta API anahtari |
| `RESEND_FROM` | Gonderici e-posta adresi |
| `FRONTEND_URL` | Frontend URL'i (e-posta linkleri icin) |

### Frontend
| Degisken | Aciklama |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL'i (varsayilan: `http://localhost:8000`) |

---

## 9. Calistirma Talimatlari

### Backend
```bash
cd backend
pip install -r requirements.txt
# .env dosyasina OPENAI_API_KEY ekle
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# http://localhost:1881 adresinden eris
```

### WhatsApp Entegrasyonu
1. Twilio hesabi olustur, WhatsApp sandbox ayarla
2. `.env`'ye TWILIO_* degiskenlerini ekle
3. `python create_template.py` ile template olustur
4. ngrok ile webhook URL'ini Twilio'ya kaydet

---

## 10. Tasarim Sistemi

**Renk Paleti:**
- Arka plan (koyu): `#000000`
- Arka plan (krem): `#f0ebe3`
- Kagit: `#faf7f2`
- Metin (koyu): `#1a1614`
- Metin (acik): `#fff`
- Accent/Gold: `#b48c50`
- Soluk metin: `rgba(26,22,20,0.4)` veya `rgba(255,255,255,0.38)`

**Fontlar:**
- Basliklar: Poppins (bold, -0.02em letter-spacing)
- Body/UI: Inter (light-regular)
- Logo yazisi: Rajdhani
- Eski: Outfit (sinirli kullanim), Playfair Display (kaldirildi)

**Tasarim Prensipleri:**
- Tailwind CSS **yok** — tamamen inline stiller + globals.css
- Glassmorphism: `backdrop-filter: blur(40px)` + yari-saydam arka plan
- Grain texture: SVG fractalNoise filtreleri
- Gold accent sistemi: butonlar, progress bar, chip'ler, border'lar
- Staggered Framer Motion animasyonlari
