import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Coins, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Percent
} from 'lucide-react';

/**
 * MarketBannerCarousel Component
 * Large promotional hero banners featuring high-resolution photography:
 * 1. "Start Saving in Silver" - Hand holding transparent glass jar filled with silver coins
 * 2. "Gold Market Today" - 24K Gold bars and bullion coins
 * 3. "Build Your Savings Step by Step" - Plant growing in coin jar savings concept
 */
export const MarketBannerCarousel = ({ onActionClick }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    {
      id: 'silver-savings',
      title: 'Start Saving in Silver',
      subtitle: '99.9% Pure Silver Coins & Vaults',
      description: 'Begin building a tangible silver portfolio starting from just ₹100. 100% physically backed in insured institutional vaults.',
      tag: 'FEATURED ASSET',
      tagColor: '#cbd5e1',
      tagBg: 'rgba(203, 213, 225, 0.18)',
      ctaText: 'Start Silver SIP',
      actionType: 'silver',
      accentColor: '#94a3b8',
      bgGradient: 'linear-gradient(90deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.88) 50%, rgba(15, 23, 42, 0.4) 100%)',
      image: '/assets/silver-jar-savings.jpg',
      statLabel: 'Current Silver Rate',
      statValue: '₹93.50 / g',
      statTrend: '+0.85% today'
    },
    {
      id: 'gold-market',
      title: 'Gold Market Today',
      subtitle: '24K 999 Purity Digital Gold',
      description: 'Hedge against inflation with 24 Karat gold bullion. Enjoy instant liquidity, zero making charges, and doorstep delivery.',
      tag: 'FESTIVE WEALTH',
      tagColor: '#fbbf24',
      tagBg: 'rgba(245, 158, 11, 0.22)',
      ctaText: 'Buy 24K Gold',
      actionType: 'gold',
      accentColor: '#f59e0b',
      bgGradient: 'linear-gradient(90deg, rgba(20, 14, 5, 0.95) 0%, rgba(45, 27, 8, 0.88) 50%, rgba(20, 14, 5, 0.35) 100%)',
      image: '/assets/gold-bars-wealth.jpg',
      statLabel: 'Gold 24K Benchmark',
      statValue: '₹7,845.50 / g',
      statTrend: '+0.42% today'
    },
    {
      id: 'step-savings',
      title: 'Build Your Savings Step by Step',
      subtitle: 'High-Yield Smart Savings Vault',
      description: 'Automate daily or monthly micro-savings. Earn up to 7.20% p.a. interest with zero lock-in periods and instant withdrawal anytime.',
      tag: 'DISCIPLINED INVESTING',
      tagColor: '#34d399',
      tagBg: 'rgba(16, 185, 129, 0.2)',
      ctaText: 'Open Smart Vault',
      actionType: 'vault',
      accentColor: '#10b981',
      bgGradient: 'linear-gradient(90deg, rgba(6, 28, 20, 0.95) 0%, rgba(13, 43, 31, 0.88) 50%, rgba(6, 28, 20, 0.35) 100%)',
      image: '/assets/financial-growth-tree.jpg',
      statLabel: 'Annual Return',
      statValue: 'Up to 7.20%',
      statTrend: 'Compounded daily'
    }
  ];

  // Auto-advance slides every 6 seconds unless user is hovering
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const slide = slides[currentSlide];

  return (
    <div 
      className="fintech-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-card)',
        minHeight: '260px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxShadow: 'var(--shadow-md)'
      }}
    >
      {/* Background Photography Image */}
      <div 
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${slide.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      />

      {/* Directional Vignette Gradient Overlay for High Legibility */}
      <div 
        style={{
          position: 'absolute',
          inset: 0,
          background: slide.bgGradient,
          zIndex: 1
        }}
      />

      {/* Slide Content */}
      <div 
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '2rem 2.25rem',
          maxWidth: '680px',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}
      >
        {/* Promotional Tag */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span 
            style={{
              padding: '0.3rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: slide.tagColor,
              backgroundColor: slide.tagBg,
              border: `1px solid ${slide.accentColor}44`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Sparkles size={12} />
            <span>{slide.tag}</span>
          </span>

          <span style={{ fontSize: '0.82rem', color: '#cbd5e1', fontWeight: 600 }}>
            {slide.subtitle}
          </span>
        </div>

        {/* Headline Title */}
        <h2 style={{
          fontSize: 'clamp(1.5rem, 3.2vw, 2.1rem)',
          fontWeight: 900,
          lineHeight: 1.15,
          color: '#ffffff',
          margin: 0,
          letterSpacing: '-0.02em',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.4)'
        }}>
          {slide.title}
        </h2>

        {/* Narrative Description */}
        <p style={{
          fontSize: '0.92rem',
          color: 'rgba(241, 245, 249, 0.88)',
          margin: 0,
          lineHeight: 1.5,
          maxWidth: '520px'
        }}>
          {slide.description}
        </p>

        {/* CTA and Live Benchmark Metric */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
          marginTop: '0.4rem'
        }}>
          <button
            onClick={() => onActionClick && onActionClick(slide.actionType)}
            className="fintech-button"
            style={{
              background: slide.actionType === 'gold' 
                ? 'linear-gradient(135deg, #d97706, #f59e0b)'
                : slide.actionType === 'silver'
                ? 'linear-gradient(135deg, #475569, #94a3b8)'
                : 'linear-gradient(135deg, #059669, #10b981)',
              color: '#ffffff',
              boxShadow: '0 4px 18px rgba(0, 0, 0, 0.35)',
              padding: '0.75rem 1.4rem',
              fontWeight: 700
            }}
          >
            <span>{slide.ctaText}</span>
            <ArrowRight size={16} />
          </button>

          {/* Quick Stat Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.45rem 0.85rem',
            backdropFilter: 'blur(4px)'
          }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', textTransform: 'uppercase' }}>
                {slide.statLabel}
              </span>
              <strong style={{ fontSize: '0.92rem', color: '#ffffff' }} className="num-tabular">
                {slide.statValue}
              </strong>
            </div>
            <span style={{ 
              fontSize: '0.72rem', 
              color: '#34d399', 
              fontWeight: 700,
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.2rem' 
            }}>
              <TrendingUp size={12} />
              {slide.statTrend}
            </span>
          </div>
        </div>

      </div>

      {/* Prev / Next Slide Arrow Controls */}
      <div style={{
        position: 'absolute',
        bottom: '1.25rem',
        right: '1.5rem',
        zIndex: 3,
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        {/* Slide Indicator Dots */}
        <div style={{ display: 'flex', gap: '0.35rem', marginRight: '0.6rem' }}>
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              style={{
                width: currentSlide === idx ? '22px' : '7px',
                height: '7px',
                borderRadius: '4px',
                backgroundColor: currentSlide === idx ? '#ffffff' : 'rgba(255, 255, 255, 0.35)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'rgba(15, 23, 42, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s ease'
          }}
          title="Previous Banner"
        >
          <ChevronLeft size={16} />
        </button>

        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'rgba(15, 23, 42, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s ease'
          }}
          title="Next Banner"
        >
          <ChevronRight size={16} />
        </button>
      </div>

    </div>
  );
};
