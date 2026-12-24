"""
AI Voice Banking Assistant - FastAPI AI Microservice.
Integrates Whisper Speech-to-Text, Multilingual NLP Intent Recognition, and Text-to-Speech.
"""
import os
import sys
import json
import logging
import psutil
import torch
from contextlib import asynccontextmanager
from typing import Optional, Dict, Any, List

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import settings
from whisper_service import whisper_service
from nlp_service import nlp_service
from tts_service import tts_service

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("ai_service")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: preload Whisper model
    logger.info("Initializing AI Voice Banking Assistant services...")
    try:
        whisper_service.load_model()
    except Exception as e:
        logger.error(f"Error initializing Whisper model: {e}")
    yield
    # Shutdown
    logger.info("Shutting down AI Voice Banking Assistant services...")

app = FastAPI(
    title="AI Voice Banking Assistant - AI Microservice",
    version="1.0.0",
    description="Multilingual Speech Recognition (Whisper Large v2/Base), Intent NLP, and TTS service",
    lifespan=lifespan
)

# Enable CORS for Spring Boot backend and Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Models
class IntentRequest(BaseModel):
    text: str
    language: Optional[str] = None
    banking_context: Optional[Dict[str, Any]] = None
    conversation_history: Optional[List[Dict[str, str]]] = None

class TTSRequest(BaseModel):
    text: str
    language: Optional[str] = "en"

@app.get("/health")
def health_check():
    """Health check endpoint displaying system memory, device, and model status."""
    memory = psutil.virtual_memory()
    cuda_available = torch.cuda.is_available()
    return {
        "status": "UP",
        "service": "AI Voice Banking Assistant - AI Microservice",
        "device": "cuda" if cuda_available else "cpu",
        "cuda_available": cuda_available,
        "ram_used_percent": memory.percent,
        "ram_available_mb": round(memory.available / (1024 * 1024), 2),
        "whisper_model": whisper_service.model_type,
        "whisper_loaded": whisper_service.is_loaded,
        "supported_languages": settings.supported_languages
    }

@app.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: Optional[str] = Form(None)
):
    """
    Transcribes spoken voice audio file using OpenAI Whisper.
    Supports English, Hindi, Telugu, and other Indian languages.
    """
    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Empty audio file uploaded")

        result = whisper_service.transcribe(content, file.filename or "audio.wav", language)
        return {
            "status": "SUCCESS",
            "filename": file.filename,
            **result
        }
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Transcription error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")

@app.post("/intent")
def classify_intent(request: IntentRequest):
    """
    Classifies banking intent, extracts entities (amount, recipient, account reference),
    and determines if clarification is needed.
    """
    try:
        classification = nlp_service.classify_intent(request.text, request.language)
        response_text = nlp_service.generate_response(classification, request.banking_context)
        return {
            "status": "SUCCESS",
            **classification,
            "assistant_response_text": response_text
        }
    except Exception as e:
        logger.error(f"Intent classification error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Intent classification failed: {str(e)}")

@app.post("/tts")
def synthesize_speech(request: TTSRequest):
    """
    Synthesizes speech audio from text using multilingual TTS (English, Hindi, Telugu).
    Returns base64 encoded audio bytes.
    """
    try:
        result = tts_service.synthesize(request.text, request.language)
        return {
            "status": "SUCCESS" if result.get("success") else "FALLBACK",
            **result
        }
    except Exception as e:
        logger.error(f"TTS synthesis error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"TTS synthesis failed: {str(e)}")

@app.post("/process-text")
def process_text_pipeline(request: IntentRequest):
    """
    End-to-end text pipeline: Intent recognition + Entity extraction + Conversational memory + Assistant response + TTS audio.
    """
    try:
        classification = nlp_service.classify_intent(
            request.text, 
            request.language, 
            conversation_history=request.conversation_history
        )
        assistant_text = nlp_service.generate_response(
            classification, 
            banking_context=request.banking_context,
            conversation_history=request.conversation_history
        )
        tts_result = tts_service.synthesize(assistant_text, classification.get("language", "en"))

        return {
            "status": "SUCCESS",
            "query": request.text,
            "intent": classification["intent"],
            "confidence": classification["confidence"],
            "language": classification["language"],
            "entities": classification["entities"],
            "clarification_needed": classification["clarification_needed"],
            "assistant_response": assistant_text,
            "audio_base64": tts_result.get("audio_base64"),
            "audio_format": tts_result.get("format", "mp3")
        }
    except Exception as e:
        logger.error(f"Text pipeline processing error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

@app.post("/process-voice")
async def process_voice_pipeline(
    file: UploadFile = File(...),
    language: Optional[str] = Form(None),
    balance: Optional[str] = Form(None),
    banking_context_json: Optional[str] = Form(None),
    conversation_history_json: Optional[str] = Form(None)
):
    """
    End-to-end voice pipeline:
    Audio Upload -> Whisper Transcription -> Contextual Intent NLP -> Assistant Response -> Spoken TTS Audio.
    """
    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Empty audio file uploaded")

        # 1. Transcribe with Whisper
        transcription = whisper_service.transcribe(content, file.filename or "audio.wav", language)
        text = transcription.get("text", "")
        detected_lang = transcription.get("detected_language", "en")

        # 2. Parse conversational memory & banking context
        banking_context = {}
        if banking_context_json:
            try:
                banking_context = json.loads(banking_context_json)
            except Exception:
                pass
        if not banking_context and balance:
            banking_context = {"balance": balance}

        conversation_history = []
        if conversation_history_json:
            try:
                conversation_history = json.loads(conversation_history_json)
            except Exception:
                pass

        # 3. Multilingual Intent Classification with memory
        classification = nlp_service.classify_intent(text, detected_lang, conversation_history=conversation_history)

        # 4. Generate Localized Assistant Text using real banking data
        assistant_text = nlp_service.generate_response(
            classification, 
            banking_context=banking_context,
            conversation_history=conversation_history
        )

        # 5. Text-To-Speech Synthesis
        tts_result = tts_service.synthesize(assistant_text, detected_lang)

        return {
            "status": "SUCCESS",
            "transcription": text,
            "detected_language": detected_lang,
            "whisper_model": transcription.get("model_used"),
            "intent": classification["intent"],
            "confidence": classification["confidence"],
            "entities": classification["entities"],
            "clarification_needed": classification["clarification_needed"],
            "assistant_response": assistant_text,
            "audio_base64": tts_result.get("audio_base64"),
            "audio_format": tts_result.get("format", "mp3")
        }
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Voice pipeline error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Voice pipeline failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host=settings.host, port=settings.port, reload=True)
