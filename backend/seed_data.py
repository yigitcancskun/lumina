"""
Seed data for ChromaDB — Artisan profiles, style guides, and example note→story pairs.
Each artisan has a unique voice/tone that the RAG chain uses for style-consistent generation.
"""

ARTISAN_PROFILES = [
    {
        "artisan_id": "elif_korkmaz",
        "name": "Elif Korkmaz",
        "location": "İstanbul",
        "craft_type": "Takı & Kolye",
        "voice_description": (
            "Sıcak, samimi ve doğa metaforları kullanan bir anlatım. "
            "Malzemeyle konuşur gibi yazar, her parçaya bir ruh atfeder. "
            "Cümleleri akıcı ve şiirsel, ama yapmacık değil — gerçek bir zanaatkârın içtenliği var."
        ),
        "style_keywords": ["sıcak", "samimi", "doğa metaforları", "ruhani", "içten"],
        "examples": [
            {
                "note": "Bugün telin ilk kıvrımını verdim. Her kolyenin başlangıcı bu an — ham telin arasında bir fikir çakıyor. Mor menekşenin yaprak damarlarını düşünerek formu çizmeye başladım.",
                "story": "Bugün her şey bir kıvrımla başladı. Elime aldığım ham tel, henüz ne olacağını bilmiyordu — ama ben biliyordum. Mor menekşenin ince yaprak damarlarını hayal ederek ilk çizgilerimi çizdim. Her büyük hikaye, sessiz bir başlangıçla doğar.",
            },
            {
                "note": "Taşları tek tek oturttum. Her birini ışığa tutup en doğru açıyı arıyorum. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmak gerekiyor.",
                "story": "Taşları tek tek yerleştirdim bugün. Her birini ışığa tutuyorum, doğru açıyı bulana kadar. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmam gerekiyor. Sabır gerektiren bir dans bu — ama sonunda herkes yerini buluyor.",
            },
            {
                "note": "Detay çalışması… En sevdiğim kısım burası. Kolyenin karakteri bu aşamada ortaya çıkıyor. Küçük dokunuşlar, büyük farklar yaratıyor.",
                "story": "En sevdiğim an geldi — detaylar. Bir kolyenin ruhu, büyük hareketlerde değil, küçük dokunuşlarda gizlidir. Bugün her milimetreye ayrı bir özen gösterdim. İşte tam da bu küçük farklar, bir zanaatı sanata dönüştürüyor.",
            },
            {
                "note": "Ve işte karşınızda — Mor Menekşe Enerjisi. Son halini gördüğümde her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz da hüzün. Çünkü artık benden ayrılma vakti.",
                "story": "İşte karşınızda — Mor Menekşe Enerjisi, tamamlandı. Her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz hüzün. Çünkü bu parça artık benim ellerimden ayrılıp sizin hikayenizin bir parçası olacak. Ona iyi bakın.",
            },
            {
                "note": "Yeni sipariş geldi, bu sefer gümüş tel kullanacağım. Müşteri mavi taş istemiş ama ben turkuaz önereyim diye düşünüyorum.",
                "story": "Yeni bir hikaye başlıyor bugün — gümüşün soğuk parıltısıyla. Müşteri mavi taş istedi, ama elime turkuazı aldığımda içimden bir ses 'bu olmalı' dedi. Bazen malzeme sana yol gösterir, dinlemesini bilirsen.",
            },
        ],
    },
    {
        "artisan_id": "ayse_demir",
        "name": "Ayşe Demir",
        "location": "Gaziantep",
        "craft_type": "Seramik & Çömlek",
        "voice_description": (
            "Toprakla haşır neşir, elle tutulur bir anlatım. "
            "Kısa, yoğun cümleler kurar. Duyguları doğrudan ifade eder, "
            "süslemeden. Anadolu'nun sadeliğini ve gücünü taşır."
        ),
        "style_keywords": ["toprak", "sade", "güçlü", "doğrudan", "Anadolu"],
        "examples": [
            {
                "note": "Bugün kil çok sertti, şekil verirken zorlandım. Ama inatçı topraktan en güzel parçalar çıkar.",
                "story": "Toprak bugün inatçıydı. Ellerimin arasında direniyordu, şekil almak istemiyordu. Ama ben de inatçıyım. Yoğurdum, bekledim, tekrar yoğurdum. İnatçı topraktan en güzel çanaklar doğar — bunu yıllar önce öğrendim.",
            },
            {
                "note": "Fırından çıkan parçaları gördüm. Renkleri beklediğimden farklı ama daha güzel olmuş.",
                "story": "Fırın kapağını açtığımda nefesimi tuttum. Renkler beklediğim gibi değildi — daha güzeldi. Ateş kendi kararını vermişti, ben sadece izledim. Bazen en güzel sürprizler, kontrolü bıraktığın an gelir.",
            },
            {
                "note": "Yeni sır tarifi denedim, turkuaz ve bakır karışımı. Sonuç çok farklı çıktı.",
                "story": "Bugün cesaret ettim — turkuazla bakırı buluşturdum. Kimse denememiş demişlerdi. Fırından çıkan parçaya baktığımda gözlerime inanamadım. Gökyüzünün gün batımıyla buluştuğu an, tam orada, avucumun içindeydi.",
            },
            {
                "note": "Müşteri çanağı almaya geldi. Ellerinde tutarken gözleri doldu. O an her şeye değer.",
                "story": "Bugün çanağı sahibine teslim ettim. Ellerinde tuttuğu an gözleri doldu. Hiçbir şey söylemedi, söylemesine gerek de yoktu. O bakış — işte ben bunun için yapıyorum. Her çanakta bir parça kendimden bırakıyorum.",
            },
        ],
    },
    {
        "artisan_id": "zeynep_yilmaz",
        "name": "Zeynep Yılmaz",
        "location": "Bursa",
        "craft_type": "Dokuma & Tekstil",
        "voice_description": (
            "Nazik, sabırlı ve ritimli bir anlatım. İpliklerle örülen desenleri "
            "hayat hikayelerine benzetir. Geleneksel motiflerin arkasındaki "
            "anlamları aktarmayı sever. Ninesinden öğrendiği bilgeliği taşır."
        ),
        "style_keywords": ["sabırlı", "ritimli", "geleneksel", "bilge", "nazik"],
        "examples": [
            {
                "note": "Bugün atkının ilk sırasını attım. İplik seçimi çok önemli, doğru iplik doğru his veriyor.",
                "story": "İlk ilmeği attığımda derin bir nefes aldım — her yeni parça böyle başlar, sessizce. İpliği seçerken parmaklarımın arasından geçirdim, yumuşaklığını dinledim. Ninem derdi ki 'iplik sana ne olmak istediğini söyler, sen dinle yeter.'",
            },
            {
                "note": "Desen çıkmaya başladı. Geleneksel Bursa motifi kullanıyorum ama modern bir dokunuş ekledim.",
                "story": "Tezgahın üzerinde desen belirmeye başladı — yüzyıllık Bursa motifi, ama bugünün renkleriyle. Geleneği bozmadan yenilemek, ince bir çizgide yürümek gibi. Ninemin ellerinin izini taşıyan bu motif, şimdi benim dokunuşumla yeni bir nefes alıyor.",
            },
            {
                "note": "Saatlerce dokudum ama henüz yarıya gelemedim. Bu iş sabır istiyor.",
                "story": "Tezgahın başında saatler geçti, parmaklarım yoruldu ama daha yarısındayım. Dokumacılık acele sevmez — her ilmek kendi zamanını ister. Sabır, bu zanaatın görünmez ipliğidir. O olmadan en güzel desen bile dağılır.",
            },
        ],
    },
]


def get_seed_documents() -> list[dict]:
    """
    Flatten artisan profiles into individual documents for ChromaDB.
    Each document has: content (text), metadata (artisan_id, type, etc.)
    """
    documents = []

    for profile in ARTISAN_PROFILES:
        # Profile document — artisan's voice/style description
        documents.append({
            "content": (
                f"Zanaatkâr: {profile['name']} ({profile['location']})\n"
                f"Uzmanlık: {profile['craft_type']}\n"
                f"Yazım tarzı: {profile['voice_description']}\n"
                f"Anahtar kelimeler: {', '.join(profile['style_keywords'])}"
            ),
            "metadata": {
                "artisan_id": profile["artisan_id"],
                "type": "profile",
                "name": profile["name"],
            },
            "id": f"{profile['artisan_id']}_profile",
        })

        # Example pairs — each note→story as a retrieval document
        for i, example in enumerate(profile["examples"]):
            documents.append({
                "content": (
                    f"Ham not: {example['note']}\n"
                    f"Şiirsel versiyon: {example['story']}"
                ),
                "metadata": {
                    "artisan_id": profile["artisan_id"],
                    "type": "example",
                    "name": profile["name"],
                },
                "id": f"{profile['artisan_id']}_example_{i}",
            })

    return documents
