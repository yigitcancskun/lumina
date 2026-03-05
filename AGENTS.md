# Made For You - Agent Notes

siteyi çalıştırmak istediğin zaman, localhost:1881 kullan.
Bu dosya, projede yer alan farklı modüller (frontend, backend vb.) için geliştirme geçmişi ve alınan kararları içerir.

## #frontend

**Proje Başlangıcı ve Genel Yaklaşım:**
- "Made For You" platformunun ana sayfası (Landing Page) Next.js App Router, TypeScript ve Tailwind CSS kullanılarak oluşturuldu.
- Frontend'de "Premium, minimalist ve el yapımı" hissiyatını yakalamak için koyu ton ağırlıklı bir tasarım sistemi oluşturuldu. (HSL değerleri `--background: 240 67% 1%;` vb.)
- Font olarak `Outfit` tercih edildi (geometrik, modern ve premium hissiyat). Tüm içerik tamamen Türkçe'ye çevrildi.

**Scroll-Driven Video Hero (Apple-Style):**
- Projenin en çok üzerinde durulan kısmı, ana sayfadaki "scroll oldukça ilerleyen video" animasyonu oldu.
- **Problem:** Normal `.mp4` videolarında kaydırma ile kusursuz bir framerate akışı sağlamak, tarayıcı performansı ve video sıkıştırma algoritmaları gereği çok zordu.
- **Çözüm (Canvas Scrubbing):** Videoyu tarayıcıda doğrudan oynatmak yerine `FFmpeg` ile videoyu görsellere (karelere/frame) böldük. Ana video (`main.mp4`, 1080p, 30fps) parçalara ayrılarak `-q:v 1` en yüksek JPEG kalitesiyle **320 net kareye** dönüştürüldü.
- Framer Motion kullanılarak `scrollYProgress` değeriyle ekranda o an gösterilecek resim eşleştirildi. Arka planda tam ekran bir `<canvas>` oluşturduk ve ekranda ilerledikçe bu 320 resim "video gibi" kayarak oynatılıyor. Tamamen takılmasız, "pixel-perfect" Apple tarzı bir pürüzsüzlük elde edildi.

**Navbar & Tasarım İyileştirmeleri:**
- Ana sayfa hero kısmında son halinde sadece çok büyük bir **"Hikayeni görmek için kaydır."** başlığı bırakıldı. Yönergeler azaltılarak dikkatin videoda kalması hedeflendi. Sayfanın en tepesindeki Navbar tamamen kaldırıldı (böylece tam ekran, pürüzsüz hikaye başlangıcı elde edildi).

**Son Katman ve CTA (Call to Action):**
- Scroll ile canlanan bu video hikayesinin sonunda, kullanıcının asıl platforma (`/discover`) geçmesi için özel bir bölüm (section) tasarlandı.
- **Keşfet Butonu:** İfade "hikayeye atılmaya hazır mısın?" olarak değiştirildi. Buton `480px` genişliğinde devasa, ama yazısı kibar (`text-3xl`) bir boyutta, tıklanmaya davetkar şekilde tasarlandı.

**Dikkat Edilecekler (Özet):**
- `public/frames` içerisindeki resimler kalitenin yüksek kalması için sıkıştırılmadan boyutlandırıldı. Bu dosyalar git depolamasına yük bindirmemesi adına `.gitignore` içine alındı. Canlıya çıkarken production build sürecinde public klasöründe taşınmaları sağlanmalıdır.
- Tailwind içinde `globals.css` değişkenlerinden tüm bileşenler besleniyor.

## 2026-03-04 Oturum Notları

- Frontend geliştirme sunucusu `localhost:3000` yerine `localhost:1881` portuna alındı.
- Kalıcı port ayarı için `frontend/package.json` scriptleri güncellendi:
  - `dev`: `next dev -p 1881`
  - `start`: `next start -p 1881`
- `npm run dev` sırasında aynı anda birden fazla Next süreci çalıştığında `.next/dev/lock` hatası görüldü; eski süreçler kapatılarak tek süreçle yeniden başlatıldı.
- Geçici olarak görülen `Error parsing package.json file` hatası sonrası `package.json` doğrulandı, bozuk süreçler kapatıldı ve sunucu yeniden başlatıldı.
- Son doğrulama: `http://localhost:1881` başarıyla `200 OK` dönüyor ve uygulama bu porttan çalışıyor.

## Discover Sayfası (2026-03-04)

- `/discover` route'u oluşturuldu (`app/discover/page.tsx`).
- **Navbar:** Üst kısımda sabit navbar — sol: Ana Sayfa linki, orta: "Made For You" logosu, sağ: "ÜRETİCİLERİMİZE KATIL" butonu.
- **Mock Ürün:** "Mor Menekşe Sendromu" adlı kolye, AI-tarzı şiirsel açıklama, mood etiketleri (Zarafet, Nostalji), sahte zanaatkâr profili (Elif Korkmaz, İstanbul).
- **Craft Diary:** 4 adımlı yapım günlüğü — her adımda fotoğraf + zanaatkârın kendi kaleminden yazılmış not. Fotoğraflar `public/` klasöründeki gerçek görseller kullanıldı.
- **Animasyonlar:** Framer Motion ile fade-up + stagger animasyonları. Diary adımları zigzag layout (solda/sağda dönüşümlü).
- **Footer CTA:** "Bu hikaye seni bekliyordu." + Sipariş Ver butonu.
- Tasarım sistemi: Mevcut koyu tema (`globals.css`) değişkenleri aynen kullanıldı.

## Discover Sayfası v2 — Palmer-Style Floating Gallery (2026-03-04)

**İlham & Tasarım Kararı:**
- Palmer Pottery'nin "experience view" sayfasından ilham alındı. Klasik e-ticaret grid'i yerine sürüklenebilir, sonsuz bir canvas üzerinde ürünlerin yüzdüğü **galeri/sergi** yaklaşımı benimsendi.
- Arka plan rengi krem/bej (`#f0ebe3`) seçildi — siyah boncuklu kolyenin koyu arka planda kaybolması sorunu böylece çözüldü. Sıcak, premium, Palmer ile tutarlı bir ton.

**Mimari Yeniden Yapılanma:**
- Eski discover sayfası (ürün detayı + Craft Diary) `/discover/product` route'una taşındı (`app/discover/product/page.tsx`).
- Yeni `/discover` sayfası artık **Floating Gallery** — tamamen farklı bir sayfa yapısı.
- Akış: Discover (galeri) → Ürüne tıkla → Product (detay + Craft Diary).

**Canvas & Drag-to-Explore:**
- 3000×3000px sanal canvas, Framer Motion `useMotionValue` ile pan (sürükleme) ve zoom kontrolleri.
- Pointer drag: `onPointerDown/Move/Up` ile smooth panning — drag sonrası yanlışlıkla ürüne tıklanmasını engellemek için `hasMoved` ref kontrolü eklendi.
- Scroll zoom: `wheel` event (passive: false) ile `MIN_SCALE: 0.4` — `MAX_SCALE: 1.6` arası animasyonlu zoom.
- Sayfa açıldığında canvas otomatik olarak merkeze hizalanıyor.

**Ürün Gösterimi & Glow Efekti:**
- Ürünler `products[]` array'inden render ediliyor. Şu an tek mock ürün: "Mor Menekşe Sendromu" (`/urun1.png`, 420px).
- **Silüet bazlı glow:** CSS `drop-shadow` filtresi kullanıldı — ürünün PNG alpha channel'ından (şeffaf pikseller hariç) yayılan ışık efekti. "Bir kaba su koyarsın, su kabın şeklini alır" prensibiyle kolyenin zincir kıvrımlarından, boncuk köşelerinden mor ışık yayılıyor.
- Hover'da: 4 katmanlı `drop-shadow` (8px, 20px, 40px, 80px spread) + hafif `scale(1.08)` büyütme.
- Hover'da ürün adı etiketi belirir — 240×44px, `rounded-full`, beyaz yarı-saydam arka plan + `backdrop-blur`.

**UI Overlay'leri (Palmer tarzı):**
- **Sol üst:** "Made For You" logo/yazısı (koyu renk, bold).
- **Alt orta:** `menu` ve `filter` butonları — tek koyu kutu (`#1a1a1a`, 180×40px, `rounded-xl`) içinde, aralarında ince ayırıcı çizgi, hover'da `bg-white/10` efekti. İkonlar SVG ile çizildi.
- **Sağ alt:** "Drag to explore" yazısı (soluk) + `−` / `+` zoom butonları (9×9px, `rounded-lg`, ince border).
- "Experience view" butonu daha sonra kaldırıldı — sayfada gereksiz bulundu.

**Ürün Görselleri (public/):**
- `urun1.png` — kolyenin şeffaf arka planlı PNG'si (ana galeri görseli).
- `urun_bitmis_hali.png` — bitmiş ürün fotoğrafı (detay sayfasında kullanılıyor).
- `urun_yapim_sureci_fotosu.png`, `_2.png`, `_panda.png` — Craft Diary için yapım süreci fotoğrafları.
- Craft Diary fotoğraflarında `object-position` ayarları: Adım 1 & 3 → `center 100%`, Adım 4 → `center 80%`.

**Dikkat Edilecekler:**
- Yeni ürün eklemek için `products[]` array'ine yeni obje eklemek yeterli:  `{ id, name, image, x, y, size, glowColor }`.
- `glowColor` RGB formatında (`"138, 92, 198"`) — her ürünün kendi glow rengi olabilir.
- Mobilde drag-to-explore deneyimi henüz optimize edilmedi — ileride touch gesture desteği planlanmalı.

## Onboarding & Modernizasyon (2026-03-04)

**Logo & Navigasyon:**
- Yeni logo (`madeforyou-icon-256x256.png`) Discover ve Product sayfalarına entegre edildi.
- Ana sayfa CTA butonu `/onboarding` sayfasına yönlendirildi.

**Çok Aşamalı Onboarding (Wizard):**
- `/onboarding` sayfasında Üretici ve Tüketici için ayrı akışlar oluşturuldu.
- **Üretici Akışı (7 Adım):**
  - Duygusal giriş ekranı ("Yıllarca emek verdin...").
  - Temel iletişim bilgileri (Telefon girişi numara-filtreli).
  - Chip-tabanlı uzmanlık ve deneyim seçimleri.
  - Hikaye odaklı samimi sorular (Üretim süreci, müşteri bağı, kişisel motivasyon).
  - KVKK onayı ve dinamik submit butonu.
- **Tüketici Akışı (4 Adım):**
  - Kişisel veri toplama yerine tamamen ilgi alanı ve alışveriş tercihi odaklı yapı.
  - Ürün kategorisi, hediye kriterleri (Hikaye, nadirlik vb.) ve tarz seçimi.
  - İleride kullanılacak öneri sistemi için veri toplama temeli atıldı.

**Teknik Detaylar:**
- **Progress Bar:** Üst kısma animasyonlu ilerleme çubuğu eklendi.
- **Framer Motion:** Sayfalar ve adımlar arası yumuşak geçişler (`AnimatePresence`) sağlandı.
- **Mobil Uyumluluk:** Telefon girişinde `inputMode="numeric"` ile sayısal klavye desteği eklendi.

**Premium Overhaul (Tamamlandı):**

*Tipografi Değişikliği:*
- `layout.tsx`'e **Playfair Display** (serif, başlıklar) ve **Inter** (sans, body/UI) fontları eklendi.
- CSS variable'ları: `--font-playfair`, `--font-inter`. Outfit diğer sayfalar için korundu.
- Onboarding'de başlıklar Playfair Display (`heading` objesi), body/label/chip/buton metinleri Inter (`body` objesi) kullanıyor.
- Başlıklar daha büyük (34-56px), `letterSpacing: -0.02em`, fontWeight 700. Body metinler fontWeight 300 (light).

*Arka Plan Zenginliği:*
- Düz `#f0ebe3` yerine sıcak çok tonlu gradient: `linear-gradient(160deg, #f5f0e8 0%, #ece5d8 30%, #f0e8dd 60%, #ebe3d5 100%)`.
- **Grain texture overlay:** SVG tabanlı `fractalNoise` filtresi, `::before` pseudo-element ile `position: fixed`, `opacity: 0.3`. CSS class: `.onboarding-grain`.
- **Floating Orbs (4 adet):** `globals.css`'te `@keyframes float-orb-1/2/3/4` animasyonları. Amber (`rgba(220,170,100,0.12)`), Rose (`rgba(200,140,150,0.10)`), Lavender (`rgba(160,140,200,0.08)`), Warm accent (`rgba(240,190,130,0.10)`) tonlarında. `filter: blur(60-100px)`, 22-30s döngülerle yavaşça hareket ediyor. `FloatingOrbs` bileşeni olarak ayrıldı.

*Glassmorphism Güçlendirmesi:*
- Role kartları (`glassCard`): `backdrop-filter: blur(40px)`, `rgba(255,255,255,0.35)` arka plan, `border: 1px solid rgba(255,255,255,0.5)`, çok katmanlı `box-shadow` (24px+4px dış + inset üst kenar glow). Padding 56px.
- Step kartları (`stepCard`): Aynı glassmorphism sistemi, `padding: 48px 40px`, `border-radius: 28px`.
- Hover'da gold-tinted shadow: `rgba(180,140,80,0.06)`.

*Micro-Animasyonlar:*
- **Staggered entry:** `containerVariants` + `itemVariants` ile her step'te elementler 80ms aralıklarla tek tek geliyor (opacity + y:20→0).
- **Chip pulse:** Seçilince `chip-pulse` CSS animasyonu — gold renkli `box-shadow` 0→8px→0 yayılması (0.5s).
- **Chip tap:** Framer Motion `whileTap={{ scale: 0.95 }}`.
- **Input focus:** Gold tinted border (`rgba(180,140,80,0.4)`) + ring efekti (`box-shadow: 0 0 0 3px rgba(180,140,80,0.08)`).

*Progress Bar:*
- Gold gradient: `linear-gradient(90deg, #b48c50, #d4a85c, #c49650)`.
- `.progress-glow` class'ı ile altında gold glow efekti.

*Role Selection Kartları:*
- `IconCircle` bileşeni: 80px daire, gold gradient arka plan (`rgba(180,140,80,0.08)` → `rgba(220,180,120,0.12)`), hafif `box-shadow`.
- Emoji'ler bu dairenin içinde, daha küçük (36px) ve kontrollü.
- Daha fazla whitespace, açıklama metinleri fontWeight 300.

*Renk Paleti:*
- Ana metin: `#1a1614` (sıcak siyah, eskisi `#1a1a1a`).
- Accent/gold: `#b48c50` (buton border, progress bar, chip seçim, input focus).
- Soluk metinler: `rgba(26,22,20,0.4)` formatında, daha yumuşak opasite geçişleri.

*Teknik Notlar:*
- `FeatureCard` ve `SectionBadge` yardımcı bileşenleri oluşturuldu (sayfa içi, ayrı dosya değil).
- Tüm stiller inline CSS olarak korundu (Tailwind'e taşınmadı), yeni stiller `globals.css`'e eklendi.
- `useEffect` import'u eklendi ama şu an kullanılmıyor — ileride gerekebilir.

## Tipografi ve Etkileşim Güncellemeleri

**Tipografi Standardizasyonu:**
- Tailwind'in varsayılan `font-sans` değeri `globals.css` üzerinden `Outfit` yerine `Inter` olarak değiştirildi. Böylece Tailwind class'ı kullanan tüm metinlerin (ör. Discover sayfasındaki ürün etiketleri) Inter kullanması ve arayüz geneliyle tutarlı olması sağlandı.
- Ürün sayfası (`/discover/product`) genelinde headings için Playfair Display ve body için Inter fontları açıkça uygulandı.

**UI ve İkonografi:**
- Product sayfasındaki "ÜRETİCİLERİMİZE KATIL" butonu `#` yerine `/onboarding` sayfasına yönlendirildi.
- Onboarding akışındaki önizleme (FeatureCard) emojisi `✦` yerine `📖` ile değiştirildi.
- Onboarding form gönderimi sonrasındaki başarı (Hoş geldin) ekranındaki `✦` (sparkle) emojisi, AI tarafından üretilmiş hissiyatı silmek ve markayı pekiştirmek amacıyla "Made For You" logosuyla değiştirildi.

**Discover Sayfası Etkileşimli Navbar (Hover Nav):**
- Discover sayfasının tepesindeki sabit logo, interaktif bir navbar modülüne dönüştürüldü.
- Logonun üzerine gelindiğinde (hover) smooth transition animasyonlarıyla genişleyen, glassmorphism arka planlı (blur + bg-white/85) bir yapı kuruldu.
- Genişleme sırasında sol tarafta "Biz Kimiz?", sağ tarafta ise "xxx" (placeholder) menü öğeleri süzülerek beliriyor. Hover kalktığında tekrar küçülerek sadece logoya dönüşüyor.

## MVP — Zanaatkârın Günlüğü / İnteraktif Kitap (2026-03-05)

**Konsept:**
- Müşterinin sipariş takip linkine tıkladığında göreceği interaktif sayfa-çevirme kitabı (page-flip journal). Zanaatkârın yapım günlüğünü bir kitap deneyimiyle sunuyor.
- Şu an MVP olarak ana sayfanın en altına bir buton eklendi; tıklanınca `/journal` sayfası açılıyor.

**Ana Sayfa Değişikliği (`app/page.tsx`):**
- Mevcut CTA butonunun ("hikayeye atılmaya hazır mısın?") altına yeni bir bölüm eklendi.
- Altın renkli `MVP` etiketi (pill badge) + "zanaatkârın günlüğü 📖" butonu — mevcut CTA butonuyla aynı stil (480px, rounded-full, beyaz, text-3xl).
- Buton `/journal` sayfasına yönlendiriyor.

**Yeni Sayfa: `/journal` (`app/journal/page.tsx`):**
- Discover/Product sayfasıyla aynı tasarım dili: krem arka plan (`#f0ebe3`), koyu metin (`#1a1a1a`), Playfair Display başlıklar, Inter body.
- Sabit navbar: sol "Ana Sayfa" geri linki, orta logo, sağ "MVP" badge.
- Hero bölümü: "Yapım Günlüğü" başlığı + açıklama, Framer Motion fade-up animasyonları.
- Merkeze yerleştirilmiş interaktif kitap bileşeni.
- Altında minimal footer: "Made For You · Her ürünün bir hikayesi var."

**JournalBook Bileşeni (`app/components/JournalBook.tsx`):**
- `react-pageflip` kütüphanesi kullanıldı (`npm install react-pageflip`).
- `next/dynamic` ile `ssr: false` olarak yükleniyor — react-pageflip DOM manipülasyonu yaptığı için SSR desteklemiyor.
- **Kitap yapısı (10 sayfa):**
  1. **Kapak:** Koyu gradient arka plan, ürün adı ("Mor Menekşe Sendromu hikayesi"), zanaatkâr adı/şehir, grain texture, gold çerçeve, sağ alt logo.
  2. **4× Fotoğraf sayfası (sol):** Yapım süreci fotoğrafı (%68 yükseklik), "Gün X" pill badge, altta zanaatkârın Türkçe orijinal notu (italic, soluk).
  3. **4× Hikaye sayfası (sağ):** Zanaatkârın günlük notunun şiirsel Türkçe versiyonu (15px, 1.85 satır aralığı), gold dekoratif çizgi, altta ürün adı + anlamı.
  4. **Son sayfa:** Koyu gradient, "Yolculuk Başladı", ürün adı + tahmini teslim tarihi, zanaatkâr imzası, logo.
- **Sayfa sırası:** Kapak → Fotoğraf 1 → Hikaye 1 → Fotoğraf 2 → Hikaye 2 → ... → Son sayfa.
- **Navigasyon:** Kitabın altında `‹` / `›` butonları + "sayfaları çevir" yazısı.

**Teknik Kararlar & Çözülen Sorunlar:**
- `react-pageflip`, React çocuklarının doğrudan `forwardRef` ile sarılmış DOM elementleri olmasını gerektiriyor. `React.Fragment` kullanıldığında `appendChild` hatası veriyor.
- **Çözüm:** Her sayfa türü ayrı bir `forwardRef` bileşeni olarak tanımlandı (`CoverPage`, `PhotoPage`, `StoryPage`, `FinalPage`). Diary girdileri `.map()` yerine manuel olarak sıralandı — fragment olmadan doğrudan `HTMLFlipBook` çocuğu olarak.
- `page.tsx` Server Component olduğu için `dynamic()` ile `ssr: false` kullanılamıyordu. Çözüm: `JournalSection` client wrapper bileşeni oluşturuldu, sonra bu yaklaşım kaldırılıp `/journal` ayrı bir `"use client"` sayfa olarak taşındı.
- Next.js `Image` bileşeni `react-pageflip` içinde sorun çıkarabildiğinden standart `<img>` tag'i tercih edildi.

**Mock Veri:**
- `mockOrder` objesi: productName, productMeaning, artisan (name, location), estimatedDelivery, diary[] (4 giriş: day, image, note, story).
- Tüm içerik Türkçe. `story` alanları zanaatkârın Türkçe notunun daha şiirsel, birinci şahıs, sıcak tonlu versiyonları.
- Gerçek backend bağlantısı olmadan çalışıyor.

**CSS Eklemeleri (`globals.css`):**
- `.journal-book-wrapper`: Flexbox merkezleme, `perspective: 2000px`.
- `.journal-flipbook`: Hafif box-shadow (discover sayfasına uygun, koyu değil).
- `.journal-page`: `#faf7f2` arka plan, grain texture `::after` pseudo-element.
- `.journal-nav-btn`: 44px yuvarlak butonlar, ince border, hover'da gold tint.

**Dosya Yapısı:**
- `app/journal/page.tsx` — Sayfa (discover tarzı layout)
- `app/components/JournalBook.tsx` — Kitap bileşeni (react-pageflip)
- `globals.css` — Journal CSS kuralları eklendi
- `app/page.tsx` — MVP butonu eklendi

**İleride Yapılacaklar:**
- Gerçek backend'den sipariş verisini çekme (`/journal/[orderCode]` dynamic route).
- GPT API entegrasyonu: Türkçe notları otomatik şiirsel Türkçe/İngilizce'ye çevirme.
- Mobil responsive optimizasyon (react-pageflip `usePortrait` modu).
- Sayfa geçiş animasyonu ve ses efektleri.

## MVP Journal — Buton Konumu & Navbar Düzeltmeleri (2026-03-05)

**MVP Butonunun Taşınması:**
- Başlangıçta `page.tsx`'in en altında ayrı bir `<section>` içindeydi.
- Önce sayfanın en üstüne (`<Hero />` bileşeninden önce) alındı.
- Son karar: `Hero.tsx` içine, "Hikayeni görmek için kaydır." başlığının hemen altına taşındı — kullanıcı sayfayı açar açmaz görüyor.
- `page.tsx`'teki eski MVP section tamamen silindi; buton artık yalnızca `Hero.tsx`'te yaşıyor.
- Buton metni `"ya da direkt mvp'ye eriş."` olarak güncellendi (kullanıcı tarafından).

**Journal Navbar Sorunları:**
- `/journal` sayfasındaki navbar barın yüksekliği/padding'i Tailwind CSS reset'i (`* { padding: 0 }`) tarafından eziliyordu.
- Shorthand `padding` → ayrı `paddingLeft/Right/Top/Bottom` denenedi, çözüm olmadı.
- **Kalıcı çözüm:** `globals.css`'e `.journal-navbar` class'ı eklendi, `padding: 28px 56px !important` ve `min-height: 90px !important` ile Tailwind reset'i geçersiz kılındı.

**MVP Badge Sorunu:**
- Navbar'ın sağındaki "MVP" pill badge'inde yazı neredeyse kutunun dışına taşıyordu.
- Inline `padding: "8px 16px"` yetersizdi ve Tailwind tarafından eziliyordu.
- **Çözüm:** Badge, `globals.css`'e taşındı → `.journal-mvp-badge` class'ı: `font-size: 13px`, `padding: 12px 28px`, `border-radius: 9999px`, `border: 1px solid rgba(180,140,80,0.3)` — hepsi `!important` ile.

**Ders:**
- Bu projede Tailwind v4 + `@import "tailwindcss"` kullanıldığı için `* { margin: 0; padding: 0 }` reset'i inline style shorthand'leri eziyor. Padding/margin gibi spacing değerlerini güvenilir şekilde uygulamak için ya `globals.css`'te `!important` ile class tanımlamak ya da longhand property'ler (paddingTop vb.) kullanmak gerekiyor.
