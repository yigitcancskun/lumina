"""
Regression tests for prompt intent in rag_engine.

These tests guard the prompt contract for diary text enrichment so it does not
drift back toward unrelated order-handling behavior.
"""

import os
import sys
import unittest

os.environ.setdefault("OPENAI_API_KEY", "test-key")

sys.path.insert(0, os.path.dirname(__file__))

import rag_engine


class TestRagEnginePrompts(unittest.TestCase):
    def test_story_prompt_targets_text_enrichment(self):
        prompt = rag_engine._SYSTEM_PROMPT

        self.assertIn("Yazım, noktalama ve anlatım bozukluklarını sessizce düzelt.", prompt)
        self.assertIn("Tam olarak 3 veya 4 cümle yaz.", prompt)
        self.assertIn("Çıktı tek paragraf olsun.", prompt)
        self.assertNotIn("ÖNCELİKLİ VAZİFE", prompt)

    def test_classification_prompt_handles_broken_diary_inputs(self):
        prompt = rag_engine._CLASSIFY_SYSTEM_PROMPT

        self.assertIn("Mesaj kısa, dağınık, devrik veya imla hatalı olabilir", prompt)
        self.assertIn("hammadde aldım", prompt)
        self.assertIn("Emin değilsen", prompt)


if __name__ == "__main__":
    unittest.main()
