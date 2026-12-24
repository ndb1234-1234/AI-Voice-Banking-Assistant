import React, { useState, useEffect, useRef } from 'react';
import { AnimatedRobot } from './AnimatedRobot';
import { api } from '../api/apiClient';
import { 
  Mic, 
  MicOff, 
  Send, 
  X, 
  MessageSquare, 
  Sparkles, 
  Volume2, 
  CornerDownRight, 
  Move, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  RefreshCw,
  Globe,
  Trash2,
  Square,
  Navigation,
  Compass
} from 'lucide-react';

/**
 * AI Voice Banking Assistant - Floating Assistant & Cursor-Following Flying Robot
 * Features:
 * - Real-time Cursor-Following Flying Mode across the application browser viewport!
 * - Smooth LERP physics interpolation via requestAnimationFrame
 * - Intelligent trailing offset so the robot never covers buttons or blocks user clicks
 * - Idle floating hover state when cursor stops moving
 * - Toggle for Cursor Flight (Flying vs Fixed Corner Docking)
 * - Live animated audio waveform with 24 frequency bars during recording
 * - Multilingual support (English, Hindi, Telugu) with automatic language detection
 * - Interruption support: Stop Speaking button halts active TTS playback
 * - Multi-turn conversational memory & banking action execution
 */
export const FloatingVoiceAssistant = ({ onActionTriggered, currentLang = 'en', onSelectLang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [robotStatus, setRobotStatus] = useState('greeting');
  const [robotPrompt, setRobotPrompt] = useState('Welcome! How can I assist your banking today?');
  const [audioBase64, setAudioBase64] = useState(null);

  // Flight & Positioning states
  // mode: 'flying' (follows cursor across viewport) | 'docked' (stays in chosen corner)
  const [flightMode, setFlightMode] = useState('docked');
  const [dockCorner, setDockCorner] = useState('bottom-right'); // 'bottom-right' | 'bottom-left' | 'top-right'
  const [flyingCoords, setFlyingCoords] = useState({ x: window.innerWidth - 180, y: window.innerHeight - 240 });
  const [isHoveringRobot, setIsHoveringRobot] = useState(false);

  // Chat & Voice states
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(currentLang || 'en');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  // Refs
  const audioPlayerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const messagesEndRef = useRef(null);
  const targetPosRef = useRef({ x: window.innerWidth - 180, y: window.innerHeight - 240 });
  const currentPosRef = useRef({ x: window.innerWidth - 180, y: window.innerHeight - 240 });
  const lastMouseMoveRef = useRef(Date.now());
  const animFrameRef = useRef(null);

  // Sync prop language
  useEffect(() => {
    if (currentLang) setSelectedLanguage(currentLang);
  }, [currentLang]);

  // Initial greeting based on local time – shown once per session
  useEffect(() => {
    if (!sessionStorage.getItem('voiceGreetingShown')) {
      const hour = new Date().getHours();
      let greet = 'Hello';
      if (hour >= 5 && hour < 12) greet = 'Good morning';
      else if (hour >= 12 && hour < 17) greet = 'Good afternoon';
      else if (hour >= 17 && hour < 21) greet = 'Good evening';
      else greet = 'Good night';

      const greetingMessage = {
        sender: 'assistant',
        text: `${greet}! Welcome to AI Voice Banking. Speak or type to check balances, transfer funds, or pay bills.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([greetingMessage]);
      sessionStorage.setItem('voiceGreetingShown', 'true');
    }
  }, []);

  // Initial robot greeting status
  useEffect(() => {
    setRobotStatus('greeting');
    const timer = setTimeout(() => {
      setRobotStatus('idle');
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll chat history
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // ============================================================
  // CURSOR-FOLLOWING FLYING ANIMATION (requestAnimationFrame + LERP)
  // ============================================================
  useEffect(() => {
    if (flightMode !== 'flying') return;

    const handleWindowMouseMove = (e) => {
      lastMouseMoveRef.current = Date.now();
      // Calculate target position: slightly offset from cursor so it never covers buttons
      // Keep trailing distance of +35px X and -50px Y
      const cursorX = e.clientX;
      const cursorY = e.clientY;

      // Safe screen boundaries
      const robotWidth = 180;
      const robotHeight = 240;
      const minX = 20;
      const maxX = window.innerWidth - robotWidth - 20;
      const minY = 60;
      const maxY = window.innerHeight - robotHeight - 20;

      // Smart offset: if cursor is near right edge, offset to the left
      const offsetX = cursorX > window.innerWidth / 2 ? -robotWidth - 30 : 40;
      const offsetY = cursorY > window.innerHeight / 2 ? -robotHeight - 20 : 20;

      const targetX = Math.max(minX, Math.min(maxX, cursorX + offsetX));
      const targetY = Math.max(minY, Math.min(maxY, cursorY + offsetY));

      targetPosRef.current = { x: targetX, y: targetY };
    };

    const updatePhysics = () => {
      // Smooth LERP factor (0.075 for gentle organic flight gliding)
      const lerpFactor = 0.075;
      const dx = targetPosRef.current.x - currentPosRef.current.x;
      const dy = targetPosRef.current.y - currentPosRef.current.y;

      currentPosRef.current.x += dx * lerpFactor;
      currentPosRef.current.y += dy * lerpFactor;

      setFlyingCoords({
        x: Math.round(currentPosRef.current.x),
        y: Math.round(currentPosRef.current.y)
      });

      animFrameRef.current = requestAnimationFrame(updatePhysics);
    };

    window.addEventListener('mousemove', handleWindowMouseMove, { passive: true });
    animFrameRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [flightMode]);

  // Voice Recording with browser MediaRecorder
  const startRecording = async () => {
    // Interruption support: stop any active speech audio
    stopAudioPlayback();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      let mime = 'audio/wav';
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mime = 'audio/webm';
      }
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: mime });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: mime });
        const extension = mime.split('/')[1].split(';')[0];
        const filename = `speech.${extension}`;
        await handleAudioSubmission(blob, filename);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRobotStatus('listening');
      setRobotPrompt('Listening to your spoken command...');
      setRecordingTime(0);

      timerIntervalRef.current = setInterval(() => setRecordingTime((prev) => prev + 1), 1000);
    } catch (err) {
      console.error('Microphone access denied:', err);
      setRobotStatus('error');
      setRobotPrompt('Microphone permission required for voice interaction.');
      setTimeout(() => setRobotStatus('idle'), 3500);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerIntervalRef.current);
    }
  };

  const stopAudioPlayback = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setIsAudioPlaying(false);
      if (robotStatus === 'speaking') {
        setRobotStatus('idle');
      }
    }
  };

  const playGeneratedAudio = (base64Audio) => {
    if (!base64Audio) return;
    try {
      stopAudioPlayback();
      const audioUrl = `data:audio/mp3;base64,${base64Audio}`;
      const audio = new Audio(audioUrl);
      audioPlayerRef.current = audio;

      setIsAudioPlaying(true);
      setRobotStatus('speaking');

      audio.onended = () => {
        setIsAudioPlaying(false);
        setRobotStatus('idle');
      };
      audio.onerror = () => {
        setIsAudioPlaying(false);
        setRobotStatus('idle');
      };
      audio.play().catch(() => {
        setIsAudioPlaying(false);
        setRobotStatus('idle');
      });
    } catch {
      setIsAudioPlaying(false);
    }
  };

  const handleAudioSubmission = async (audioBlob) => {
    setIsProcessing(true);
    setRobotStatus('thinking');
    setRobotPrompt('Transcribing audio with Whisper and parsing intent...');

    try {
      const result = await api.processVoiceAudio(audioBlob, 'voice_command.wav', selectedLanguage);
      const userText = result.transcribedText || 'Voice Command';
      const aiResponse = result.assistantResponse || 'Request processed.';

      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: userText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        { sender: 'assistant', text: aiResponse, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);

      setRobotPrompt(aiResponse);
      if (result.audioBase64) {
        setAudioBase64(result.audioBase64);
        playGeneratedAudio(result.audioBase64);
      } else {
        setRobotStatus('success');
        setTimeout(() => setRobotStatus('idle'), 3500);
      }

      if (onActionTriggered && (result.intent || result.actionRequired)) {
        onActionTriggered(result.intent, result);
      }
    } catch (err) {
      console.error('Voice processing error:', err);
      setRobotStatus('error');
      setRobotPrompt(err.message || 'Error processing speech. Please try again.');
      setTimeout(() => setRobotStatus('idle'), 3500);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextSubmit = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || isProcessing) return;

    stopAudioPlayback();
    const query = inputText.trim();
    setInputText('');

    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: query, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);

    setIsProcessing(true);
    setRobotStatus('thinking');
    setRobotPrompt('Analyzing your banking inquiry...');

    try {
      const result = await api.sendChatMessage(query, selectedLanguage);
      const aiReply = result.assistantResponse || 'Understood.';

      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', text: aiReply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);

      setRobotPrompt(aiReply);
      if (result.audioBase64) {
        setAudioBase64(result.audioBase64);
        playGeneratedAudio(result.audioBase64);
      } else {
        setRobotStatus('success');
        setTimeout(() => setRobotStatus('idle'), 3500);
      }

      if (onActionTriggered && (result.intent || result.actionRequired)) {
        onActionTriggered(result.intent, result);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setRobotStatus('error');
      setRobotPrompt(err.message || 'Inquiry failed. Please check connection.');
      setTimeout(() => setRobotStatus('idle'), 3500);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickPrompt = (text) => {
    setInputText(text);
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      handleTextSubmit(fakeEvent);
    }, 50);
  };

  const clearChat = () => {
    setMessages([]);
  };

  // Cycle fixed corners when in docked mode
  const cycleDockCorner = (e) => {
    e.stopPropagation();
    const corners = ['bottom-right', 'bottom-left', 'top-right'];
    const nextIdx = (corners.indexOf(dockCorner) + 1) % corners.length;
    setDockCorner(corners[nextIdx]);
  };

  // Get CSS position based on flight mode
  const getPositionStyles = () => {
    if (flightMode === 'flying') {
      return {
        position: 'fixed',
        left: `${flyingCoords.x}px`,
        top: `${flyingCoords.y}px`,
        zIndex: 9999,
        transition: 'transform 0.15s ease-out',
        pointerEvents: 'auto'
      };
    }

    switch (dockCorner) {
      case 'bottom-left':
        return { position: 'fixed', bottom: '24px', left: '24px', zIndex: 9999 };
      case 'top-right':
        return { position: 'fixed', top: '80px', right: '24px', zIndex: 9999 };
      case 'bottom-right':
      default:
        return { position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 };
    }
  };

  return (
    <div style={getPositionStyles()}>
      {/* Robot Flight & Control Pod */}
      <div 
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          position: 'relative'
        }}
        onMouseEnter={() => setIsHoveringRobot(true)}
        onMouseLeave={() => setIsHoveringRobot(false)}
      >
        {/* Floating Mini Controls Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          marginBottom: '0.45rem',
          background: 'rgba(15, 23, 42, 0.92)',
          padding: '0.35rem 0.75rem',
          borderRadius: '999px',
          border: '1.5px solid rgba(124, 58, 237, 0.45)',
          boxShadow: '0 4px 20px rgba(95, 37, 159, 0.35)',
          backdropFilter: 'blur(12px)'
        }}>
          {/* Flight Mode Toggle (Cursor Following vs Docked Corner) */}
          <button
            onClick={() => setFlightMode(flightMode === 'flying' ? 'docked' : 'flying')}
            style={{
              background: flightMode === 'flying' 
                ? 'linear-gradient(135deg, #00f0ff, #0284c7)' 
                : 'transparent',
              border: 'none',
              color: flightMode === 'flying' ? '#ffffff' : '#38bdf8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '0.2rem 0.5rem',
              borderRadius: '999px',
              transition: 'all 0.2s ease'
            }}
            title={flightMode === 'flying' ? 'Switch to Fixed Corner' : 'Enable Cursor Following'}
          >
            <Navigation size={13} className={flightMode === 'flying' ? 'animate-pulse' : ''} />
            <span>{flightMode === 'flying' ? 'Flying' : 'Docked'}</span>
          </button>

          {/* Cycle Corner Dock (when docked) */}
          {flightMode === 'docked' && (
            <button
              onClick={cycleDockCorner}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              title="Change corner dock"
            >
              <CornerDownRight size={13} />
            </button>
          )}

          {/* Open/Close Voice Assistant Chat Drawer */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="glass-button glass-button-primary"
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem', borderRadius: '999px' }}
          >
            <MessageSquare size={13} color="#ffffff" />
            <span>{isOpen ? 'Close' : 'Chat & Voice'}</span>
          </button>
        </div>

        {/* 3D Animated Robot Component */}
        <div 
          onClick={() => setIsOpen(!isOpen)} 
          style={{ cursor: 'pointer', userSelect: 'none' }}
        >
          <AnimatedRobot
            status={robotStatus}
            prompt={robotPrompt}
            audioBase64={audioBase64}
            size="medium"
            enableCursorTracking={true}
            showHoloPlatform={true}
            showSpeechBubble={!isOpen}
          />
        </div>
      </div>

      {/* Floating Chat & Voice Interaction Drawer */}
      {isOpen && (
        <div 
          className="glass-panel robot-purple-border"
          style={{
            position: 'absolute',
            bottom: '100%',
            right: 0,
            marginBottom: '0.8rem',
            width: '390px',
            maxHeight: '560px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            background: 'rgba(15, 23, 42, 0.96)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), 0 0 30px rgba(124, 58, 237, 0.35)',
            zIndex: 10000
          }}
        >
          {/* Header */}
          <div style={{
            padding: '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'linear-gradient(90deg, rgba(95, 37, 159, 0.45), rgba(0, 185, 241, 0.25))'
          }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Sparkles size={16} color="#00f0ff" />
                AI Voice Banking Assistant
              </h4>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Real-Time Whisper STT & IndicBERT</span>
            </div>

            {/* Language & Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'rgba(30, 41, 59, 0.8)', padding: '0.2rem 0.45rem', borderRadius: '0.4rem', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <Globe size={12} color="#00f0ff" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => {
                    setSelectedLanguage(e.target.value);
                    if (onSelectLang) onSelectLang(e.target.value);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#f8fafc',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="en" style={{ background: '#0f172a' }}>English</option>
                  <option value="hi" style={{ background: '#0f172a' }}>हिन्दी</option>
                  <option value="te" style={{ background: '#0f172a' }}>తెలుగు</option>
                </select>
              </div>

              {/* Stop Speaking Interruption */}
              {isAudioPlaying && (
                <button
                  onClick={stopAudioPlayback}
                  style={{ background: 'rgba(244, 63, 94, 0.2)', border: '1px solid #f43f5e', color: '#fca5a5', padding: '0.2rem 0.4rem', borderRadius: '0.4rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.72rem' }}
                  title="Stop audio playback"
                >
                  <Square size={11} fill="#f43f5e" /> Stop
                </button>
              )}

              {/* Clear Chat */}
              <button
                onClick={clearChat}
                style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.2rem' }}
                title="Clear conversation"
              >
                <Trash2 size={15} />
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.2rem' }}
                title="Close chat drawer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            maxHeight: '280px'
          }}>
            {messages.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.84rem', margin: 'auto', padding: '1rem 0' }}>
                <Sparkles size={24} color="#7c3aed" style={{ margin: '0 auto 0.5rem' }} />
                Say or type a question in English, Hindi, or Telugu.
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div 
                  key={idx}
                  style={{
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '84%',
                    padding: '0.7rem 1rem',
                    borderRadius: msg.sender === 'user' ? '1rem 1rem 0.2rem 1rem' : '1rem 1rem 1rem 0.2rem',
                    background: msg.sender === 'user' 
                      ? 'linear-gradient(135deg, var(--phonepe-purple), var(--phonepe-purple-light))' 
                      : 'rgba(30, 41, 59, 0.92)',
                    border: msg.sender === 'user' ? 'none' : '1px solid rgba(124, 58, 237, 0.35)',
                    color: '#ffffff',
                    fontSize: '0.87rem',
                    lineHeight: 1.45,
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.25)'
                  }}
                >
                  <div>{msg.text}</div>
                  <div style={{ fontSize: '0.66rem', color: 'rgba(255, 255, 255, 0.65)', textAlign: 'right', marginTop: '0.25rem' }}>
                    {msg.time}
                  </div>
                </div>
              ))
            )}

            {isProcessing && (
              <div style={{ alignSelf: 'flex-start', padding: '0.6rem 0.95rem', borderRadius: '1rem', background: 'rgba(30, 41, 59, 0.85)', color: '#00f0ff', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid rgba(0, 240, 255, 0.3)' }}>
                <Loader2 size={14} className="animate-spin" />
                <span>AI Analyzing Request...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Banking Shortcuts */}
          <div style={{
            padding: '0.45rem 0.8rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            gap: '0.45rem',
            overflowX: 'auto',
            background: 'rgba(10, 15, 29, 0.8)'
          }}>
            <button
              onClick={() => handleQuickPrompt("Check my balance")}
              className="glass-button"
              style={{ fontSize: '0.73rem', padding: '0.25rem 0.55rem', whiteSpace: 'nowrap' }}
            >
              "Check balance"
            </button>
            <button
              onClick={() => handleQuickPrompt("Show my recent transactions")}
              className="glass-button"
              style={{ fontSize: '0.73rem', padding: '0.25rem 0.55rem', whiteSpace: 'nowrap' }}
            >
              "Recent transactions"
            </button>
            <button
              onClick={() => handleQuickPrompt("I want to transfer money")}
              className="glass-button"
              style={{ fontSize: '0.73rem', padding: '0.25rem 0.55rem', whiteSpace: 'nowrap' }}
            >
              "Transfer money"
            </button>
          </div>

          {/* Live Waveform Visualization Banner during recording */}
          {isRecording && (
            <div style={{
              padding: '0.75rem 1rem',
              background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.25), rgba(0, 240, 255, 0.15))',
              borderTop: '1px solid #10b981',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              color: '#34d399'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} className="animate-ping" />
                  <span>Recording Voice ({recordingTime}s)</span>
                </div>
                <button
                  onClick={stopRecording}
                  className="glass-button glass-button-danger"
                  style={{ padding: '0.2rem 0.55rem', fontSize: '0.74rem' }}
                >
                  Stop & Process
                </button>
              </div>

              {/* Animated 24-Bar Frequency Waveform */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', height: '30px' }}>
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: '4px',
                      background: 'linear-gradient(to top, #10b981, #00f0ff)',
                      borderRadius: '2px',
                      animation: `waveformAnim ${0.35 + (i % 5) * 0.12}s ease-in-out infinite alternate`,
                      animationDelay: `${(i * 0.04)}s`
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Chat & Voice Input Controls */}
          <form onSubmit={handleTextSubmit} style={{
            padding: '0.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {/* Mic Recording Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                border: isRecording ? '2px solid #ef4444' : '1px solid rgba(124, 58, 237, 0.5)',
                background: isRecording ? 'rgba(239, 68, 68, 0.3)' : 'linear-gradient(135deg, var(--phonepe-purple), var(--phonepe-purple-light))',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: isRecording ? '0 0 16px rgba(239, 68, 68, 0.6)' : '0 4px 14px rgba(95, 37, 159, 0.4)'
              }}
              title={isRecording ? 'Stop recording' : 'Click to speak'}
            >
              {isRecording ? <MicOff size={19} /> : <Mic size={19} />}
            </button>

            {/* Input field */}
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isRecording ? "Listening to your voice..." : "Ask balance, send money, or pay bills..."}
              disabled={isRecording || isProcessing}
              className="glass-input"
              style={{ flex: 1, padding: '0.7rem 0.9rem', fontSize: '0.88rem' }}
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={isRecording || isProcessing || !inputText.trim()}
              className="glass-button glass-button-primary"
              style={{ padding: '0.7rem 0.95rem' }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
