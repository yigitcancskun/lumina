# Lumina

<p align="left">
  <a href="https://github.com/yigitcancskun/lumina"><img src="https://img.shields.io/badge/GitHub-yigitcancskun%2Flumina-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub" /></a>
  <img src="https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square&logo=langchain&logoColor=white" alt="LangChain" />
  <a href="https://lumina-umber-xi.vercel.app"><img src="https://img.shields.io/badge/Live%20demo-000000?style=flat-square&logo=vercel&logoColor=white" alt="Live demo" /></a>
</p>

**A hackathon project that is no longer developed.** Its backend is not running.

[Live demo](https://lumina-umber-xi.vercel.app) (sample data, Turkish interface)

Lumina helps women artisans in Turkey tell the story behind what they make. An artisan sends short daily notes and
photos over WhatsApp, a retrieval-augmented pipeline turns them into story entries with emotion tags, and the buyer
reads them as a page-turning production journal.

Built with Next.js (frontend), FastAPI, SQLite, ChromaDB, LangChain and the OpenAI API (backend), Twilio (WhatsApp)
and Resend (email).

<p align="center"><img src="assets/readme/ana.gif" width="840" alt="A cutaway of a small jewellery workshop in morning light. An artisan sends a photo and a short note, &quot;Today I gave the wire its first curve.&quot; The note goes through a writing desk and becomes a paragraph while the photo waits above an empty journal. Then both settle together on its two facing pages: Day 1, &quot;Today everything began with a curve.&quot;"></p>

Here is that path in the original app, for one day of work: a photo and a short note go in and, once the artisan says
yes, two facing pages of a journal come out. The example comes from the sample data in this repository, translated from
Turkish and shortened; it is not the output of a live model run.

## 1. The note

<p align="center"><img src="assets/readme/gonder.gif" width="840" alt="In a chat that already holds the product name &quot;Mor Menekşe Enerjisi&quot;, the artisan bends a piece of wire, photographs its first curve and sends the photo with a note: &quot;Today I gave the wire its first curve. I was thinking of the leaf veins of the violet.&quot;"></p>

The artisan has already named the product, a necklace called "Mor Menekşe Enerjisi" in the sample, and now sends a
photo of the first curve of wire with a few words about it. The bot takes text and photos from registered numbers; it
does not take voice messages.

## 2. The writing

<p align="center"><img src="assets/readme/yaz.gif" width="840" alt="A note arrives at a writing desk. Three cards come out of a drawer labelled &quot;past writing&quot; and the typewriter writes: &quot;Today everything began with a curve. The raw wire in my hand did not yet know what it would become, but I did.&quot; Three tags follow: excitement, hope, curiosity. The photo stays pegged to a string, away from the desk."></p>

The backend looks up at most three texts stored for the same artisan: earlier entries, the profile or the sign-up
answers. It asks the model for a diary paragraph of three or four sentences, and then for two or three emotion tags.
Only words go to the model; the photo is kept beside them and is not analysed.

## 3. The yes or no

<p align="center"><img src="assets/readme/onay.gif" width="840" alt="The chat shows a draft and asks &quot;Save this to your journal?&quot; The artisan answers &quot;No&quot;, the draft is crumpled and another one arrives. The answer is now &quot;Yes&quot;: the entry goes into the journal as Day 1 and a small copy goes into the &quot;past writing&quot; drawer."></p>

In the chat, nothing enters the journal until the artisan agrees. "No" brings a new draft from the same note; "yes"
saves the day and adds it to the texts that later drafts can draw on.

## 4. The journal

<p align="center"><img src="assets/readme/gunluk.gif" width="840" alt="A journal with the title &quot;The artisan's journal&quot; opens. Day 1 shows the photo and the original note on the left, the story and its tags on the right. The page turns to Day 3, where the photo shows the necklace with its stones set."></p>

Each saved day becomes two pages, the photo with the original note and then the story with its tags. The journal is a
web page; the code that would email a buyer a private link to it was written but is never called.

## Demo mode

By default the frontend runs on sample data. It makes no backend or AI calls, asks for no name, PIN or sign-up, and
shows a finished sample conversation and journal.

```bash
cd frontend
npm install
npm run build && npm start   # http://localhost:1881
```

## Running the original app

The original setup has not been run since the project ended. It needs your own OpenAI key, and Twilio and Resend
accounts for WhatsApp and email.

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --port 8000
```

Backend environment variables (in `backend/.env`): `OPENAI_API_KEY`, `FRONTEND_URL`, `DEMO_PIN_SALT`, `SEED_SECRET`,
`RESEND_API_KEY`, `RESEND_FROM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`,
`TWILIO_CONTENT_SID`.

For the frontend, put these in `frontend/.env.local` before building:

```
NEXT_PUBLIC_USE_BACKEND=true
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

[ABOUTPROJECT.md](ABOUTPROJECT.md) describes the files in detail (in Turkish).
