import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api/apiClient';
import { AnimatedRobot } from '../components/AnimatedRobot';
import { 
  Mic, 
  MicOff, 
  Sparkles, 
  Volume2, 
  Activity, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  FileAudio, 
  RefreshCw,
  Zap,
  Globe,
  Database,
  Radio,
  Sliders,
  Check
} from 'lucide-react';

export const VoiceStudioPage = ({ currentLang = 'en', onSelectLang }) => {
  const [selectedLang, setSelectedLang] = useState(currentLang || 'en');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiHealth, setAiHealth] = useState(null);

  // Results
  const [transcription, setTranscription] = useState('');
  const [intentData, setIntentData] = useState(null);
  const [assistantResponse, setAssistantResponse] = useState('');
  const [audioBase64, setAudioBase64] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Robot State
  const [robotStatus, setRobotStatus] = useState('idle');
  const [robotPrompt, setRobotPrompt] = useState('AI Voice Testing Studio Ready. Speak or upload audio to inspect Whisper & IndicBERT.');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    fetchAiHealth();
  }, []);

  const fetchAiHealth = async () => {
    try {
      const health = await api.checkAiServiceHealth();
      setAiHealth(health);
    } catch (e) {
      setAiHealth({ status: 'DOWN', error: e.message });
    }
  };

  const startVoiceRecording = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        await processAudio(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      setRobotStatus('listening');
      setRobotPrompt('Listening closely to your voice input...');

      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Mic access error:', err);
      setErrorMsg('Microphone access denied. Please grant permission.');
      setRobotStatus('error');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const processAudio = async (audioBlob) => {
    setIsProcessing(true);
    setRobotStatus('thinking');
    setRobotPrompt('Transcribing with Whisper model and evaluating intent with IndicBERT...');

    try {
      const res = await api.processVoiceAudio(audioBlob, 'studio_sample.wav', selectedLang);

      setTranscription(res.transcribedText || 'No speech detected');
      setAssistantResponse(res.assistantResponse || 'Processed.');
      setIntentData({
        intent: res.intent,
        language: res.detectedLanguage,
        status: res.processingStatus
      });

      if (res.audioBase64) {
        setAudioBase64(res.audioBase64);
        setRobotStatus('speaking');
      } else {
        setRobotStatus('success');
      }

      setRobotPrompt(res.assistantResponse || 'Audio processed successfully.');
    } catch (err) {
      console.error('Audio processing error:', err);
      setErrorMsg(err.message || 'Failed to process voice audio.');
      setRobotStatus('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setErrorMsg(null);
    await processAudio(file);
  };

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '1.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Header Banner */}
      <div className="fintech-card" style={{ 
        padding: '1.75rem 2rem', 
        background: 'linear-gradient(135deg, rgba(95, 37, 159, 0.22) 0%, rgba(11, 19, 41, 0.95) 100%)',
        border: '1px solid rgba(95, 37, 159, 0.35)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #5f259f, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={18} color="#fff" />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
                AI Voice & Multilingual Studio
              </h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
              Diagnostic & Research Workbench: Real-time Whisper STT, IndicBERT multilingual intent detection, & neural TTS
            </p>
          </div>

          {/* AI Microservice Health Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.5rem 1rem',
            borderRadius: '999px',
            background: aiHealth?.status === 'UP' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            border: `1px solid ${aiHealth?.status === 'UP' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
          }}>
            <Activity size={15} color={aiHealth?.status === 'UP' ? '#10b981' : '#ef4444'} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: aiHealth?.status === 'UP' ? '#10b981' : '#ef4444' }}>
              FastAPI AI Service: {aiHealth?.status || 'CHECKING...'}
            </span>
            {aiHealth?.whisper_model && (
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                ({aiHealth.whisper_model.toUpperCase()} on {aiHealth.device.toUpperCase()})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Left Column: Animated Robot Showcase */}
        <div className="fintech-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <AnimatedRobot
            status={robotStatus}
            prompt={robotPrompt}
            audioBase64={audioBase64}
            size="large"
            enableCursorTracking={true}
          />

          {/* Studio Controls */}
          <div style={{ marginTop: '2rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* Language Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
              <Globe size={16} color="#7c3aed" />
              <label style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Language:</label>
              <select
                value={selectedLang}
                onChange={(e) => {
                  setSelectedLang(e.target.value);
                  if (onSelectLang) onSelectLang(e.target.value);
                }}
                className="fintech-input"
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}
              >
                <option value="en">English (India/US)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>

            {/* Mic Record Button */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '0.5rem' }}>
              <button
                onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                disabled={isProcessing}
                style={{
                  padding: '0.85rem 1.8rem',
                  borderRadius: '12px',
                  border: isRecording ? '2px solid #ef4444' : '1px solid rgba(95, 37, 159, 0.4)',
                  background: isRecording ? 'rgba(239, 68, 68, 0.25)' : 'linear-gradient(135deg, #5f259f, #7c3aed)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  boxShadow: isRecording ? '0 0 20px rgba(239, 68, 68, 0.5)' : '0 4px 16px rgba(95, 37, 159, 0.35)',
                  transition: 'all 0.2s ease'
                }}
              >
                {isRecording ? <MicOff size={19} /> : <Mic size={19} />}
                <span>{isRecording ? `Stop Recording (${recordSeconds}s)` : 'Speak with Assistant'}</span>
              </button>
            </div>

            {/* Audio File Upload Alternative */}
            <div style={{ textAlign: 'center', marginTop: '0.4rem' }}>
              <label style={{ cursor: 'pointer', fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <FileAudio size={14} />
                <span>Or upload an audio sample (.wav / .mp3)</span>
                <input type="file" accept="audio/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Real-time Inspection Pipeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Step 1: Whisper Transcription */}
          <div className="fintech-card" style={{ padding: '1.5rem', borderLeft: '4px solid #0284c7' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <Cpu size={18} color="#0284c7" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                1. Whisper Speech-To-Text Output
              </h3>
            </div>
            <div style={{
              background: 'var(--bg-elevated)',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              minHeight: '60px',
              color: transcription ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: '0.9rem',
              fontStyle: transcription ? 'normal' : 'italic'
            }}>
              {transcription || 'Spoken transcription will appear here in real-time...'}
            </div>
          </div>

          {/* Step 2: IndicBERT / NLP Intent Classification */}
          <div className="fintech-card" style={{ padding: '1.5rem', borderLeft: '4px solid #7c3aed' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <Sparkles size={18} color="#7c3aed" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                2. Intent & Entity Extraction
              </h3>
            </div>
            {intentData ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', background: 'var(--bg-elevated)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>CLASSIFIED INTENT</span>
                  <strong style={{ color: '#a78bfa', fontSize: '0.92rem', fontFamily: 'monospace' }}>{intentData.intent}</strong>
                </div>
                <div style={{ borderLeft: '1px solid var(--border-subtle)', paddingLeft: '1rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>DETECTED LANGUAGE</span>
                  <strong style={{ color: '#10b981', fontSize: '0.92rem' }}>{intentData.language?.toUpperCase()}</strong>
                </div>
                <div style={{ borderLeft: '1px solid var(--border-subtle)', paddingLeft: '1rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>PROCESSING STATUS</span>
                  <strong style={{ color: '#38bdf8', fontSize: '0.92rem' }}>{intentData.status}</strong>
                </div>
              </div>
            ) : (
              <div style={{ background: 'var(--bg-elevated)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                Intent categorization pending speech input...
              </div>
            )}
          </div>

          {/* Step 3: Text-To-Speech Response */}
          <div className="fintech-card" style={{ padding: '1.5rem', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <Volume2 size={18} color="#10b981" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                3. Assistant Spoken Response
              </h3>
            </div>
            <div style={{
              background: 'var(--bg-elevated)',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              color: assistantResponse ? '#10b981' : 'var(--text-muted)',
              fontSize: '0.9rem',
              fontWeight: 500
            }}>
              {assistantResponse || 'Assistant speech synthesis will automatically play through the robot.'}
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div style={{ padding: '0.8rem 1.2rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem' }}>
              <AlertCircle size={17} />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
