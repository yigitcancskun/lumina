"""
Full WhatsApp flow tests — covers the complete artisan diary journey.

Tests the state machine: greeting → buttons → sipariş → diary entries → confirmation → completion.
Uses mocks for Twilio and OpenAI calls.
"""

import asyncio
import json
import os
import sys
import unittest
from unittest.mock import AsyncMock, MagicMock, patch

# Ensure backend directory is in path
sys.path.insert(0, os.path.dirname(__file__))

# Set env vars before importing modules
os.environ.setdefault("OPENAI_API_KEY", "test-key")
os.environ.setdefault("TWILIO_ACCOUNT_SID", "test-sid")
os.environ.setdefault("TWILIO_AUTH_TOKEN", "test-token")
os.environ.setdefault("TWILIO_SKIP_VALIDATION", "true")

from database import (
    Base,
    ConversationState,
    JournalEntry,
    Producer,
    Product,
    get_session,
    _engine,
)
from whatsapp_state import (
    get_or_create_state,
    handle_message,
    lookup_producer_by_phone,
    update_state,
)


PHONE = "+905321234567"
PRODUCER_ID = "elif_korkmaz"


class WhatsAppFlowTestBase(unittest.TestCase):
    """Base class with DB setup/teardown and test producer."""

    def setUp(self):
        """Create clean DB and seed test producer."""
        Base.metadata.drop_all(_engine)
        Base.metadata.create_all(_engine)

        session = get_session()
        try:
            producer = Producer(
                id=PRODUCER_ID,
                name="Elif Korkmaz",
                phone_e164=PHONE,
                city="Isparta",
                expertise='["Sabun Yapımı", "Doğal Kozmetik"]',
                experience="10 yıl",
                bio="Doğal sabun zanaatkârı",
            )
            session.add(producer)
            session.commit()
        finally:
            session.close()

    def tearDown(self):
        Base.metadata.drop_all(_engine)

    def _get_state(self) -> ConversationState:
        session = get_session()
        try:
            state = session.query(ConversationState).filter_by(phone_e164=PHONE).first()
            if state:
                session.expunge(state)
            return state
        finally:
            session.close()

    def _get_products(self, status=None):
        session = get_session()
        try:
            q = session.query(Product).filter_by(producer_id=PRODUCER_ID)
            if status:
                q = q.filter_by(status=status)
            products = q.all()
            for p in products:
                session.expunge(p)
            return products
        finally:
            session.close()

    def _get_journal_entries(self):
        session = get_session()
        try:
            entries = (
                session.query(JournalEntry)
                .filter_by(producer_id=PRODUCER_ID)
                .order_by(JournalEntry.day)
                .all()
            )
            for e in entries:
                session.expunge(e)
            return entries
        finally:
            session.close()


class TestLookup(WhatsAppFlowTestBase):
    """Test producer lookup."""

    def test_lookup_existing_producer(self):
        producer = lookup_producer_by_phone(PHONE)
        self.assertIsNotNone(producer)
        self.assertEqual(producer.id, PRODUCER_ID)
        self.assertEqual(producer.name, "Elif Korkmaz")

    def test_lookup_unknown_phone(self):
        producer = lookup_producer_by_phone("+905559999999")
        self.assertIsNone(producer)


class TestStateManagement(WhatsAppFlowTestBase):
    """Test conversation state CRUD."""

    def test_create_state(self):
        state = get_or_create_state(PHONE, PRODUCER_ID)
        self.assertEqual(state.state, "idle")
        self.assertEqual(state.current_day, 0)
        self.assertEqual(state.current_product_name, "")

    def test_update_state(self):
        get_or_create_state(PHONE, PRODUCER_ID)
        update_state(PHONE, state="diary_active", current_product_name="Test Ürün", current_day=3)
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_product_name, "Test Ürün")
        self.assertEqual(state.current_day, 3)


class TestUnknownUser(WhatsAppFlowTestBase):
    """Test messages from unregistered numbers."""

    def test_unknown_number_gets_rejection(self):
        responses = asyncio.run(
            handle_message(
                phone_e164="+905559999999",
                body_text="selam",
                media_url=None,
                media_content_type=None,
            )
        )
        self.assertEqual(len(responses), 1)
        self.assertIn("kayıtlı değil", responses[0])


class TestGreetingFlow(WhatsAppFlowTestBase):
    """Test: selam → welcome template with buttons."""

    def test_greeting_sends_welcome_message(self):
        """selam → should return welcome message with options."""
        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="selam",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        self.assertIn("Lumina", responses[0])
        self.assertIn("Yeni siparişim var mı?", responses[0])
        self.assertIn("Yeni ürün", responses[0])
        self.assertIn("Destek", responses[0])

    def test_merhaba_sends_welcome_message(self):
        """merhaba → should also return welcome message."""
        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="merhaba",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        self.assertIn("Lumina", responses[0])

    def test_hey_sends_welcome_message(self):
        """hey → should also return welcome message."""
        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="hey",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        self.assertIn("Yeni siparişim var mı?", responses[0])


class TestSiparisButtonFlow(WhatsAppFlowTestBase):
    """Test: sipariş button → Mor Menekşe auto-start → diary_active."""

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_siparis_button_creates_product_and_starts_diary(self, mock_chat):
        """Pressing 'Yeni siparişim var mı?' button auto-creates Mor Menekşe and starts diary."""
        mock_chat.return_value = "Harika haber Elif! Mor Menekşe Enerjisi için yeni bir sipariş var!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Yeni siparişim var mı?",
                media_url=None,
                media_content_type=None,
                button_payload="siparis_kontrol",
            )
        )

        # Should get a response about the order
        self.assertEqual(len(responses), 1)
        self.assertIn("Mor Menekşe", responses[0])

        # State should be diary_active with product name set
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_product_name, "Mor Menekşe Enerjisi")
        self.assertEqual(state.current_day, 0)

        # Product should exist in DB
        products = self._get_products(status="in_progress")
        self.assertEqual(len(products), 1)
        self.assertEqual(products[0].name, "Mor Menekşe Enerjisi")

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_siparis_text_also_works(self, mock_chat):
        """Typing 'yeni siparişim var mı' text should also trigger the same flow."""
        mock_chat.return_value = "Evet Elif! Mor Menekşe Enerjisi siparişi geldi!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="yeni siparişim var mı?",
                media_url=None,
                media_content_type=None,
            )
        )

        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_product_name, "Mor Menekşe Enerjisi")

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_siparis_button_no_duplicate_product(self, mock_chat):
        """Pressing sipariş button twice shouldn't create duplicate products."""
        mock_chat.return_value = "Sipariş var!"

        # First press
        asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Yeni siparişim var mı?",
                media_url=None,
                media_content_type=None,
                button_payload="siparis_kontrol",
            )
        )

        # Reset state to idle to simulate pressing again
        update_state(PHONE, state="idle", current_product_name="", current_day=0)

        # Second press
        asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Yeni siparişim var mı?",
                media_url=None,
                media_content_type=None,
                button_payload="siparis_kontrol",
            )
        )

        # Should still only have 1 product
        products = self._get_products(status="in_progress")
        self.assertEqual(len(products), 1)


class TestNewProductFlow(WhatsAppFlowTestBase):
    """Test: 'Yeni ürün' button → awaiting_product_name → diary_active."""

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_yeni_urun_button(self, mock_chat):
        """Pressing 'Yeni ürün paylaş' button transitions to awaiting_product_name."""
        mock_chat.return_value = "Harika! Yeni ürünün adı ne?"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Yeni ürün paylaş",
                media_url=None,
                media_content_type=None,
                button_payload="yeni_urun",
            )
        )

        state = self._get_state()
        self.assertEqual(state.state, "awaiting_product_name")

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_product_name_input(self, mock_chat):
        """After selecting 'Yeni ürün', entering product name starts diary."""
        mock_chat.return_value = "Güzel isim! Hadi başlayalım."

        # Set state to awaiting_product_name
        get_or_create_state(PHONE, PRODUCER_ID)
        update_state(PHONE, state="awaiting_product_name")

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Lavanta Rüyası",
                media_url=None,
                media_content_type=None,
            )
        )

        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_product_name, "Lavanta Rüyası")
        self.assertEqual(state.current_day, 0)

        products = self._get_products(status="in_progress")
        self.assertTrue(any(p.name == "Lavanta Rüyası" for p in products))


class TestDiaryEntryFlow(WhatsAppFlowTestBase):
    """Test: diary_active → photo+text → story generated → confirmation."""

    def _setup_diary_active(self, product_name="Mor Menekşe Enerjisi", day=0):
        """Helper to set state to diary_active."""
        get_or_create_state(PHONE, PRODUCER_ID)
        update_state(
            PHONE,
            state="diary_active",
            current_product_name=product_name,
            current_day=day,
        )
        session = get_session()
        try:
            existing = (
                session.query(Product)
                .filter_by(producer_id=PRODUCER_ID, name=product_name)
                .first()
            )
            if not existing:
                session.add(Product(producer_id=PRODUCER_ID, name=product_name, status="in_progress"))
                session.commit()
        finally:
            session.close()

    @patch("whatsapp_state.download_media", new_callable=AsyncMock)
    @patch("whatsapp_state.add_journal_to_chromadb", new_callable=AsyncMock)
    @patch("whatsapp_state.analyze_emotions", new_callable=AsyncMock)
    @patch("whatsapp_state.generate_story", new_callable=AsyncMock)
    @patch("whatsapp_state.classify_message", new_callable=AsyncMock)
    def test_photo_and_text_generates_story(self, mock_classify, mock_story, mock_emotions, mock_chroma, mock_download):
        """Sending photo + text in diary_active generates a story preview."""
        self._setup_diary_active()

        mock_classify.return_value = "diary"
        mock_story.return_value = "Bugün menekşe yapraklarını özenle topladım, her birini avuçlarımda hissettim..."
        mock_emotions.return_value = ["sabır", "tutku", "huzur"]
        mock_download.return_value = "uploads/test.jpg"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Bugün yaprakları topladım, çok güzel kokuyorlar",
                media_url="https://api.twilio.com/media/test.jpg",
                media_content_type="image/jpeg",
            )
        )

        self.assertEqual(len(responses), 1)
        # Should contain story preview
        self.assertIn("Gün 1", responses[0])
        self.assertIn("Mor Menekşe Enerjisi", responses[0])
        self.assertIn("menekşe", responses[0].lower())
        # Should ask for confirmation
        self.assertIn("evet", responses[0].lower())
        self.assertIn("hayır", responses[0].lower())

        # State should be awaiting_story_confirmation
        state = self._get_state()
        self.assertEqual(state.state, "awaiting_story_confirmation")
        self.assertIsNotNone(state.pending_entry)

        # Photo should have been classified as diary automatically
        mock_classify.assert_not_called()  # photos skip classification

    @patch("whatsapp_state.add_journal_to_chromadb", new_callable=AsyncMock)
    @patch("whatsapp_state.analyze_emotions", new_callable=AsyncMock)
    @patch("whatsapp_state.generate_story", new_callable=AsyncMock)
    @patch("whatsapp_state.classify_message", new_callable=AsyncMock)
    def test_text_only_diary_entry(self, mock_classify, mock_story, mock_emotions, mock_chroma):
        """Text-only message (no photo) classified as diary creates story preview."""
        self._setup_diary_active()

        mock_classify.return_value = "diary"
        mock_story.return_value = "Sabahın ilk ışıklarıyla atölyeme girdim..."
        mock_emotions.return_value = ["kararlılık", "huzur"]

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Sabah erken kalktım atölyeye gittim forma başladım güzel gidiyor",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        self.assertIn("Gün 1", responses[0])
        mock_classify.assert_called_once()

    @patch("whatsapp_state.generate_empathy_response", new_callable=AsyncMock)
    @patch("whatsapp_state.classify_message", new_callable=AsyncMock)
    def test_empathy_message_not_saved(self, mock_classify, mock_empathy):
        """Personal/empathy message should NOT create a diary entry."""
        self._setup_diary_active()

        mock_classify.return_value = "empathy"
        mock_empathy.return_value = "Anlıyorum Elif, herkesin böyle günleri olur. Yarın daha güzel olacak!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Bugün çok yorgunum hiçbir şey yapasım yok",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        self.assertIn("Elif", responses[0])
        # State should still be diary_active (not changed)
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_greeting_in_diary_active_prompts_for_entry(self, mock_chat):
        """Saying 'selam' while in diary_active should ask for photo+note."""
        self._setup_diary_active(day=2)
        mock_chat.return_value = "Hoş geldin Elif! Gün 3 için hazırsın, fotoğrafını bekliyorum!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="selam",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        # State stays diary_active
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")


class TestStoryConfirmation(WhatsAppFlowTestBase):
    """Test: awaiting_story_confirmation → evet/hayır → save/discard."""

    def _setup_pending_story(self, day=1):
        """Set state with a pending story entry."""
        get_or_create_state(PHONE, PRODUCER_ID)
        pending = json.dumps({
            "raw_note": "Bugün yaprakları topladım",
            "story": "Sabahın erken saatlerinde menekşe bahçesine indim...",
            "emotions": ["sabır", "tutku"],
            "photo_path": "uploads/elif_korkmaz/1_test.jpg",
            "day": day,
        }, ensure_ascii=False)
        update_state(
            PHONE,
            state="awaiting_story_confirmation",
            current_product_name="Mor Menekşe Enerjisi",
            current_day=day - 1,
            pending_entry=pending,
        )
        # Create product
        session = get_session()
        try:
            session.add(Product(producer_id=PRODUCER_ID, name="Mor Menekşe Enerjisi", status="in_progress"))
            session.commit()
        finally:
            session.close()

    @patch("whatsapp_state.add_journal_to_chromadb", new_callable=AsyncMock)
    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_confirm_evet_saves_entry(self, mock_chat, mock_chroma):
        """Saying 'evet' saves the journal entry to DB."""
        self._setup_pending_story(day=1)
        mock_chat.return_value = "Harika, Gün 1 kaydedildi!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="evet",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)

        # Entry saved in DB
        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 1)
        self.assertEqual(entries[0].day, 1)
        self.assertEqual(entries[0].product_name, "Mor Menekşe Enerjisi")
        self.assertIn("menekşe", entries[0].generated_story.lower())
        self.assertEqual(entries[0].source, "whatsapp")

        # State back to diary_active with incremented day
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_day, 1)
        self.assertEqual(state.pending_entry, "")

        # ChromaDB feedback called
        mock_chroma.assert_called_once()

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_confirm_hayir_discards_entry(self, mock_chat):
        """Saying 'hayır' discards the pending entry."""
        self._setup_pending_story(day=1)
        mock_chat.return_value = "Tamam, istediğin zaman tekrar gönderebilirsin."

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="hayır",
                media_url=None,
                media_content_type=None,
            )
        )

        # No entry in DB
        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 0)

        # State back to diary_active, day NOT incremented
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.pending_entry, "")

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_confirm_tamam_also_accepts(self, mock_chat):
        """'tamam' should also be accepted as confirmation."""
        self._setup_pending_story(day=1)
        mock_chat.return_value = "Kaydedildi!"

        asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="tamam",
                media_url=None,
                media_content_type=None,
            )
        )

        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 1)


class TestMultipleDiaryEntries(WhatsAppFlowTestBase):
    """Test: multiple diary entries incrementing days correctly."""

    def _setup_diary(self):
        get_or_create_state(PHONE, PRODUCER_ID)
        update_state(
            PHONE,
            state="diary_active",
            current_product_name="Mor Menekşe Enerjisi",
            current_day=0,
        )
        session = get_session()
        try:
            session.add(Product(producer_id=PRODUCER_ID, name="Mor Menekşe Enerjisi", status="in_progress"))
            session.commit()
        finally:
            session.close()

    @patch("whatsapp_state.add_journal_to_chromadb", new_callable=AsyncMock)
    @patch("whatsapp_state.analyze_emotions", new_callable=AsyncMock)
    @patch("whatsapp_state.generate_story", new_callable=AsyncMock)
    @patch("whatsapp_state.classify_message", new_callable=AsyncMock)
    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_three_consecutive_entries(self, mock_chat, mock_classify, mock_story, mock_emotions, mock_chroma):
        """Three entries should create days 1, 2, 3 and increment state.current_day."""
        self._setup_diary()

        mock_classify.return_value = "diary"
        mock_emotions.return_value = ["sabır"]
        mock_chat.return_value = "Kaydedildi!"

        for day_num in range(1, 4):
            mock_story.return_value = f"Gün {day_num} hikayesi..."

            # Send diary entry
            asyncio.run(
                handle_message(
                    phone_e164=PHONE,
                    body_text=f"Gün {day_num} notu: bugün şunu yaptım",
                    media_url=None,
                    media_content_type=None,
                )
            )

            # Verify awaiting confirmation
            state = self._get_state()
            self.assertEqual(state.state, "awaiting_story_confirmation")

            # Confirm
            asyncio.run(
                handle_message(
                    phone_e164=PHONE,
                    body_text="evet",
                    media_url=None,
                    media_content_type=None,
                )
            )

            # Verify day incremented
            state = self._get_state()
            self.assertEqual(state.state, "diary_active")
            self.assertEqual(state.current_day, day_num)

        # Verify all 3 entries in DB
        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 3)
        self.assertEqual([e.day for e in entries], [1, 2, 3])


class TestProductCompletion(WhatsAppFlowTestBase):
    """Test: 'ürünüm tamamlandı' → product completed → state reset."""

    def _setup_completed_diary(self):
        get_or_create_state(PHONE, PRODUCER_ID)
        update_state(
            PHONE,
            state="diary_active",
            current_product_name="Mor Menekşe Enerjisi",
            current_day=5,
        )
        session = get_session()
        try:
            session.add(Product(producer_id=PRODUCER_ID, name="Mor Menekşe Enerjisi", status="in_progress"))
            session.commit()
        finally:
            session.close()

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_product_completion(self, mock_chat):
        """Saying 'ürünüm tamamlandı' completes the product and resets state."""
        self._setup_completed_diary()
        mock_chat.return_value = "Tebrikler Elif! Mor Menekşe Enerjisi tamamlandı!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="ürünüm tamamlandı",
                media_url=None,
                media_content_type=None,
            )
        )

        self.assertEqual(len(responses), 1)
        self.assertIn("tamamlandı", responses[0].lower())

        # Product status should be completed
        products = self._get_products(status="completed")
        self.assertEqual(len(products), 1)
        self.assertEqual(products[0].name, "Mor Menekşe Enerjisi")

        # State should be idle
        state = self._get_state()
        self.assertEqual(state.state, "idle")
        self.assertEqual(state.current_product_name, "")
        self.assertEqual(state.current_day, 0)

    @patch("whatsapp_state.classify_message", new_callable=AsyncMock)
    @patch("whatsapp_state.generate_story", new_callable=AsyncMock)
    @patch("whatsapp_state.analyze_emotions", new_callable=AsyncMock)
    def test_neredeyse_bitti_not_completion(self, mock_emotions, mock_story, mock_classify):
        """'neredeyse bitti' should NOT trigger completion."""
        self._setup_completed_diary()
        mock_classify.return_value = "diary"
        mock_story.return_value = "Test story"
        mock_emotions.return_value = ["heyecan"]

        asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="neredeyse bitti ama son rötuşlar kaldı",
                media_url=None,
                media_content_type=None,
            )
        )

        # Product should NOT be completed
        products = self._get_products(status="in_progress")
        self.assertEqual(len(products), 1)


class TestSupportFlow(WhatsAppFlowTestBase):
    """Test: Destek button."""

    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_destek_button(self, mock_chat):
        mock_chat.return_value = "Destek talebiniz alındı!"

        responses = asyncio.run(
            handle_message(
                phone_e164=PHONE,
                body_text="Destek",
                media_url=None,
                media_content_type=None,
                button_payload="destek_talep",
            )
        )

        self.assertEqual(len(responses), 1)
        state = self._get_state()
        self.assertEqual(state.state, "idle")


class TestFullE2EFlow(WhatsAppFlowTestBase):
    """
    Full end-to-end flow test:
    selam → buttons → sipariş kontrol → diary → photo+note → confirm →
    more entries → product complete
    """

    @patch("whatsapp_state.add_journal_to_chromadb", new_callable=AsyncMock)
    @patch("whatsapp_state.download_media", new_callable=AsyncMock)
    @patch("whatsapp_state.analyze_emotions", new_callable=AsyncMock)
    @patch("whatsapp_state.generate_story", new_callable=AsyncMock)
    @patch("whatsapp_state.classify_message", new_callable=AsyncMock)
    @patch("whatsapp_state.chat_with_producer", new_callable=AsyncMock)
    def test_complete_journey(
        self, mock_chat, mock_classify,
        mock_story, mock_emotions, mock_download, mock_chroma,
    ):
        """Complete artisan journey from greeting to product completion."""
        mock_classify.return_value = "diary"
        mock_emotions.return_value = ["sabır", "tutku"]
        mock_download.return_value = "uploads/test.jpg"

        # ─── Step 1: Greeting → welcome message with options ───
        responses = asyncio.run(
            handle_message(PHONE, "selam", None, None)
        )
        self.assertEqual(len(responses), 1)
        self.assertIn("Yeni siparişim var mı?", responses[0])

        # ─── Step 2: Sipariş kontrol button → diary starts ───
        mock_chat.return_value = "Evet Elif! Mor Menekşe Enerjisi siparişi var! İlk fotoğrafını gönder!"
        responses = asyncio.run(
            handle_message(PHONE, "Yeni siparişim var mı?", None, None, button_payload="siparis_kontrol")
        )
        self.assertEqual(len(responses), 1)
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_product_name, "Mor Menekşe Enerjisi")

        # ─── Step 3: First diary entry (photo + text) ───
        mock_story.return_value = "Menekşe yapraklarını özenle topladım, her biri bir hazine..."
        responses = asyncio.run(
            handle_message(
                PHONE,
                "Bugün menekşe yapraklarını topladım",
                "https://api.twilio.com/media/photo1.jpg",
                "image/jpeg",
            )
        )
        self.assertEqual(len(responses), 1)
        self.assertIn("Gün 1", responses[0])
        self.assertIn("evet", responses[0].lower())
        state = self._get_state()
        self.assertEqual(state.state, "awaiting_story_confirmation")

        # ─── Step 4: Confirm story ───
        mock_chat.return_value = "Harika! Gün 1 kaydedildi. Yarın da bekliyorum!"
        responses = asyncio.run(
            handle_message(PHONE, "evet", None, None)
        )
        state = self._get_state()
        self.assertEqual(state.state, "diary_active")
        self.assertEqual(state.current_day, 1)
        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 1)

        # ─── Step 5: Second diary entry ───
        mock_story.return_value = "İkinci gün, kurutma işlemine başladım..."
        responses = asyncio.run(
            handle_message(
                PHONE,
                "Kurutma işlemi başladı güneşte bıraktım",
                "https://api.twilio.com/media/photo2.jpg",
                "image/jpeg",
            )
        )
        self.assertIn("Gün 2", responses[0])

        # ─── Step 6: Confirm second entry ───
        mock_chat.return_value = "Gün 2 de kaydedildi!"
        asyncio.run(handle_message(PHONE, "evet", None, None))
        state = self._get_state()
        self.assertEqual(state.current_day, 2)
        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 2)

        # ─── Step 7: Third diary entry ───
        mock_story.return_value = "Son rötuşları tamamladım, sabun kalıba döküldü..."
        asyncio.run(
            handle_message(
                PHONE,
                "Son rötuşlar sabunu kalıba döktüm",
                "https://api.twilio.com/media/photo3.jpg",
                "image/jpeg",
            )
        )
        mock_chat.return_value = "Gün 3 kaydedildi!"
        asyncio.run(handle_message(PHONE, "evet", None, None))
        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 3)
        self.assertEqual(state.current_day, 2)  # we haven't refreshed state yet

        # ─── Step 8: Product complete ───
        mock_chat.return_value = "Tebrikler Elif! Mor Menekşe Enerjisi tamamlandı! 🎉"
        responses = asyncio.run(
            handle_message(PHONE, "ürünüm tamamlandı", None, None)
        )
        self.assertEqual(len(responses), 1)

        # Final verification
        state = self._get_state()
        self.assertEqual(state.state, "idle")
        self.assertEqual(state.current_product_name, "")
        self.assertEqual(state.current_day, 0)

        products = self._get_products(status="completed")
        self.assertEqual(len(products), 1)
        self.assertEqual(products[0].name, "Mor Menekşe Enerjisi")

        entries = self._get_journal_entries()
        self.assertEqual(len(entries), 3)
        self.assertEqual([e.day for e in entries], [1, 2, 3])
        self.assertTrue(all(e.source == "whatsapp" for e in entries))

        print("\n✅ Full E2E flow passed: selam → buttons → sipariş → 3 diary entries → product complete")


if __name__ == "__main__":
    unittest.main(verbosity=2)
