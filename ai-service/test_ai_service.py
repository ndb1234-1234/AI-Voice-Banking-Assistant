"""
Automated unit and integration test suite for the AI Microservice.
Tests health check, intent classification, entity extraction, ambiguity handling, and TTS.
"""
import unittest
from nlp_service import nlp_service
from tts_service import tts_service

class TestAIService(unittest.TestCase):

    def test_intent_balance_english(self):
        result = nlp_service.classify_intent("What is my current balance?", "en")
        self.assertEqual(result["intent"], "CHECK_BALANCE")
        self.assertFalse(result["clarification_needed"])

    def test_intent_balance_hindi(self):
        result = nlp_service.classify_intent("मेरा बैलेंस क्या है?", "hi")
        self.assertEqual(result["intent"], "CHECK_BALANCE")

    def test_intent_balance_telugu(self):
        result = nlp_service.classify_intent("నా ఖాతా బ్యాలెన్స్ ఎంత?", "te")
        self.assertEqual(result["intent"], "CHECK_BALANCE")

    def test_intent_transfer_with_entities(self):
        result = nlp_service.classify_intent("Transfer 1500 rupees to account ACC123456789012", "en")
        self.assertEqual(result["intent"], "TRANSFER_MONEY")
        self.assertEqual(result["entities"].get("amount"), 1500.0)
        self.assertEqual(result["entities"].get("account_reference"), "ACC123456789012")
        self.assertFalse(result["clarification_needed"])

    def test_intent_transfer_ambiguity_needs_clarification(self):
        result = nlp_service.classify_intent("Transfer money", "en")
        self.assertEqual(result["intent"], "TRANSFER_MONEY")
        self.assertTrue(result["clarification_needed"])
        self.assertIn("specify", result["clarification_message"].lower())

    def test_intent_transactions_hindi(self):
        result = nlp_service.classify_intent("मेरे हालिया लेनदेन दिखाओ", "hi")
        self.assertEqual(result["intent"], "TRANSACTION_HISTORY")

    def test_intent_greeting_telugu(self):
        result = nlp_service.classify_intent("హలో నమస్కారం", "te")
        self.assertEqual(result["intent"], "GREETING")

    def test_intent_help(self):
        result = nlp_service.classify_intent("What can you do?", "en")
        self.assertEqual(result["intent"], "HELP")

    def test_tts_english_synthesis(self):
        res = tts_service.synthesize("Welcome to AI Voice Banking", "en")
        self.assertTrue(res["success"])
        self.assertIsNotNone(res["audio_base64"])
        self.assertIn(res["format"], ["mp3", "wav"])

    def test_tts_caching(self):
        res1 = tts_service.synthesize("Hello customer", "en")
        res2 = tts_service.synthesize("Hello customer", "en")
        self.assertTrue(res2.get("cached", False))

    def test_tts_empty_text_fallback(self):
        res = tts_service.synthesize("", "en")
        self.assertFalse(res["success"])
        self.assertIsNone(res["audio_base64"])

    def test_spontaneous_speech_balance(self):
        # Spontaneous English
        r_en = nlp_service.classify_intent("How much money do I have in my account?", "en")
        self.assertEqual(r_en["intent"], "CHECK_BALANCE")

        # Spontaneous Telugu
        r_te = nlp_service.classify_intent("నా అకౌంట్లో ఎంత డబ్బు ఉంది?", "te")
        self.assertEqual(r_te["intent"], "CHECK_BALANCE")

        # Spontaneous Hindi
        r_hi = nlp_service.classify_intent("मेरे खाते में कितने पैसे हैं?", "hi")
        self.assertEqual(r_hi["intent"], "CHECK_BALANCE")

    def test_spontaneous_spending_analysis(self):
        r1 = nlp_service.classify_intent("What did I spend yesterday?", "en")
        self.assertEqual(r1["intent"], "SPENDING_ANALYSIS")

        r2 = nlp_service.classify_intent("ఈ నెల నేను ఎంత ఖర్చు చేశాను?", "te")
        self.assertEqual(r2["intent"], "SPENDING_ANALYSIS")

        r3 = nlp_service.classify_intent("मुझे पिछले महीने के ट्रांजैक्शन दिखाओ", "hi")
        self.assertEqual(r3["intent"], "TRANSACTION_HISTORY")

    def test_conversational_follow_up_memory(self):
        # Follow-up: "Which one was the biggest?" with banking context
        r_follow = nlp_service.classify_intent("Which one was the biggest?", "en")
        self.assertEqual(r_follow["intent"], "FOLLOW_UP")

        context = {
            "recent_transactions": [
                {"description": "TechCorp Salary", "amount": 25000.0, "type": "DEPOSIT"},
                {"description": "Grocery", "amount": 1250.0, "type": "TRANSFER"},
                {"description": "ATM", "amount": 2000.0, "type": "WITHDRAWAL"}
            ]
        }
        resp = nlp_service.generate_response(r_follow, context)
        self.assertIn("25,000", resp)
        self.assertIn("TechCorp Salary", resp)

    def test_voice_transfer_cases(self):
        # Case 1: "Transfer 500 rupees to Rahul Sharma."
        r1 = nlp_service.classify_intent("Transfer 500 rupees to Rahul Sharma.", "en")
        self.assertEqual(r1["intent"], "TRANSFER_MONEY")
        self.assertEqual(r1["entities"].get("amount"), 500.0)
        self.assertEqual(r1["entities"].get("recipient"), "Rahul Sharma")
        self.assertFalse(r1["clarification_needed"])
        resp1 = nlp_service.generate_response(r1)
        self.assertIn("500.00", resp1)
        self.assertIn("Rahul Sharma", resp1)
        self.assertIn("confirmation screen", resp1)

        # Case 2: "Send 1000 rupees to Rahul."
        r2 = nlp_service.classify_intent("Send 1000 rupees to Rahul.", "en")
        self.assertEqual(r2["intent"], "TRANSFER_MONEY")
        self.assertEqual(r2["entities"].get("amount"), 1000.0)
        self.assertEqual(r2["entities"].get("recipient"), "Rahul")
        self.assertFalse(r2["clarification_needed"])
        resp2 = nlp_service.generate_response(r2)
        self.assertIn("1,000.00", resp2)
        self.assertIn("Rahul", resp2)

        # Case 3: Missing recipient -> clarification needed, no transfer
        r3 = nlp_service.classify_intent("Transfer 500 rupees", "en")
        self.assertEqual(r3["intent"], "TRANSFER_MONEY")
        self.assertTrue(r3["clarification_needed"])
        self.assertNotIn("recipient", r3["entities"])

        # Case 4: Missing amount -> clarification needed, no transfer
        r4 = nlp_service.classify_intent("Transfer to Rahul Sharma", "en")
        self.assertEqual(r4["intent"], "TRANSFER_MONEY")
        self.assertTrue(r4["clarification_needed"])
        self.assertNotIn("amount", r4["entities"])

if __name__ == "__main__":
    unittest.main()
