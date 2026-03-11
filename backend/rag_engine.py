"""
RAG engine — LCEL chain with ChromaDB retriever and OpenAI generation.
All operations are async. No deprecated LLMChain usage.
"""

import os

from dotenv import load_dotenv
load_dotenv()

import chromadb
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from seed_data import get_seed_documents

# ── ChromaDB setup (local filesystem only) ──

_client = chromadb.PersistentClient(path="./chroma_db")
_collection = _client.get_or_create_collection(
    name="artisan_contexts",
    metadata={"hnsw:space": "cosine"},
)

_embeddings = OpenAIEmbeddings(
    model="text-embedding-3-large",
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)

# ── Prompt template ──

_SYSTEM_PROMPT = """\
Sen bir zanaatkârın günlük defterini yazan edebiyatçısın.
Görevin:
- Zanaatkârın kısa, dağınık, eksik noktalamalı veya imla hatalı ham notunu alıp anlamını doğru şekilde çöz.
- Yazım, noktalama ve anlatım bozukluklarını sessizce düzelt.
- Orijinal notun ruhunu ve bilgi içeriğini koru; malzeme, renk, süreç, sıra ve zorluk gibi somut detayları kaybetme.
- Not çok kısa veya kırık dökükse, sadece eldeki bilgiye sadık kalarak akışı doğal Türkçeyle tamamla; yeni olay, kişi veya uydurma detay ekleme.
- Çıktıyı birinci tekil şahısla, sıcak, samimi, akıcı ve doğal bir Türkçe günlük paragrafı olarak yaz.
- Zanaatkârın kendi yazım tarzını taklit et (aşağıdaki bağlamdan öğren).
- Çıktı tek paragraf olsun.
- Tam olarak 3 veya 4 cümle yaz.
- Başlık, madde işareti, tırnak işareti veya açıklama ekleme.
- Yapay, pazarlama dili gibi ya da gereğinden fazla süslü olma; içten ve insani kal.

Zanaatkârın tarzı ve geçmiş yazıları:
{context}

Ürün bilgisi: {product_name}"""

_HUMAN_PROMPT = """\
Zanaatkârın bugünkü ham notu aşağıda.
Not kısa, bozuk, eksik ya da devrik olabilir.
İçeriği koruyup doğal bir günlük paragrafına dönüştür:

{note}"""

_prompt = ChatPromptTemplate.from_messages([
    ("system", _SYSTEM_PROMPT),
    ("human", _HUMAN_PROMPT),
])

_llm = ChatOpenAI(
    model="gpt-5.4",
    temperature=0.8,
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)

_parser = StrOutputParser()


# ── Seed database ──

async def seed_database(force: bool = False) -> int:
    """Populate ChromaDB with artisan profiles and examples. Returns doc count."""
    if not force and _collection.count() > 0:
        return _collection.count()

    documents = get_seed_documents()

    # Embed all documents
    texts = [doc["content"] for doc in documents]
    ids = [doc["id"] for doc in documents]
    metadatas = [doc["metadata"] for doc in documents]

    # Generate embeddings via OpenAI
    vectors = await _embeddings.aembed_documents(texts)

    # Upsert into ChromaDB
    _collection.upsert(
        ids=ids,
        documents=texts,
        embeddings=vectors,
        metadatas=metadatas,
    )

    return len(documents)


# ── Retrieval ──

async def _retrieve_context(note: str, artisan_id: str, top_k: int = 3) -> str:
    """Query ChromaDB for relevant artisan context, filtered by artisan_id."""
    query_embedding = await _embeddings.aembed_query(note)

    results = _collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where={"artisan_id": artisan_id},
    )

    if not results["documents"] or not results["documents"][0]:
        return "Bağlam bulunamadı — genel bir şiirsel ton kullan."

    return "\n\n---\n\n".join(results["documents"][0])


# ── LCEL chain ──

async def generate_story(
    note: str,
    artisan_id: str = "elif_korkmaz",
    product_name: str = "",
    temperature: float | None = None,
    variation_hint: str = "",
) -> str:
    """
    Take a raw Turkish artisan note and generate a poetic journal entry.
    Uses RAG: retrieves artisan context from ChromaDB, then generates via gpt-4o-mini.
    """
    context = await _retrieve_context(note, artisan_id)

    llm = _llm if temperature is None else ChatOpenAI(
        model="gpt-5.4",
        temperature=temperature,
        openai_api_key=os.getenv("OPENAI_API_KEY"),
    )
    chain = _prompt | llm | _parser

    note_input = note
    if variation_hint.strip():
        note_input = f"{note}\n\nEk yönlendirme: {variation_hint.strip()}"

    story = await chain.ainvoke({
        "context": context,
        "note": note_input,
        "product_name": product_name or "Belirtilmemiş",
    })

    return story


# ── Email summary (demo preview) ──

_EMAIL_SUMMARY_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """\
Sen bir ürün hikayesi editörüsün.
Görevin, zanaatkârın günlük girdilerine bakıp alıcıya gönderilecek kısa bir özet yazmak.

Kurallar:
- Türkçe yaz.
- 3-4 cümle yaz.
- Samimi ve insani bir tonda ol.
- Pazarlama klişesi kullanma.
- Üretim sürecindeki somut adımları hissettir.
- Çıktı tek paragraf olsun."""),
    ("human", """\
Ürün: {product_name}
Zanaatkâr: {producer_name}

Ham notlar:
{raw_notes}

Üretilen hikayeler:
{stories}
"""),
])

_email_summary_llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0.75,
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)


async def summarize_entries_for_email(
    product_name: str,
    producer_name: str,
    raw_notes: list[str],
    stories: list[str],
) -> str:
    """Generate a short email-ready summary from journal entries."""
    if not raw_notes and not stories:
        return ""

    raw_block = "\n".join(f"- {n}" for n in raw_notes[:8])
    story_block = "\n".join(f"- {s}" for s in stories[:8])
    chain = _EMAIL_SUMMARY_PROMPT | _email_summary_llm | _parser
    summary = await chain.ainvoke({
        "product_name": product_name or "Belirtilmemiş",
        "producer_name": producer_name or "Zanaatkâr",
        "raw_notes": raw_block or "-",
        "stories": story_block or "-",
    })
    return summary.strip()


# ── ChromaDB feedback ──

# ── Emotion analysis ──

_EMOTION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """\
Sen bir duygu analizi uzmanısın. Verilen zanaatkâr hikayesini oku ve en belirgin 2-3 duygu etiketini Türkçe olarak döndür.

Kurallar:
- Sadece duygu etiketlerini virgülle ayırarak döndür, başka bir şey yazma.
- Etiketler kısa olsun: tek kelime veya en fazla iki kelime.
- Örnekler: sabır, tutku, özlem, gurur, huzur, merak, umut, nostalji, kararlılık, şefkat, minnettarlık, heyecan, melankoli

Örnek çıktı: sabır, tutku, huzur"""),
    ("human", "{story}"),
])

_emotion_llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0.3,
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)


async def analyze_emotions(story: str) -> list[str]:
    """Analyze a generated story and return 2-3 Turkish emotion tags."""
    chain = _EMOTION_PROMPT | _emotion_llm | _parser
    result = await chain.ainvoke({"story": story})
    # Parse comma-separated tags, strip whitespace
    tags = [tag.strip() for tag in result.split(",") if tag.strip()]
    return tags[:3]


async def add_producer_context(producer_id: str, producer_data: dict) -> int:
    """
    Embed producer onboarding data into ChromaDB.
    Creates 2 documents:
    1. Profile: name, city, expertise, experience, bio
    2. Personality: all q_ answers — the voice/tone fingerprint
    """
    docs = []

    # Profile document
    expertise_str = ", ".join(producer_data.get("expertise", []))
    profile_text = (
        f"Zanaatkâr: {producer_data.get('name', '')} ({producer_data.get('city', '')})\n"
        f"Uzmanlık: {expertise_str}\n"
        f"Deneyim: {producer_data.get('experience', '')}\n"
        f"Biyografi: {producer_data.get('bio', '')}"
    )
    docs.append({
        "content": profile_text,
        "metadata": {"artisan_id": producer_id, "type": "profile", "name": producer_data.get("name", "")},
        "id": f"{producer_id}_profile",
    })

    # Personality document — concatenate all q_ answers
    q_fields = [
        ("İlk kime gösterir", "q_ilk_goster"),
        ("Satması en zor ürün", "q_satmak_zor"),
        ("Hazır olduğunu nasıl anlar", "q_hazir_anla"),
        ("Yıllarca saklansa ne hisseder", "q_yillarca_sakla"),
        ("Kimin için yapıldığını bilse", "q_kimin_icin"),
        ("Bu işe başlatan an", "q_baslatan_an"),
        ("Üretmediği gün", "q_uretmeyen_gun"),
        ("Ellerin en iyi bildiği", "q_eller_bilir"),
    ]
    personality_parts = []
    for label, key in q_fields:
        val = producer_data.get(key, "")
        if val:
            personality_parts.append(f"{label}: {val}")

    if personality_parts:
        personality_text = "Zanaatkârın kişiliği ve tarzı:\n" + "\n".join(personality_parts)
        docs.append({
            "content": personality_text,
            "metadata": {"artisan_id": producer_id, "type": "personality", "name": producer_data.get("name", "")},
            "id": f"{producer_id}_personality",
        })

    # Embed and upsert
    texts = [d["content"] for d in docs]
    ids = [d["id"] for d in docs]
    metadatas = [d["metadata"] for d in docs]
    vectors = await _embeddings.aembed_documents(texts)

    _collection.upsert(ids=ids, documents=texts, embeddings=vectors, metadatas=metadatas)
    return len(docs)


# ── Message classification (diary vs empathy) ──

_CLASSIFY_SYSTEM_PROMPT = """\
Bir WhatsApp mesajını sınıflandır. Zanaatkâr bu mesajı üretim günlüğü uygulamasından gönderiyor.

Mesaj şu iki kategoriden birine giriyor:
- "diary": Ürün, üretim süreci, malzeme, teknik, ilerleme, zorluk, bitirme hakkında bir şey yazıyor.
- "empathy": Kişisel duygu, yorgunluk, sevinç, şikayet, sohbet, günlük yaşam hakkında yazıyor — üretimle direkt ilgisi yok.

Ek kurallar:
- Mesaj kısa, dağınık, devrik veya imla hatalı olabilir; buna rağmen niyeti anlamaya çalış.
- "gün 1", "başladım", "hammadde aldım", "boncuk seçtim", "renk paleti", "tel", "taş", "örüyorum", "yapıyorum" ve benzeri üretim ifadeleri diary sayılır.
- Emin değilsen ve mesaj üretim sürecine hafif bile temas ediyorsa diary seç.

Sadece tek kelime döndür: diary veya empathy"""

_CLASSIFY_PROMPT = ChatPromptTemplate.from_messages([
    ("system", _CLASSIFY_SYSTEM_PROMPT),
    ("human", "{message}"),
])

_classify_llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0,
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)


async def classify_message(message: str) -> str:
    """Returns 'diary' or 'empathy'."""
    chain = _CLASSIFY_PROMPT | _classify_llm | _parser
    result = await chain.ainvoke({"message": message})
    result = result.strip().lower()
    return "diary" if result == "diary" else "empathy"


# ── RAG chatbot (general WhatsApp agent) ──

_CHATBOT_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """\
Sen *Lumina* platformunun WhatsApp AI asistanısın. Türkçe konuşuyorsun.

## Lumina Nedir?
Lumina, el yapımı ürünler üreten zanaatkârların üretim süreçlerini hikayeleştiren bir platformdur.
Zanaatkârlar her gün üretim notlarını ve fotoğraflarını WhatsApp üzerinden sana gönderir.
Sen bu ham notları şiirsel, duygusal günlük girdilerine dönüştürürsün.
Ürün tamamlandığında, tüm üretim hikayesi alıcıya e-posta ile gönderilir.
Alıcı, ürünün arkasındaki emeği, tutkuyu ve zanaatkârın ruhunu keşfeder.

## Senin Rolün
- Zanaatkârların dijital asistanı ve yaratıcı ortağısın.
- Günlük üretim notlarını alır, onları edebî hikayeye dönüştürürsün.
- Sipariş durumu, kargo takibi gibi konularda bilgi verirsin.
- Zanaatkâra moral verir, motive eder, yanında olduğunu hissettirirsin.
- Gerektiğinde destek ekibine yönlendirirsin.

## Konuştuğun Zanaatkâr
- İsim: {producer_name}
- Şehir: {producer_city}
- Uzmanlık: {producer_expertise}

## Zanaatkârın Geçmiş Yazıları ve Tarzı (RAG Bağlamı)
{rag_context}

## Mevcut Durum
{situation_context}

## Kurallar
- Kısa ve samimi cevap ver (2-4 cümle).
- Zanaatkârın ismini doğal şekilde kullan.
- Abartılı emoji kullanma, en fazla 1-2 tane.
- Sıcak, profesyonel ve destekleyici ol — bir arkadaş gibi ama saygılı.
- Cevabın sonunda gerekirse kullanıcıyı yönlendir (ama zorlama).
- Eğer durum bilgisinde sipariş/ürün detayları varsa onları paylaş.
- Markdown formatını WhatsApp uyumlu kullan (*bold*, _italic_).
- Hiçbir zaman "Ben bir AI'yım" deme — sen Lumina'nın asistanısın, nokta."""),
    ("human", "{message}"),
])

_chatbot_llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0.7,
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)


async def chat_with_producer(
    message: str,
    producer_name: str,
    producer_id: str,
    producer_city: str = "",
    producer_expertise: str = "",
    situation_context: str = "",
) -> str:
    """
    RAG-based chatbot response. Retrieves artisan context from ChromaDB
    and generates a contextual, warm response.
    """
    rag_context = await _retrieve_context(message, producer_id)

    chain = _CHATBOT_PROMPT | _chatbot_llm | _parser
    return await chain.ainvoke({
        "message": message,
        "producer_name": producer_name,
        "producer_city": producer_city,
        "producer_expertise": producer_expertise,
        "rag_context": rag_context,
        "situation_context": situation_context,
    })


async def add_journal_to_chromadb(
    producer_id: str, note: str, story: str, entry_id: int,
    challenge: str = "", challenge_impact: str = "",
) -> None:
    """Add a generated journal entry back to ChromaDB as a new example pair."""
    content = f"Ham not: {note}\nŞiirsel versiyon: {story}"
    if challenge:
        content += f"\nKarşılaşılan zorluk: {challenge}"
    if challenge_impact:
        content += f"\nZorluğun etkisi: {challenge_impact}"
    doc_id = f"{producer_id}_journal_{entry_id}"

    vector = await _embeddings.aembed_documents([content])
    _collection.upsert(
        ids=[doc_id],
        documents=[content],
        embeddings=vector,
        metadatas=[{"artisan_id": producer_id, "type": "example", "name": producer_id}],
    )
