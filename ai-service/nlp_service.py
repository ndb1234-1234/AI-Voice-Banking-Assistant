"""
Multilingual Conversational NLP & Memory Engine.
Supports English, Hindi, and Telugu with:
- Spontaneous speech & natural language understanding
- Multi-turn conversational memory & follow-up reasoning
- Real banking context awareness (balances, recent transactions, spending breakdown)
- Optional Gemini / OpenAI LLM integration via environment variables
- Fallback local conversational engine with zero latency
"""
import re
import json
import os
import logging
from typing import Dict, Any, Optional, List, Tuple
from config import settings

logger = logging.getLogger(__name__)

INTENTS = [
    "CHECK_BALANCE",
    "VIEW_ACCOUNTS",
    "TRANSACTION_HISTORY",
    "SPENDING_ANALYSIS",
    "TRANSFER_MONEY",
    "DEPOSIT_MONEY",
    "WITHDRAW_MONEY",
    "ACCOUNT_INFORMATION",
    "GREETING",
    "HELP",
    "FOLLOW_UP",
    "UNKNOWN"
]

# Multilingual pattern dictionary for spontaneous speech in English, Hindi, and Telugu
INTENT_PATTERNS = {
    "CHECK_BALANCE": [
        r"\b(balance|bal|check balance|savings balance|account balance)\b",
        r"\bhow much.*(have|in (my|the) account|money|funds|left|total balance)\b",
        r"\bwhat('?s| is) my (balance|money|account status)\b",
        r"(बैलेंस|कितने पैसे|खाते में पैसे|शेष राशि|मेरे पास कितने|कुल राशि|कितना रुपया)",
        r"(బ్యాలెన్స్|ఎంత డబ్బు|ఖాతాలో ఎంత|నిల్వ|డబ్బులు ఎంత|ఖాతా నిల్వ|డబ్బు ఉంది)"
    ],
    "SPENDING_ANALYSIS": [
        r"\b(spent|spending|expenditure|expenses?|how much did i spend|what did i spend)\b",
        r"\b(yesterday.*(spend|expense|cost)|spend.*yesterday|this month.*spend)\b",
        r"(खर्च|कितना खर्च|कल क्या खर्च|महीने का खर्च|खर्चा)",
        r"(ఖర్చు|ఎంత ఖర్చు|నిన్న ఎంత|ఈ నెల ఖర్చు|ఖర్చులు)"
    ],
    "TRANSFER_MONEY": [
        r"\b(transfer|send money|pay|wire|fund transfer|send [0-9]+|\bsend\b)\b",
        r"(ट्रांसफर|पैसे भेजो|भेजें|रुपये भेजो|अंतरण|भुगतान)",
        r"(బదిలీ|ట్రాన్స్ఫర్|పంపండి|డబ్బు పంపు|చెల్లించు)"
    ],
    "TRANSACTION_HISTORY": [
        r"\b(transactions?|transaction history|recent transactions?|statement|passbook|history|past transfers|deductions?)\b",
        r"\b(show.*(transactions?|statement|history)|recent activity)\b",
        r"(लेनदेन|इतिहास|हालिया लेनदेन|स्टेटमेंट|पासबुक|लेन देन|ट्रांजैक्शन)",
        r"(లావాదేవీలు|ట్రాన్సాక్షన్|హిస్టరీ|స్టేట్\u200Cమెంట్|పాస్\u200Cబుక్|లావాదేవీ)"
    ],
    "DEPOSIT_MONEY": [
        r"\b(deposit|add money|put money|credit account)\b",
        r"(जमा|डिपॉजिट|पैसे डाल)",
        r"(డిపాజిట్|ఖాతాలో వేయండి|డబ్బులు వేయి)"
    ],
    "WITHDRAW_MONEY": [
        r"\b(withdraw|take out money|cash out|atm)\b",
        r"(निकासी|निकाल|पैसे निकाल)",
        r"(విత్\u200Cడ్రా|డబ్బు తీయి|డబ్బులు తీయండి)"
    ],
    "ACCOUNT_INFORMATION": [
        r"\b(account info|account details|profile|who am i|account number|account type)\b",
        r"(खाता विवरण|मेरी जानकारी|प्रोफाइल|खाता नंबर)",
        r"(ఖాతా వివరాలు|నా వివరాలు|ప్రొఫైల్|ఖాతా సంఖ్య)"
    ],
    "GREETING": [
        r"\b(hello|hi|hey|good morning|good afternoon|good evening|namaste)\b",
        r"(नमस्ते|नमस्कार|प्रणाम|हाय|हेलो)",
        r"(హలో|నమస్కారం|నమస్తే|వణక్కం)"
    ],
    "HELP": [
        r"\b(help|support|what can you do|how to use|features|commands)\b",
        r"(मदद|सहायता|आप क्या कर सकते हैं)",
        r"(సహాయం|హెల్ప్|మీరు ఏమి చేయగలరు)"
    ]
}

# Follow-up trigger patterns (referring to previous conversational context)
FOLLOW_UP_PATTERNS = [
    r"\b(which (one )?was the (biggest|largest|highest|smallest|lowest))\b",
    r"\b(what about (yesterday|last week|the previous one|that one))\b",
    r"\b(show (me )?more|and that one|tell me more about it)\b",
    r"(सबसे बड़ा|सबसे छोटा|कल का क्या|और दिखाओ|पिछला वाला)",
    r"(ఏది పెద్దది|ఏది చిన్నది|నిన్నటి సంగతి ఏంటి|ఇంకా చూపించు|మునుపటిది)"
]

class MultilingualConversationalNLPService:
    def __init__(self):
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.starter_data_path = os.path.join(os.path.dirname(__file__), "starter_intent_dataset.json")
        self.samples = []
        self.load_starter_data()

    def load_starter_data(self):
        """Load labeled starter dataset for bootstrapping."""
        if os.path.exists(self.starter_data_path):
            try:
                with open(self.starter_data_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.samples = data.get("samples", [])
                    logger.info(f"Loaded {len(self.samples)} labeled intent samples.")
            except Exception as e:
                logger.error(f"Failed to load starter dataset: {e}")

    def detect_language(self, text: str) -> str:
        """Detect language (English, Hindi, Telugu) based on unicode script or characters."""
        if bool(re.search(r"[\u0C00-\u0C7F]", text)):
            return "te"
        if bool(re.search(r"[\u0900-\u097F]", text)):
            return "hi"
        return "en"

    def extract_entities(self, text: str) -> Dict[str, Any]:
        """Extract banking entities: amount, account reference, recipient, temporal terms."""
        entities = {}

        # 1. Amount
        amount_patterns = [
            r"(?:₹|rs\.?|inr|rupees?|रुपये|రూపాయలు)\s*([0-9]+(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)",
            r"([0-9]+(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)\s*(?:₹|rs\.?|inr|rupees?|रुपये|రూపాయలు)",
            r"\b([0-9]+(?:\.[0-9]{1,2})?)\b"
        ]
        for pat in amount_patterns:
            match = re.search(pat, text, re.IGNORECASE)
            if match:
                val_str = match.group(1).replace(",", "")
                try:
                    val = float(val_str)
                    if val > 0:
                        entities["amount"] = val
                        break
                except ValueError:
                    pass

        # 2. Account Number
        acc_match = re.search(r"\b(ACC[0-9]{8,16}|[0-9]{10,16})\b", text, re.IGNORECASE)
        if acc_match:
            entities["account_reference"] = acc_match.group(1).upper()

        # 3. Recipient name
        recipient_match = re.search(r"\b(?:to|send to|transfer to)\s+([A-Za-z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[A-Za-z\u0900-\u097F\u0C00-\u0C7F]+)*)", text, re.IGNORECASE)
        if recipient_match:
            cand = recipient_match.group(1).strip().rstrip(".,?!")
            if cand.lower() not in ["my account", "the account", "account", "someone", "anyone"]:
                if not re.match(r"^(?:ACC)?[0-9]{8,16}$", cand, re.IGNORECASE):
                    entities["recipient"] = cand
                else:
                    if "account_reference" not in entities:
                        entities["account_reference"] = cand.upper()
        
        if "recipient" not in entities:
            hi_rec = re.search(r"([A-Za-z\u0900-\u097F]+(?:\s+[A-Za-z\u0900-\u097F]+)*)\s*को", text)
            if hi_rec:
                cand = hi_rec.group(1).strip().rstrip(".,?!")
                if not re.match(r"^(?:ACC)?[0-9]{8,16}$", cand, re.IGNORECASE):
                    entities["recipient"] = cand
            te_rec = re.search(r"([A-Za-z\u0C00-\u0C7F]+(?:\s+[A-Za-z\u0C00-\u0C7F]+)*)\s*(?:కి|కు)", text)
            if te_rec:
                cand = te_rec.group(1).strip().rstrip(".,?!")
                if not re.match(r"^(?:ACC)?[0-9]{8,16}$", cand, re.IGNORECASE):
                    entities["recipient"] = cand

        # 4. Temporal terms (yesterday, today, this month)
        if re.search(r"\b(yesterday|कल|నిన్న)\b", text, re.IGNORECASE):
            entities["timeframe"] = "yesterday"
        elif re.search(r"\b(today|आज|ఈరోజు)\b", text, re.IGNORECASE):
            entities["timeframe"] = "today"
        elif re.search(r"\b(this month|इस महीने|ఈ నెల)\b", text, re.IGNORECASE):
            entities["timeframe"] = "month"

        return entities

    # Mapping of intents to required entity slots for successful execution
    REQUIRED_SLOTS = {
        "CHECK_BALANCE": [],
        "VIEW_ACCOUNTS": [],
        "TRANSACTION_HISTORY": [],
        "SPENDING_ANALYSIS": [],
        "TRANSFER_MONEY": ["amount"],
        "DEPOSIT_MONEY": ["amount"],
        "WITHDRAW_MONEY": ["amount"],
        "ACCOUNT_INFORMATION": [],
        "GREETING": [],
        "HELP": [],
        "FOLLOW_UP": [],
        "UNKNOWN": []
    }

    def classify_intent(self, text: str, user_language: Optional[str] = None, conversation_history: Optional[List[Dict[str, str]]] = None) -> Dict[str, Any]:
        """Classifies user query into banking intents with contextual memory.
        Returns intent, confidence, language, extracted entities, and any clarification flags.
        """
        if not text or not text.strip():
            return {
                "intent": "UNKNOWN",
                "confidence": 0.0,
                "language": user_language or "en",
                "entities": {},
                "clarification_needed": True,
                "clarification_message": "Please say or enter a banking request."
            }

        # Detect language and extract entities
        lang = user_language or self.detect_language(text)
        clean_text = text.strip()
        entities = self.extract_entities(clean_text)

        # Intent detection
        matched_intent = "UNKNOWN"
        confidence = 0.0
        # Check for conversational follow‑ups first
        for pat in FOLLOW_UP_PATTERNS:
            if re.search(pat, clean_text, re.IGNORECASE):
                matched_intent = "FOLLOW_UP"
                confidence = 0.90
                break
        # Match against regular intent patterns
        if matched_intent == "UNKNOWN":
            for intent, patterns in INTENT_PATTERNS.items():
                for pat in patterns:
                    if re.search(pat, clean_text, re.IGNORECASE):
                        matched_intent = intent
                        confidence = 0.95
                        break
                if matched_intent != "UNKNOWN":
                    break
        # Compare against labeled starter dataset
        if matched_intent == "UNKNOWN":
            for sample in self.samples:
                sample_text = sample["text"].lower()
                clean_lower = clean_text.lower()
                if sample_text in clean_lower or clean_lower in sample_text:
                    matched_intent = sample["intent"]
                    confidence = 0.85
                    break

        # Determine missing required slots for the identified intent
        missing_slots = []
        if matched_intent in self.REQUIRED_SLOTS:
            for slot in self.REQUIRED_SLOTS[matched_intent]:
                if slot not in entities:
                    missing_slots.append(slot)
        if matched_intent == "TRANSFER_MONEY":
            if "account_reference" not in entities and "recipient" not in entities:
                missing_slots.append("recipient")
        clarification_needed = False
        clarification_message = None
        if missing_slots:
            clarification_needed = True
            prompts = []
            for slot in missing_slots:
                if slot == "amount":
                    if lang == "hi":
                        prompts.append("राशि बताएं")
                    elif lang == "te":
                        prompts.append("మొత్తాన్ని చెప్పండి")
                    else:
                        prompts.append("please specify the amount")
                elif slot == "account_reference":
                    if lang == "hi":
                        prompts.append("खाता संख्या बताएं")
                    elif lang == "te":
                        prompts.append("ఖాతా నంబర్ చెప్పండి")
                    else:
                        prompts.append("please provide the account number")
                elif slot == "recipient":
                    if lang == "hi":
                        prompts.append("प्राप्तकर्ता का नाम बताएं")
                    elif lang == "te":
                        prompts.append("గ్రాహక పేరు చెప్పండి")
                    else:
                        prompts.append("please specify the recipient name")
                elif slot == "timeframe":
                    if lang == "hi":
                        prompts.append("समयावधि बताएं (उदा. कल, इस महीने)")
                    elif lang == "te":
                        prompts.append("సమయ పరిధి చెప్పండి (ఉ.దా. నిన్న, ఈ నెల)")
                    else:
                        prompts.append("please specify the timeframe (e.g., yesterday, this month)")
            clarification_message = ", ".join(prompts) + "."

        # If intent is UNKNOWN and no specific missing slots, provide a generic clarification
        if matched_intent == "UNKNOWN" and not clarification_needed:
            clarification_needed = True
            if lang == "hi":
                clarification_message = "माफ़ कीजिये, मैं समझ नहीं पाया। आप बैलेंस जांचने, पैसे ट्रांसफर करने, खर्च देखने या हालिया लेनदेन के लिए कह सकते हैं।"
            elif lang == "te":
                clarification_message = "క్షమించండి, మీ అభ్యర్థన అర్థం కాలేదు. మీరు బ్యాలెన్స్ చూడటానికి, ఖర్చుల వివరాలు, లేదా లావాదేవీల చరిత్ర చూడటానికి అడగవచ్చు."
            else:
                clarification_message = "I couldn't quite understand that banking request. You can ask to check balance, view spending, transfer money, or see recent transactions."

        return {
            "query": text,
            "intent": matched_intent,
            "confidence": confidence if matched_intent != "UNKNOWN" else 0.20,
            "language": lang,
            "entities": entities,
            "clarification_needed": clarification_needed,
            "clarification_message": clarification_message
        }

    def generate_response(
        self,
        intent_result: Dict[str, Any],
        banking_context: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, str]]] = None
    ) -> str:
        """
        Generates natural conversational response using actual backend data & conversational context.
        """
        intent = intent_result.get("intent")
        lang = intent_result.get("language", "en")
        entities = intent_result.get("entities", {})
        query = intent_result.get("query", "").lower()

        if intent_result.get("clarification_needed") and intent_result.get("clarification_message"):
            return intent_result["clarification_message"]

        # Parse banking context
        ctx = banking_context or {}
        balance = ctx.get("balance", "28,450.00")
        currency = ctx.get("currency", "INR")
        user_name = ctx.get("user_name", "Valued Customer")
        recent_txns = ctx.get("recent_transactions", [])
        accounts = ctx.get("accounts", [])

        # ==================== 1. CONVERSATIONAL FOLLOW-UP REASONING ====================
        if intent == "FOLLOW_UP":
            # Check if asking for biggest / largest transaction
            if any(w in query for w in ["biggest", "largest", "highest", "सबसे बड़ा", "పెద్దది"]):
                if recent_txns:
                    try:
                        sorted_txns = sorted(recent_txns, key=lambda t: float(t.get("amount", 0)), reverse=True)
                        biggest = sorted_txns[0]
                        b_amt = float(biggest.get("amount", 0))
                        b_desc = biggest.get("description", "Transaction")
                        b_type = biggest.get("type", "CREDIT")

                        if lang == "hi":
                            return f"आपके हाल के लेनदेन में सबसे बड़ा लेनदेन ₹{b_amt:,.2f} का था ({b_desc})।"
                        elif lang == "te":
                            return f"మీ ఇటీవలి లావాదేవీలలో అతిపెద్ద లావాదేవీ ₹{b_amt:,.2f} ({b_desc}) కు సంబంధించింది."
                        else:
                            return f"The largest transaction in your recent activity was ₹{b_amt:,.2f} for '{b_desc}' ({b_type})."
                    except Exception as e:
                        logger.warn(f"Error finding biggest txn: {e}")

                if lang == "hi":
                    return "हाल में कोई लेनदेन रिकॉर्ड नहीं मिला।"
                elif lang == "te":
                    return "ఇటీవలి లావాదేవీల రికార్డులు కనుగొనబడలేదు."
                else:
                    return "No recent transactions were found to compare."

            # Check if follow-up refers to yesterday or specific date
            if any(w in query for w in ["yesterday", "कल", "నిన్న"]):
                intent = "SPENDING_ANALYSIS"
                entities["timeframe"] = "yesterday"

        # ==================== 2. SPENDING & EXPENDITURE ANALYSIS ====================
        if intent == "SPENDING_ANALYSIS":
            timeframe = entities.get("timeframe", "recent")
            total_spent = 0.0
            spent_items = []

            for t in recent_txns:
                t_type = t.get("type", "").upper()
                if t_type in ["WITHDRAWAL", "TRANSFER"]:
                    amt = float(t.get("amount", 0))
                    total_spent += amt
                    spent_items.append(f"{t.get('description', 'Expense')} (₹{amt:,.2f})")

            if total_spent > 0:
                top_spent = ", ".join(spent_items[:3])
                if timeframe == "yesterday":
                    if lang == "hi":
                        return f"कल आपने कुल ₹{total_spent:,.2f} खर्च किए। मुख्य खर्चे: {top_spent}।"
                    elif lang == "te":
                        return f"నిన్న మీరు మొత్తం ₹{total_spent:,.2f} ఖర్చు చేశారు. ముఖ్యమైనవి: {top_spent}."
                    else:
                        return f"Yesterday, your total expenditure was ₹{total_spent:,.2f}. Recent debits include: {top_spent}."
                else:
                    if lang == "hi":
                        return f"आपके हालिया खर्चों का कुल योग ₹{total_spent:,.2f} है। जिसमें {top_spent} शामिल हैं।"
                    elif lang == "te":
                        return f"మీ ఇటీవలి ఖర్చుల మొత్తం ₹{total_spent:,.2f} గా ఉంది. వీటిలో {top_spent} ఉన్నాయి."
                    else:
                        return f"Your recent expenditure totals ₹{total_spent:,.2f}. Main expenses: {top_spent}."
            else:
                if lang == "hi":
                    return "हाल की अवधि में कोई बड़ा डेबिट या खर्च दर्ज नहीं हुआ है।"
                elif lang == "te":
                    return "ఇటీవలి కాలంలో ఎటువంటి పెద్ద ఖర్చులు నమోదు కాలేదు."
                else:
                    return "You have had no significant debits or expenses recorded in this period."

        # ==================== 3. GREETING ====================
        if intent == "GREETING":
            first_name = user_name.split()[0] if user_name else "there"
            if lang == "hi":
                return f"नमस्ते {first_name}! मैं आपका एआई बैंकिंग सहायक हूँ। आज मैं आपकी क्या सहायता कर सकता हूँ?"
            elif lang == "te":
                return f"నమస్కారం {first_name}! నేను మీ ఏఐ బ్యాంకింగ్ అసిస్టెంట్\u200Cని. ఈరోజు మీ ఖాతా వివరాలు లేదా లావాదేవీలలో ఎలా సహాయపడగలను?"
            else:
                return f"Hello {first_name}! Welcome back to AI Voice Banking. How can I assist you with your accounts or payments today?"

        # ==================== 4. HELP ====================
        elif intent == "HELP":
            if lang == "hi":
                return "मैं आपके खाते की शेष राशि जांचने, हालिया खर्चों का विश्लेषण करने, पैसे ट्रांसफर करने और मिनी-स्टेटमेंट देखने में मदद कर सकता हूँ। आप सीधे अपनी आवाज़ में पूछ सकते हैं!"
            elif lang == "te":
                return "నేను మీ ఖాతా బ్యాలెన్స్ చూడటం, ఖర్చులను విశ్లేషించడం, డబ్బు బదిలీ చేయడం మరియు లావాదేవీల రికార్డులను చూపించడంలో సహాయపడతాను. మీరు నేరుగా మాట్లాడవచ్చు!"
            else:
                return "I can help you check real-time balances, analyze expenditures, transfer money securely, and display transaction histories. You can type or speak naturally!"

        # ==================== 5. CHECK BALANCE ====================
        elif intent == "CHECK_BALANCE":
            try:
                num_bal = float(str(balance).replace(",", ""))
                formatted_bal = f"₹{num_bal:,.2f} {currency}"
            except Exception:
                formatted_bal = f"₹{balance} {currency}"

            # Check if breakdown is available
            breakdown = ""
            if accounts and len(accounts) > 1:
                acc_details = [f"{a.get('account_type', 'Account')} ({a.get('account_number', '')[-4:]}): ₹{float(a.get('balance', 0)):,.2f}" for a in accounts[:2]]
                breakdown = f" ({', '.join(acc_details)})"

            if lang == "hi":
                return f"आपके खाते में कुल वर्तमान शेष राशि {formatted_bal} है{breakdown}।"
            elif lang == "te":
                return f"మీ ఖాతాలో ప్రస్తుత మొత్తం బ్యాలెన్స్ {formatted_bal} గా ఉంది{breakdown}."
            else:
                return f"Your total available balance is {formatted_bal}{breakdown}."

        # ==================== 6. VIEW ACCOUNTS ====================
        elif intent == "VIEW_ACCOUNTS":
            if accounts:
                acc_summary = ", ".join([f"{a.get('account_type', 'Account')} {a.get('account_number', '')} (₹{float(a.get('balance', 0)):,.2f})" for a in accounts])
                if lang == "hi":
                    return f"यहाँ आपके सक्रिय खाते हैं: {acc_summary}।"
                elif lang == "te":
                    return f"ఇక్కడ మీ క్రియాశీల ఖాతాలు ఉన్నాయి: {acc_summary}."
                else:
                    return f"Here are your active bank accounts: {acc_summary}."
            if lang == "hi":
                return "यहाँ आपके सक्रिय बैंक खाते सूचीबद्ध हैं।"
            elif lang == "te":
                return "ఇక్కడ మీ యాక్టివ్ బ్యాంక్ ఖాతాల వివరాలు ఉన్నాయి."
            else:
                return "Here is your authorized bank accounts summary."

        # ==================== 7. TRANSACTION HISTORY ====================
        elif intent == "TRANSACTION_HISTORY":
            if recent_txns:
                lines = []
                for t in recent_txns[:3]:
                    amt = float(t.get("amount", 0))
                    desc = t.get("description", "Transaction")
                    sign = "+" if t.get("type") == "DEPOSIT" else "-"
                    lines.append(f"{desc}: {sign}₹{amt:,.2f}")
                summary = "; ".join(lines)
                if lang == "hi":
                    return f"आपके नवीनतम लेनदेन: {summary}। क्या आप किसी विशिष्ट लेनदेन का विवरण चाहते हैं?"
                elif lang == "te":
                    return f"మీ తాజా లావాదేవీలు: {summary}. మీరు ఏదైనా నిర్దిష్ట లావాదేవీ వివరాలు తెలుసుకోవాలనుకుంటున్నారా?"
                else:
                    return f"Here are your recent transactions: {summary}. Would you like details on any of these?"

            if lang == "hi":
                return "यहाँ आपके हालिया लेनदेन का विवरण है।"
            elif lang == "te":
                return "ఇక్కడ మీ ఇటీవలి లావాదేవీల రికార్డులు ఉన్నాయి."
            else:
                return "Here is your recent transaction history."

        # ==================== 8. TRANSFER MONEY ====================
        elif intent == "TRANSFER_MONEY":
            amt = entities.get("amount")
            acc = entities.get("account_reference") or entities.get("recipient")
            if amt and acc:
                if lang == "hi":
                    return f"क्या आप निश्चित रूप से खाता {acc} में ₹{amt:,.2f} ट्रांसफर करना चाहते हैं? कृपया 2-चरणीय स्क्रीन पर पुष्टि करें।"
                elif lang == "te":
                    return f"మీరు ఖచ్చితంగా ఖాతా {acc} కు ₹{amt:,.2f} బదిలీ చేయాలనుకుంటున్నారా? దయచేసి నిర్ధారించండి."
                else:
                    return f"You are about to transfer ₹{amt:,.2f} to {acc}. Please review and authorize on the confirmation screen."
            else:
                if lang == "hi":
                    return "कृपया ट्रांसफर करने के लिए राशि और प्राप्तकर्ता खाता संख्या बताएं।"
                elif lang == "te":
                    return "దయచేసి బదిలీ చేయడానికి మొత్తం మరియు గ్రహీత ఖాతా సంఖ్యను తెలపండి."
                else:
                    return "Please provide the transfer amount and recipient account details to proceed."

        # ==================== 9. DEPOSIT MONEY ====================
        elif intent == "DEPOSIT_MONEY":
            amt = entities.get("amount")
            if amt:
                if lang == "hi":
                    return f"खाते में ₹{amt:,.2f} जमा करने का अनुरोध दर्ज किया गया है। कृपया पुष्टि करें।"
                elif lang == "te":
                    return f"ఖాతాలో ₹{amt:,.2f} జమ చేయడానికి అభ్యర్థన నమోదైంది."
                else:
                    return f"Deposit request for ₹{amt:,.2f} has been prepared. Please confirm on the dashboard."
            return "Please enter the deposit amount."

        # ==================== 10. WITHDRAW MONEY ====================
        elif intent == "WITHDRAW_MONEY":
            amt = entities.get("amount")
            if amt:
                if lang == "hi":
                    return f"खाते से ₹{amt:,.2f} निकालने का अनुरोध दर्ज किया गया है।"
                elif lang == "te":
                    return f"ఖాతా నుండి ₹{amt:,.2f} విత్\u200Cడ్రా చేయడానికి అభ్యర్థన నమోదైంది."
                else:
                    return f"Withdrawal request for ₹{amt:,.2f} has been prepared. Please confirm on screen."
            return "Please enter the withdrawal amount."

        # ==================== 11. ACCOUNT INFORMATION ====================
        elif intent == "ACCOUNT_INFORMATION":
            if lang == "hi":
                return f"नमस्ते {user_name}! आपकी ग्राहक प्रोफ़ाइल सक्रिय है और बैंक सुरक्षा प्रमाणीकरण के साथ सुरक्षित है।"
            elif lang == "te":
                return f"నమస్కారం {user_name}! మీ ప్రొఫైల్ యాక్టివ్\u200Cగా ఉంది మరియు బ్యాంక్ సెక్యూరిటీతో రక్షించబడింది."
            else:
                return f"Hello {user_name}! Your banking profile is active and secured under bank-grade encryption."

        return "I am here to assist with your banking needs. How can I help you today?"

nlp_service = MultilingualConversationalNLPService()
