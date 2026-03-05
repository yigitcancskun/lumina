"""
RAG engine — LCEL chain with ChromaDB retriever and OpenAI generation.
All operations are async. No deprecated LLMChain usage.
"""

import os

import chromadb
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

from seed_data import get_seed_documents

# ── ChromaDB setup (local filesystem only) ──

_client = chromadb.PersistentClient(path="./chroma_db")
_collection = _client.get_or_create_collection(
    name="artisan_contexts",
    metadata={"hnsw:space": "cosine"},
)

_embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small",
    openai_api_key=os.getenv("OPENAI_API_KEY"),
)

# ── Prompt template ──

_SYSTEM_PROMPT = """\
Sen bir zanaatkârın günlük defterini yazan edebiyatçısın.

Görevin:
- Zanaatkârın kısa, ham notunu alıp birinci şahıs, şiirsel, sıcak ve duygusal bir Türkçe günlük girdisine dönüştürmek.
- Orijinal notun ruhunu ve bilgi içeriğini koru, ama daha edebi ve akıcı bir dil kullan.
- Zanaatkârın kendi yazım tarzını taklit et (aşağıdaki bağlamdan öğren).
- 3-5 cümle uzunluğunda yaz.
- Yapay veya abartılı olmaktan kaçın — samimi ve içten ol.

Zanaatkârın tarzı ve geçmiş yazıları:
{context}

Ürün bilgisi: {product_name}"""

_HUMAN_PROMPT = "Zanaatkârın bugünkü ham notu:\n{note}"

_prompt = ChatPromptTemplate.from_messages([
    ("system", _SYSTEM_PROMPT),
    ("human", _HUMAN_PROMPT),
])

_llm = ChatOpenAI(
    model="gpt-4o-mini",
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
) -> str:
    """
    Take a raw Turkish artisan note and generate a poetic journal entry.
    Uses RAG: retrieves artisan context from ChromaDB, then generates via gpt-4o-mini.
    """
    context = await _retrieve_context(note, artisan_id)

    chain = (
        RunnablePassthrough()
        | _prompt
        | _llm
        | _parser
    )

    story = await chain.ainvoke({
        "context": context,
        "note": note,
        "product_name": product_name or "Belirtilmemiş",
    })

    return story


# ── ChromaDB feedback ──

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


async def add_journal_to_chromadb(producer_id: str, note: str, story: str, entry_id: int) -> None:
    """Add a generated journal entry back to ChromaDB as a new example pair."""
    content = f"Ham not: {note}\nŞiirsel versiyon: {story}"
    doc_id = f"{producer_id}_journal_{entry_id}"

    vector = await _embeddings.aembed_documents([content])
    _collection.upsert(
        ids=[doc_id],
        documents=[content],
        embeddings=vector,
        metadatas=[{"artisan_id": producer_id, "type": "example", "name": producer_id}],
    )
