import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Mic, 
  RefreshCw, 
  Minimize2, 
  Maximize2, 
  ShieldCheck, 
  AlertTriangle,
  Smile,
  Zap
} from 'lucide-react';

/**
 * AI Banking Assistant - Futuristic 3D-Style Metallic Robot Character
 * Signature Features (from Reference Images):
 * - Gunmetal metallic chassis with chrome reflections
 * - Crimson-red glowing outer outline & ambient aura
 * - Electric-blue luminous eyes with real-time cursor tracking
 * - Circular holographic anti-gravity platform with circuit nodes
 * - Natural blinking, idle breathing & expressive eye shapes
 * - 8 distinct animation states: greeting, idle, listening, thinking, speaking, success, error, curious
 */
export const AnimatedRobot = ({
  status = 'idle',
  prompt = 'Hello! How can I assist your banking today?',
  speechText = '',
  audioBase64 = null,
  audioFormat = 'mp3',
  onRobotClick = null,
  interactive = true,
  size = 'large', // 'small' | 'medium' | 'large'
  enableCursorTracking = true,
  showHoloPlatform = true,
  showSpeechBubble = true
}) => {
  const [internalStatus, setInternalStatus] = useState(status);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [headTilt, setHeadTilt] = useState(0);

  const audioRef = useRef(null);
  const robotRef = useRef(null);

  // Sync internal state with external status prop
  useEffect(() => {
    if (!isPlayingAudio) {
      setInternalStatus(status);
    }
  }, [status, isPlayingAudio]);

  // Natural organic blinking interval
  useEffect(() => {
    let blinkTimeout;
    const scheduleNextBlink = () => {
      const delay = Math.random() * 2600 + 2800;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 170);
      }, delay);
    };
    scheduleNextBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);

  // Smooth mouse cursor following (LERP interpolation for eyes and subtle head tilt)
  useEffect(() => {
    if (!enableCursorTracking) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animationFrameId;

    const handleMouseMove = (e) => {
      if (!robotRef.current) return;
      const rect = robotRef.current.getBoundingClientRect();
      const robotCenterX = rect.left + rect.width / 2;
      const robotCenterY = rect.top + rect.height / 2;

      const deltaX = e.clientX - robotCenterX;
      const deltaY = e.clientY - robotCenterY;
      const distance = Math.hypot(deltaX, deltaY);

      // Clamp eye movement within -5.5px to +5.5px
      const maxOffset = 5.5;
      if (distance > 0) {
        targetX = (deltaX / Math.max(distance, 140)) * maxOffset;
        targetY = (deltaY / Math.max(distance, 140)) * maxOffset;
        // Subtle 3D head tilt between -5deg and +5deg
        setHeadTilt(Math.max(-5, Math.min(5, (deltaX / window.innerWidth) * 14)));
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handleMouseMove(e.touches[0]);
      }
    };

    const updateInterpolation = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      setEyeOffset({ x: currentX, y: currentY });
      animationFrameId = requestAnimationFrame(updateInterpolation);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    animationFrameId = requestAnimationFrame(updateInterpolation);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [enableCursorTracking]);

  // Audio speech playback
  useEffect(() => {
    if (audioBase64 && !isMuted) {
      playAudio(audioBase64, audioFormat);
    }
  }, [audioBase64, audioFormat, isMuted]);

  const playAudio = (base64Data, format) => {
    if (!base64Data) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const mime = format === 'wav' ? 'audio/wav' : 'audio/mpeg';
      const audioUrl = `data:${mime};base64,${base64Data}`;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      setIsPlayingAudio(true);
      setInternalStatus('speaking');

      audio.onended = () => {
        setIsPlayingAudio(false);
        setInternalStatus('idle');
      };

      audio.onerror = () => {
        setIsPlayingAudio(false);
        setInternalStatus('idle');
      };

      audio.play().catch(() => {
        setIsPlayingAudio(false);
        setInternalStatus('idle');
      });
    } catch {
      setIsPlayingAudio(false);
    }
  };

  const handleManualClick = () => {
    if (interactive && onRobotClick) {
      onRobotClick();
    }
  };

  // Dimensions
  const dimensions = {
    small: { w: 140, h: 180, scale: 0.65 },
    medium: { w: 200, h: 250, scale: 0.85 },
    large: { w: 260, h: 320, scale: 1.0 }
  }[size] || { w: 260, h: 320, scale: 1.0 };

  // 8 Animation States Configuration
  const stateConfig = {
    greeting: {
      color: '#00f0ff',
      glow: 'rgba(0, 240, 255, 0.7)',
      borderColor: '#ef4444',
      label: 'Welcome!',
      icon: Smile
    },
    idle: {
      color: '#00f0ff',
      glow: 'rgba(0, 240, 255, 0.5)',
      borderColor: '#ef4444',
      label: 'Assistant Ready',
      icon: ShieldCheck
    },
    listening: {
      color: '#10b981',
      glow: 'rgba(16, 185, 129, 0.75)',
      borderColor: '#10b981',
      label: 'Listening to Voice...',
      icon: Mic
    },
    thinking: {
      color: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.75)',
      borderColor: '#ef4444',
      label: 'Analyzing Banking Intent...',
      icon: Sparkles
    },
    processing: {
      color: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.75)',
      borderColor: '#ef4444',
      label: 'Processing Request...',
      icon: Sparkles
    },
    speaking: {
      color: '#00f0ff',
      glow: 'rgba(0, 240, 255, 0.8)',
      borderColor: '#ef4444',
      label: 'Speaking Response...',
      icon: Volume2
    },
    success: {
      color: '#22c55e',
      glow: 'rgba(34, 197, 94, 0.8)',
      borderColor: '#22c55e',
      label: 'Operation Confirmed!',
      icon: ShieldCheck
    },
    error: {
      color: '#f43f5e',
      glow: 'rgba(244, 63, 94, 0.8)',
      borderColor: '#f43f5e',
      label: 'Security Check Alert',
      icon: AlertTriangle
    },
    curious: {
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.7)',
      borderColor: '#7c3aed',
      label: 'Need Clarification',
      icon: Zap
    }
  }[internalStatus.toLowerCase()] || {
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.5)',
    borderColor: '#ef4444',
    label: 'Ready',
    icon: ShieldCheck
  };

  const StateIcon = stateConfig.icon;

  if (isMinimized) {
    return (
      <div 
        onClick={() => setIsMinimized(false)}
        className="glass-panel robot-red-border"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.6rem',
          padding: '0.5rem 1rem',
          cursor: 'pointer',
          borderRadius: '999px',
          background: 'rgba(15, 23, 42, 0.95)',
          boxShadow: '0 4px 20px rgba(0, 240, 255, 0.3)'
        }}
      >
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 10px #00f0ff' }} />
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>AI Banking Robot</span>
        <Maximize2 size={15} color="#94a3b8" />
      </div>
    );
  }

  return (
    <div 
      ref={robotRef}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
    >
      {/* Speech Prompt Bubble */}
      {showSpeechBubble && (
        <div 
          className="glass-panel"
          style={{
            padding: '0.85rem 1.4rem',
            marginBottom: '0.8rem',
            maxWidth: '440px',
            textAlign: 'center',
            position: 'relative',
            border: '1.5px solid rgba(239, 68, 68, 0.45)',
            borderLeft: `5px solid ${stateConfig.borderColor}`,
            boxShadow: `0 8px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(239, 68, 68, 0.3)`,
            transition: 'all 0.3s ease',
            zIndex: 10
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.35rem', 
              fontSize: '0.72rem', 
              fontWeight: 700, 
              letterSpacing: '0.06em', 
              textTransform: 'uppercase',
              color: stateConfig.color
            }}>
              <StateIcon size={13} />
              <span>{stateConfig.label}</span>
            </div>

            <button
              onClick={(e) => { e.stopPropagation(); setIsMinimized(true); }}
              style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}
              title="Minimize Assistant"
            >
              <Minimize2 size={13} />
            </button>
          </div>

          <p style={{ fontSize: '0.94rem', fontWeight: 500, lineHeight: 1.45, color: '#f1f5f9' }}>
            {speechText || prompt}
          </p>
        </div>
      )}

      {/* 3D Metallic Robot Character */}
      <div
        onClick={handleManualClick}
        style={{
          cursor: interactive ? 'pointer' : 'default',
          position: 'relative',
          width: `${dimensions.w}px`,
          height: `${dimensions.h}px`,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          transform: `rotate(${headTilt}deg)`,
          transition: 'transform 0.16s ease-out'
        }}
        className={internalStatus === 'success' ? 'animate-success-bounce' : 'animate-float'}
        title="AI Banking Robot - Click to interact"
      >
        {/* Thinking Orbit Rings */}
        {(internalStatus === 'thinking' || internalStatus === 'processing') && (
          <div
            style={{
              position: 'absolute',
              width: `${dimensions.w + 35}px`,
              height: `${dimensions.w + 35}px`,
              borderRadius: '50%',
              border: '2px dashed #a855f7',
              boxShadow: '0 0 25px rgba(168, 85, 247, 0.65)',
              zIndex: 1
            }}
            className="animate-orbit"
          />
        )}

        {/* Ambient Crimson Aura + Electric Cyan Glow */}
        <div
          style={{
            position: 'absolute',
            width: `${dimensions.w * 0.75}px`,
            height: `${dimensions.w * 0.75}px`,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(239, 68, 68, 0.28) 0%, ${stateConfig.glow} 45%, transparent 75%)`,
            filter: 'blur(22px)',
            zIndex: 0
          }}
          className="animate-pulse-glow"
        />

        {/* SVG Robot Construction */}
        <svg
          viewBox="0 0 260 310"
          width={dimensions.w}
          height={dimensions.h}
          style={{ zIndex: 2, overflow: 'visible' }}
        >
          <defs>
            {/* Crimson-Red Neon Outer Glow Filter */}
            <filter id="crimsonNeonGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Electric-Blue Glow Filter */}
            <filter id="electricBlueGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4.5" result="blueBlur" />
              <feMerge>
                <feMergeNode in="blueBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Holographic Cyan Glow */}
            <filter id="holoGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="holoBlur" />
              <feMerge>
                <feMergeNode in="holoBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Metallic Gunmetal Head Chassis Gradient */}
            <linearGradient id="gunmetalHead" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="25%" stopColor="#1e293b" />
              <stop offset="65%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* Metallic Torso Gradient */}
            <linearGradient id="gunmetalTorso" x1="0%" y1="0%" x2="100%" y2="90%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="35%" stopColor="#1e293b" />
              <stop offset="85%" stopColor="#090d16" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* Glossy Black Visor Screen */}
            <linearGradient id="visorGlass" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="50%" stopColor="#050b14" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            {/* Electric Cyan Eye Gradient */}
            <linearGradient id="electricEyeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="60%" stopColor="#00b9f1" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            {/* Holographic Platform Concentric Rings */}
            <linearGradient id="holoRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Top Antenna with Pulsing Crimson Beacon */}
          <line x1="130" y1="36" x2="130" y2="14" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <circle 
            cx="130" 
            cy="11" 
            r="8.5" 
            fill="#ef4444" 
            filter="url(#crimsonNeonGlow)"
            className="animate-pulse-glow"
          />
          <circle cx="130" cy="11" r="3.5" fill="#ffffff" />

          {/* Futuristic Circular Headphone Ear Cups (Reference Image Style) */}
          <g>
            {/* Left Ear Cup */}
            <rect x="30" y="62" width="16" height="46" rx="8" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />
            <circle cx="38" cy="85" r="7" fill="#0f172a" stroke="#00f0ff" strokeWidth="2" filter="url(#electricBlueGlow)" />
            <circle cx="38" cy="85" r="3" fill="#00f0ff" />

            {/* Right Ear Cup */}
            <rect x="214" y="62" width="16" height="46" rx="8" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />
            <circle cx="222" cy="85" r="7" fill="#0f172a" stroke="#00f0ff" strokeWidth="2" filter="url(#electricBlueGlow)" />
            <circle cx="222" cy="85" r="3" fill="#00f0ff" />
          </g>

          {/* HEAD CHASSIS: Gunmetal Metallic Construction with CRIMSON-RED GLOWING OUTLINE */}
          <rect
            x="44"
            y="34"
            width="172"
            height="118"
            rx="34"
            fill="url(#gunmetalHead)"
            stroke="#ef4444"
            strokeWidth="3.4"
            filter="url(#crimsonNeonGlow)"
          />

          {/* Chrome Corner Accents */}
          <circle cx="60" cy="50" r="3" fill="#94a3b8" />
          <circle cx="200" cy="50" r="3" fill="#94a3b8" />
          <circle cx="60" cy="136" r="3" fill="#94a3b8" />
          <circle cx="200" cy="136" r="3" fill="#94a3b8" />

          {/* Glossy Curved Visor Screen */}
          <rect
            x="56"
            y="46"
            width="148"
            height="94"
            rx="24"
            fill="url(#visorGlass)"
            stroke="rgba(0, 240, 255, 0.55)"
            strokeWidth="1.6"
          />

          {/* Visor Specular Glass Reflection */}
          <path
            d="M 68 54 Q 130 68 192 54"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* ELECTRIC-BLUE LUMINOUS EYES with Cursor Tracking & Expressive States */}
          {/* Left Eye */}
          <g transform={`translate(${86 + eyeOffset.x}, ${80 + eyeOffset.y})`}>
            {internalStatus === 'success' || internalStatus === 'greeting' ? (
              // Happy squinting arch
              <path
                d="M -13 2 Q 0 -13 13 2"
                fill="none"
                stroke="#00f0ff"
                strokeWidth="4.5"
                strokeLinecap="round"
                filter="url(#electricBlueGlow)"
              />
            ) : internalStatus === 'error' ? (
              // Vigilant slanted alert
              <line x1="-12" y1="4" x2="12" y2="-4" stroke="#f43f5e" strokeWidth="4.5" strokeLinecap="round" filter="url(#electricBlueGlow)" />
            ) : (
              // Dynamic electric-blue eye
              <>
                <ellipse
                  cx="0"
                  cy="0"
                  rx="15"
                  ry={isBlinking ? "1.6" : "15"}
                  fill="url(#electricEyeGrad)"
                  filter="url(#electricBlueGlow)"
                />
                {!isBlinking && (
                  <>
                    <circle cx="-3.5" cy="-4.5" r="5" fill="#ffffff" />
                    <circle cx="4.5" cy="3.5" r="2.2" fill="#cffafe" />
                  </>
                )}
              </>
            )}
          </g>

          {/* Right Eye */}
          <g transform={`translate(${174 + eyeOffset.x}, ${80 + eyeOffset.y})`}>
            {internalStatus === 'success' || internalStatus === 'greeting' ? (
              // Happy squinting arch
              <path
                d="M -13 2 Q 0 -13 13 2"
                fill="none"
                stroke="#00f0ff"
                strokeWidth="4.5"
                strokeLinecap="round"
                filter="url(#electricBlueGlow)"
              />
            ) : internalStatus === 'error' ? (
              // Vigilant slanted alert
              <line x1="-12" y1="-4" x2="12" y2="4" stroke="#f43f5e" strokeWidth="4.5" strokeLinecap="round" filter="url(#electricBlueGlow)" />
            ) : (
              // Dynamic electric-blue eye
              <>
                <ellipse
                  cx="0"
                  cy="0"
                  rx="15"
                  ry={isBlinking ? "1.6" : "15"}
                  fill="url(#electricEyeGrad)"
                  filter="url(#electricBlueGlow)"
                />
                {!isBlinking && (
                  <>
                    <circle cx="-3.5" cy="-4.5" r="5" fill="#ffffff" />
                    <circle cx="4.5" cy="3.5" r="2.2" fill="#cffafe" />
                  </>
                )}
              </>
            )}
          </g>

          {/* Dynamic LED Mouth: Sound wave equalizer while speaking, smile when idle */}
          {internalStatus === 'speaking' ? (
            /* Animated Audio Equalizer Sound Wave Bars */
            <g transform="translate(98, 118)" filter="url(#electricBlueGlow)">
              <rect x="0" y="-8" width="5" height="16" rx="2.5" fill="#00f0ff">
                <animate attributeName="height" values="8;24;10;22;8" dur="0.36s" repeatCount="indefinite" />
                <animate attributeName="y" values="-4;-12;-5;-11;-4" dur="0.36s" repeatCount="indefinite" />
              </rect>
              <rect x="15" y="-12" width="5" height="24" rx="2.5" fill="#38bdf8">
                <animate attributeName="height" values="14;30;12;26;14" dur="0.31s" repeatCount="indefinite" />
                <animate attributeName="y" values="-7;-15;-6;-13;-7" dur="0.31s" repeatCount="indefinite" />
              </rect>
              <rect x="30" y="-16" width="5" height="32" rx="2.5" fill="#00f0ff">
                <animate attributeName="height" values="18;34;14;32;18" dur="0.34s" repeatCount="indefinite" />
                <animate attributeName="y" values="-9;-17;-7;-16;-9" dur="0.34s" repeatCount="indefinite" />
              </rect>
              <rect x="45" y="-12" width="5" height="24" rx="2.5" fill="#38bdf8">
                <animate attributeName="height" values="12;28;8;24;12" dur="0.33s" repeatCount="indefinite" />
                <animate attributeName="y" values="-6;-14;-4;-12;-6" dur="0.33s" repeatCount="indefinite" />
              </rect>
              <rect x="60" y="-8" width="5" height="16" rx="2.5" fill="#00f0ff">
                <animate attributeName="height" values="6;20;10;16;6" dur="0.38s" repeatCount="indefinite" />
                <animate attributeName="y" values="-3;-10;-5;-8;-3" dur="0.38s" repeatCount="indefinite" />
              </rect>
            </g>
          ) : internalStatus === 'listening' ? (
            /* Microphone Frequency Waves */
            <g transform="translate(106, 118)" filter="url(#electricBlueGlow)">
              <rect x="8" y="-6" width="4" height="12" rx="2" fill="#10b981">
                <animate attributeName="height" values="6;18;6" dur="0.5s" repeatCount="indefinite" />
              </rect>
              <rect x="22" y="-12" width="4" height="24" rx="2" fill="#10b981">
                <animate attributeName="height" values="10;26;10" dur="0.45s" repeatCount="indefinite" />
              </rect>
              <rect x="36" y="-8" width="4" height="16" rx="2" fill="#10b981">
                <animate attributeName="height" values="8;20;8" dur="0.55s" repeatCount="indefinite" />
              </rect>
            </g>
          ) : (
            /* Friendly Electric Cyan Curved LED Smile */
            <path
              d="M 104 116 Q 130 132 156 116"
              fill="none"
              stroke="#00f0ff"
              strokeWidth="4.2"
              strokeLinecap="round"
              filter="url(#electricBlueGlow)"
            />
          )}

          {/* Neck Joint with Metallic Rings */}
          <rect x="112" y="152" width="36" height="16" rx="4" fill="#334155" stroke="#ef4444" strokeWidth="1.8" />

          {/* Waving Arm (for GREETING status) */}
          {internalStatus === 'greeting' && (
            <g className="animate-wave-arm">
              <rect x="210" y="170" width="16" height="52" rx="8" fill="url(#gunmetalTorso)" stroke="#ef4444" strokeWidth="2" />
              <circle cx="218" cy="226" r="11" fill="#00f0ff" filter="url(#electricBlueGlow)" />
            </g>
          )}

          {/* BODY TORSO: Metallic Gunmetal with Reddish Border & Banking Vault Core */}
          <rect
            x="58"
            y="168"
            width="144"
            height="92"
            rx="26"
            fill="url(#gunmetalTorso)"
            stroke="#ef4444"
            strokeWidth="3.2"
            filter="url(#crimsonNeonGlow)"
          />

          {/* Chest Bank Core Vault Emblem */}
          <circle cx="130" cy="212" r="26" fill="#020617" stroke="#475569" strokeWidth="2" />
          <circle 
            cx="130" 
            cy="212" 
            r="19" 
            fill="none" 
            stroke="#00f0ff" 
            strokeWidth="2.5" 
            filter="url(#electricBlueGlow)" 
          />

          {/* Bank Building Vault Icon in Chest */}
          <path
            d="M 120 220 L 140 220 M 122 220 L 122 210 M 130 220 L 130 210 M 138 220 L 138 210 M 118 210 L 142 210 L 130 202 Z"
            stroke="#00f0ff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Dual Anti-Gravity Jet Thrusters */}
          <path d="M 84 259 L 106 259 L 95 274 Z" fill="#334155" stroke="#ef4444" strokeWidth="1.6" />
          <polygon points="87,274 103,274 95,296" fill="#ef4444" filter="url(#crimsonNeonGlow)">
            <animate attributeName="points" values="87,274 103,274 95,296; 88,274 102,274 95,286; 87,274 103,274 95,296" dur="0.34s" repeatCount="indefinite" />
          </polygon>

          <path d="M 154 259 L 176 259 L 165 274 Z" fill="#334155" stroke="#ef4444" strokeWidth="1.6" />
          <polygon points="157,274 173,274 165,296" fill="#ef4444" filter="url(#crimsonNeonGlow)">
            <animate attributeName="points" values="157,274 173,274 165,296; 158,274 172,274 165,288; 157,274 173,274 165,296" dur="0.36s" repeatCount="indefinite" />
          </polygon>

          {/* HOLOGRAPHIC BLUE/PURPLE FLOATING PLATFORM (Signature Reference Image Feature) */}
          {showHoloPlatform && (
            <g transform="translate(130, 298)">
              {/* Outer Hologram Ellipse Ring */}
              <ellipse
                cx="0"
                cy="0"
                rx="68"
                ry="12"
                fill="none"
                stroke="url(#holoRingGrad)"
                strokeWidth="3"
                filter="url(#holoGlow)"
              />
              {/* Inner Concentric Glow Ring */}
              <ellipse
                cx="0"
                cy="0"
                rx="48"
                ry="8"
                fill="none"
                stroke="#00f0ff"
                strokeWidth="1.8"
                strokeDasharray="6,4"
                filter="url(#electricBlueGlow)"
              />
              {/* Center Core Node */}
              <ellipse
                cx="0"
                cy="0"
                rx="24"
                ry="4.5"
                fill="rgba(0, 240, 255, 0.4)"
              />
              {/* Peripheral Hologram Circuit Nodes */}
              <circle cx="-52" cy="0" r="3.2" fill="#00f0ff" filter="url(#electricBlueGlow)" />
              <circle cx="52" cy="0" r="3.2" fill="#00f0ff" filter="url(#electricBlueGlow)" />
              <circle cx="0" cy="9" r="2.8" fill="#7c3aed" />
              <circle cx="0" cy="-9" r="2.8" fill="#7c3aed" />
            </g>
          )}
        </svg>
      </div>

      {/* Voice Controls: Replay & Sound Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.6rem', zIndex: 5 }}>
        {audioBase64 && (
          <button
            onClick={() => playAudio(audioBase64, audioFormat)}
            className="glass-button"
            style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem' }}
            title="Replay spoken response"
          >
            <RefreshCw size={13} className={isPlayingAudio ? 'animate-spin' : ''} />
            Replay Speech
          </button>
        )}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="glass-button"
          style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem' }}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX size={13} color="#f43f5e" /> : <Volume2 size={13} color="#00f0ff" />}
          {isMuted ? 'Muted' : 'Voice On'}
        </button>
      </div>
    </div>
  );
};
