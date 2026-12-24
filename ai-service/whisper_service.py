"""
Speech-to-Text Service using OpenAI Whisper.
Loads model once at startup and performs transcription with language detection.
"""
import io
import os
import time
import tempfile
import logging
from typing import Dict, Any, Optional
import torch
import whisper

from config import settings

logger = logging.getLogger(__name__)

SUPPORTED_AUDIO_EXTENSIONS = {".wav", ".mp3", ".ogg", ".webm", ".m4a", ".flac", ".aac"}

class WhisperService:
    def __init__(self):
        self.model = None
        self.model_name = settings.whisper_model
        # Normalize huggingface model name if provided
        if "whisper-large-v2" in self.model_name.lower():
            self.model_type = "large-v2"
        else:
            self.model_type = self.model_name

        self.device = "cuda" if torch.cuda.is_available() and settings.whisper_device == "cuda" else "cpu"
        self.is_loaded = False

    def load_model(self):
        """Load Whisper model into memory once."""
        if self.is_loaded:
            return

        logger.info(f"Loading Whisper model '{self.model_type}' on device '{self.device}'...")
        start_time = time.time()
        try:
            self.model = whisper.load_model(self.model_type, device=self.device)
            self.is_loaded = True
            logger.info(f"Whisper model loaded successfully in {time.time() - start_time:.2f}s")
        except Exception as e:
            logger.warning(f"Could not load requested model '{self.model_type}': {e}. Falling back to 'base' model.")
            self.model = whisper.load_model("base", device=self.device)
            self.model_type = "base"
            self.is_loaded = True
            logger.info(f"Fallback Whisper 'base' loaded in {time.time() - start_time:.2f}s")

    def validate_audio(self, filename: str, file_size_bytes: int):
        """Validate audio file extension and file size."""
        ext = os.path.splitext(filename)[1].lower()
        if ext not in SUPPORTED_AUDIO_EXTENSIONS:
            raise ValueError(
                f"Unsupported audio format '{ext}'. Supported formats: {', '.join(sorted(SUPPORTED_AUDIO_EXTENSIONS))}"
            )

        max_bytes = settings.max_audio_size_mb * 1024 * 1024
        if file_size_bytes > max_bytes:
            raise ValueError(
                f"File size ({file_size_bytes / (1024*1024):.2f}MB) exceeds the maximum limit of {settings.max_audio_size_mb}MB"
            )

    def transcribe(self, audio_bytes: bytes, filename: str, language: Optional[str] = None) -> Dict[str, Any]:
        """Transcribe audio bytes using Whisper and return text, detected language, and duration."""
        if not self.is_loaded:
            self.load_model()

        self.validate_audio(filename, len(audio_bytes))

        # Write to temporary file for Whisper processing
        ext = os.path.splitext(filename)[1].lower() or ".wav"
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        try:
            start_time = time.time()
            transcribe_options = {"fp16": False if self.device == "cpu" else True}
            if language:
                transcribe_options["language"] = language

            result = self.model.transcribe(tmp_path, **transcribe_options)
            elapsed = time.time() - start_time

            detected_lang = result.get("language", "en")
            text = result.get("text", "").strip()

            return {
                "text": text,
                "detected_language": detected_lang,
                "model_used": self.model_type,
                "processing_time_sec": round(elapsed, 3),
                "segments_count": len(result.get("segments", []))
            }
        finally:
            if os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except Exception:
                    pass

whisper_service = WhisperService()
