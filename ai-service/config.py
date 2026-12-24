"""
Configuration settings for the AI Voice Banking Assistant AI Service.
"""
import os
from pydantic import BaseModel

class Settings(BaseModel):
    # Service settings
    host: str = os.getenv("AI_SERVICE_HOST", "0.0.0.0")
    port: int = int(os.getenv("AI_SERVICE_PORT", "8000"))
    environment: str = os.getenv("ENVIRONMENT", "development")

    # Whisper Speech Recognition Settings
    # Supports: 'tiny', 'base', 'small', 'medium', 'large-v2', 'openai/whisper-large-v2'
    # Default is 'base' for fast local inference on standard CPU/RAM, easily set to 'openai/whisper-large-v2' via env
    whisper_model: str = os.getenv("WHISPER_MODEL", "base")
    whisper_device: str = os.getenv("WHISPER_DEVICE", "cpu")  # 'cuda' or 'cpu'
    max_audio_size_mb: int = int(os.getenv("MAX_AUDIO_SIZE_MB", "25"))
    max_audio_duration_seconds: int = int(os.getenv("MAX_AUDIO_DURATION_SEC", "120"))
    request_timeout_seconds: int = int(os.getenv("REQUEST_TIMEOUT_SEC", "60"))

    # NLP & Intent Recognition Settings
    # IndicBERT evaluation / Multilingual Transformer model identifier
    indic_bert_model: str = os.getenv("INDIC_BERT_MODEL", "ai4bharat/indic-bert")
    multilingual_nlp_model: str = os.getenv("MULTILINGUAL_NLP_MODEL", "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
    intent_confidence_threshold: float = float(os.getenv("INTENT_CONFIDENCE_THRESHOLD", "0.60"))

    # Text-To-Speech Settings
    tts_engine: str = os.getenv("TTS_ENGINE", "gtts")  # 'gtts', 'edge-tts', 'offline'
    default_language: str = os.getenv("DEFAULT_LANGUAGE", "en")
    supported_languages: list[str] = ["en", "hi", "te", "ta", "kn", "mr", "bn"]

settings = Settings()
