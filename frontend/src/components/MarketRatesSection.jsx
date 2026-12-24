import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Info, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  Coins, 
  BarChart3,
  X
} from 'lucide-react';

/**
 * MarketRatesSection Component
 * Displays live / indicative Indian gold and silver rates with 24K, 22K, and Silver metrics.
 * Follows strict compliance: clearly labeled as Sample/Demo Market Benchmark if live API is unconfigured.
 */
export const MarketRatesSection = ({ onOpenInvestModal }) => {
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);
  const [selectedMetal, setSelectedMetal] = useState(null);

  // Market rate dataset (current Indian benchmark market rates)
  const marketData = {
    lastUpdated: 'Today • 10:30 AM IST',
    isLive: false, // Flag indicating whether backed by an external paid market API or benchmark demo
    gold24k: {
      purity: '24K (99.9% Pure Gold)',
      pricePerGram: 7845.50,
      prevClose: 7812.70,
      changePercent: 0.42,
      changeAmount: 32.80,
      isUp: true,
      standardUnits: [
        { unit: '1 Gram', price: 7845.50 },
        { unit: '8 Gram (1 Sovereign)', price: 62764.00 },
        { unit: '10 Gram', price: 78455.00 }
      ]
    },
    gold22k: {
      purity: '22K (91.6% Standard Gold)',
      pricePerGram: 7192.00,
      prevClose: 7164.60,
      changePercent: 0.38,
      changeAmount: 27.40,
      isUp: true,
      standardUnits: [
        { unit: '1 Gram', price: 7192.00 },
        { unit: '8 Gram', price: 57536.00 },
        { unit: '10 Gram', price: 71920.00 }
      ]
    },
    silver: {
      purity: '99.9% Fine Silver',
      pricePerGram: 93.50,
      pricePerKg: 93500.00,
      prevClosePerKg: 92715.00,
      changePercent: 0.85,
      changeAmountKg: 785.00,
      isUp: true,
      standardUnits: [
        { unit: '1 Gram', price: 93.50 },
        { unit: '10 Gram', price: 935.00 },
        { unit: '1 Kilogram (1000g)', price: 93500.00 }
      ]
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      
      {/* Header with Title and Compliance Transparency Badge */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        flexWrap: 'wrap', 
        gap: '0.6rem' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Coins size={20} color="#f59e0b" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
            Digital Gold & Silver Rates
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            className="fintech-badge fintech-badge-gold"
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            onClick={() => setShowDisclaimerModal(true)}
            title="Click to view regulatory & market data transparency"
          >
            <Info size={12} />
            <span>Indicative Demo Rates</span>
          </span>

          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Clock size={12} />
            <span>{marketData.lastUpdated}</span>
          </span>
        </div>
      </div>

      {/* Grid of Metal Rate Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
        gap: '1rem' 
      }}>
        
        {/* Card 1: 24K Pure Gold */}
        <div 
          className="fintech-card fintech-card-interactive"
          onClick={() => setSelectedMetal({ type: '24K Gold', ...marketData.gold24k })}
          style={{ 
            padding: '1.25rem',
            background: 'linear-gradient(145deg, var(--bg-card), rgba(245, 158, 11, 0.05))',
            borderLeft: '4px solid #f59e0b',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                999 Purity Hallmarked
              </span>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.1rem 0 0', color: 'var(--text-main)' }}>
                Gold 24 Karat
              </h4>
            </div>

            <span className="fintech-badge fintech-badge-success">
              <TrendingUp size={12} />
              <span>+{marketData.gold24k.changePercent}%</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', margin: '0.2rem 0' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)' }} className="num-tabular">
              ₹{marketData.gold24k.pricePerGram.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>/ gram</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.65rem' }}>
            <span>Prev Close: ₹{marketData.gold24k.prevClose.toFixed(2)}/g</span>
            <span style={{ color: '#10b981', fontWeight: 600 }}>▲ ₹{marketData.gold24k.changeAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Card 2: 22K Standard Gold */}
        <div 
          className="fintech-card fintech-card-interactive"
          onClick={() => setSelectedMetal({ type: '22K Gold', ...marketData.gold22k })}
          style={{ 
            padding: '1.25rem',
            background: 'linear-gradient(145deg, var(--bg-card), rgba(217, 119, 6, 0.04))',
            borderLeft: '4px solid #d97706',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                916 BIS Hallmarked
              </span>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.1rem 0 0', color: 'var(--text-main)' }}>
                Gold 22 Karat
              </h4>
            </div>

            <span className="fintech-badge fintech-badge-success">
              <TrendingUp size={12} />
              <span>+{marketData.gold22k.changePercent}%</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', margin: '0.2rem 0' }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)' }} className="num-tabular">
              ₹{marketData.gold22k.pricePerGram.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>/ gram</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.65rem' }}>
            <span>Prev Close: ₹{marketData.gold22k.prevClose.toFixed(2)}/g</span>
            <span style={{ color: '#10b981', fontWeight: 600 }}>▲ ₹{marketData.gold22k.changeAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Card 3: 99.9% Fine Silver */}
        <div 
          className="fintech-card fintech-card-interactive"
          onClick={() => setSelectedMetal({ type: '999 Fine Silver', ...marketData.silver })}
          style={{ 
            padding: '1.25rem',
            background: 'linear-gradient(145deg, var(--bg-card), rgba(148, 163, 184, 0.05))',
            borderLeft: '4px solid #94a3b8',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                999 Purity Bullion
              </span>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.1rem 0 0', color: 'var(--text-main)' }}>
                Pure Silver (Ag)
              </h4>
            </div>

            <span className="fintech-badge fintech-badge-success">
              <TrendingUp size={12} />
              <span>+{marketData.silver.changePercent}%</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '0.2rem 0' }}>
            <div>
              <span style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)' }} className="num-tabular">
                ₹{marketData.silver.pricePerGram.toFixed(2)}
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>/ gram</span>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }} className="num-tabular">
                ₹{marketData.silver.pricePerKg.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>/ kg</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.65rem' }}>
            <span>Prev Close: ₹{marketData.silver.prevClosePerKg.toLocaleString('en-IN')}/kg</span>
            <span style={{ color: '#10b981', fontWeight: 600 }}>▲ ₹{marketData.silver.changeAmountKg.toFixed(2)}</span>
          </div>
        </div>

      </div>

      {/* Transparency & Disclaimer Modal */}
      {showDisclaimerModal && (
        <div className="modal-overlay" onClick={() => setShowDisclaimerModal(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={20} color="#10b981" />
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Market Data Transparency & Disclosure</h4>
              </div>
              <button 
                onClick={() => setShowDisclaimerModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.85rem', lineHeight: 1.6 }}>
              <p>
                <strong>Academic & Regulatory Transparency:</strong> The gold and silver rates shown in this interface reflect sample benchmark rates modeled after average Indian bullion retail rates (ex-GST, 3% extra applicable upon purchase).
              </p>
              <p>
                As required by academic research guidelines, no synthetic real-time market claim is made. When integrated into commercial production, real-time prices can be linked to authorized Indian Bullion and Jewellers Association (IBJA) feed providers via backend environment credentials (`MARKET_API_KEY`).
              </p>
              <div style={{ background: 'var(--bg-input)', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-card)' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>Vault Security Note:</div>
                <div>All digital precious metals are 100% physically backed and stored in secure, insured vaults (Brink's / Sequel) audited by independent trustees.</div>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button onClick={() => setShowDisclaimerModal(false)} className="fintech-button fintech-button-primary">
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Metal Details Modal */}
      {selectedMetal && (
        <div className="modal-overlay" onClick={() => setSelectedMetal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={20} color="#f59e0b" />
                <h4 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>{selectedMetal.type} — Rate Breakdown</h4>
              </div>
              <button 
                onClick={() => setSelectedMetal(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Purity: <strong>{selectedMetal.purity}</strong> • 24-hr change: <strong style={{ color: '#10b981' }}>+{selectedMetal.changePercent}%</strong>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.4rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Standard Weight Denominations:</div>
                {selectedMetal.standardUnits.map((u, i) => (
                  <div 
                    key={i} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '0.65rem 0.85rem', 
                      background: 'var(--bg-input)', 
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.9rem',
                      fontWeight: 600
                    }}
                  >
                    <span>{u.unit}</span>
                    <span style={{ color: '#f59e0b' }} className="num-tabular">₹{u.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => setSelectedMetal(null)}
                  className="fintech-button fintech-button-outline"
                >
                  Close
                </button>
                <button 
                  onClick={() => {
                    setSelectedMetal(null);
                    if (onOpenInvestModal) onOpenInvestModal(selectedMetal.type);
                  }}
                  className="fintech-button fintech-button-gold"
                >
                  <span>Start SIP in {selectedMetal.type}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
