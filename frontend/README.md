# Made For You.

**"Her parça bir hikâye anlatır, sadece senin için."**

Made For You, Türkiye'nin yetenekli kadın zanaatkârlarını dünyayla buluşturan, sadece bir pazar yeri (marketplace) değil, aynı zamanda alıcıyla üretici arasında derin bir manevi bağ kurmayı hedefleyen premium bir platformdur. 

Bu proje, bir Hackathon demosu olarak geliştirilmiş olup uçtan uca çalışır durumdaki temel farklılaştırıcı özelliklerini sergilemek üzere inşa edilmiştir.

---

## 🌟 Temel Özellikler (Hackathon Focus)

1. **Craft Diary (Yapım Günlüğü):** 
   Ürünü alan müşteri, ürününün sıfırdan son haline geliş sürecini adım adım fotoğraf/videolarla takip edebilir. Zanaatkârlar panele süreç güncellemeleri girer. 
2. **Product Naming (İsimlendirme):** 
   Her üretilen parça tamamen benzersizdir. Sisteme yüklendiğinde, AI (GPT) entegrasyonu sayesinde her ürüne Türkçe özel bir isim, şiirsel bir anlam ve ürünün ruhunu yansıtan bir açıklama verilir.
3. **Cargo E-Mail & İletişim:** 
   Satın alım gerçekleştiğinde klasik sıkıcı e-ticaret faturaları yerine, ürünün hikayesini ve zanaatkârını tanıtan, o ürünle kurulacak bağı güçlendiren premium e-posta bildirimleri (Resend/Sendgrid ile mockup) gönderilir.
4. **Cinematic Hero Experience:**
   Apple ürün tanıtım sayfalarından ilham alınarak geliştirilmiş özel **Canvas Scroll-Scrubbing** teknolojisi. Kullanıcı ana sayfada aşağı kaydırdıkça, yüksek formatlı (1080p, 252 frame) bir video kusursuz ve gecikmesiz (pixel-perfect) bir şekilde akar. 

---

## 🛠 Teknoloji Yığını (Tech Stack)

### Frontend
- **Framework:** Next.js (App Router)
- **Dil:** TypeScript
- **Stil:** Tailwind CSS (Koyu tema ağırlıklı, HSL tabanlı custom design system)
- **Fontlar:** Outfit (Modern, geometrik ve premium hissiyat)
- **Animasyon:** Framer Motion (Yumuşak geçişler ve motion value event handler'ları)
- **Medya Mimarisi:** FFmpeg ile çıkartılmış JPEG karelerin `<canvas>` üzerine çizilerek optimize bir render yönetimi.

### Backend (Planlanan/Entegre Edilen)
- **Framework:** FastAPI (Python)
- **Veritabanı:** SQLite (Geliştirme) / PostgreSQL (Canlı)
- **Yapay Zeka:** OpenAI GPT-4o-mini (Ürün listeleme, AI isimlendirme ve manevi açıklamalar)

---

## 🚀 Kurulum (Local Development)

Projeyi bilgisayarınızda çalıştırmak için aşağıdaki adımları izleyin.

**Gereksinimler:** Node.js (v18+) ve npm/yarn/pnpm

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Lokal geliştirme sunucusunu başlatın:
```bash
npm run dev
```

3. Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresine gidin.

> **Not (Hero Animasyonu Hakkında):** 
> Performans nedenleriyle yüksek boyutlu medya frame'leri (görseller) git reposuna (`.gitignore`) eklenmemiştir. Uygulamanın Hero kısmındaki scroll animasyonunu görebilmek için `/public/frames/` dizinini ayrıca temin etmeli veya kaynak videodan ffmpeg ile `frame_XXXX.jpg` dosyalarını (252 kare) oluşturmalısınız.

---

## 🔮 Tasarım Felsefesi

Uygulamanın tasarımında genel e-ticaret sitelerinden (`Amazon`, `Trendyol` yaklaşımı) tamamen uzaklaşılarak; bir **Premium Galeri / Sergi** havası hedeflenmiştir. 
Kullanıcı deneyimi "Satın Alma İşlemi" değil, **"Hikayeye Ortak Olma İşlemi"** olarak yeniden adlandırılmış, tüm call-to-action (CTA) mesajları buna göre kurgulanmıştır.

*Handcrafted by Turkish Artisans.*
