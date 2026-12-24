import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  Lightbulb, 
  Clock, 
  TrendingUp, 
  FileCheck, 
  ArrowRight,
  Info,
  X
} from 'lucide-react';

/**
 * FinancialInfoCards Component
 * Horizontal scrollable cards for savings insights, precious metals intelligence,
 * banking security notices, and bill reminders.
 */
export const FinancialInfoCards = ({ onCardAction }) => {
  const [selectedArticle, setSelectedArticle] = useState(null);

  const cards = [
    {
      id: 'savings-tip',
      category: 'SAVINGS TIP',
      title: 'Automate the 50-30-20 Rule',
      summary: 'Route 20% of your monthly income automatically into digital gold or recurring vaults on salary day.',
      fullText: 'The 50/30/20 rule is an established personal finance benchmark: allocate 50% of net income to essential living expenses, 30% to discretionary lifestyle desires, and 20% strictly to wealth accumulation. Setting up an automated sweep into gold or high-yield savings removes decision fatigue and shields savings from impulse expenditures.',
      icon: Lightbulb,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.08)',
      border: 'rgba(245, 158, 11, 0.25)',
      actionText: 'Explore Vaults'
    },
    {
      id: 'silver-market-update',
      category: 'METALS REPORT',
      title: 'Silver Industrial Demand Surge',
      summary: 'Global EV and photovoltaic solar cell manufacturing continues to push physical silver consumption to historic highs.',
      fullText: 'Silver possesses the highest electrical and thermal conductivity of all known metals. As global investments in solar photovoltaic technology, electric vehicle battery interconnects, and AI computing hardware accelerate, physical silver supply deficits are forecast to sustain high benchmark value, making physical silver accumulation an attractive long-term diversification strategy.',
      icon: TrendingUp,
      color: '#cbd5e1',
      bg: 'rgba(203, 213, 225, 0.08)',
      border: 'rgba(203, 213, 225, 0.25)',
      actionText: 'View Silver Rate'
    },
    {
      id: 'security-notice',
      category: 'SECURITY ADVISORY',
      title: '2-Step OTP Authentication Active',
      summary: 'Every fund transfer of ₹500 and above requires mandatory 6-digit cryptographic OTP verification.',
      fullText: 'Your account is secured with bank-grade defenses: all outgoing transfers exceeding ₹500 trigger a hardware-isolated 6-digit One-Time Password sent to your verified registered address. Each token is guarded with a 5-minute hard expiry and 3-attempt lock, shielding your balances against unauthorized transfers.',
      icon: ShieldAlert,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.08)',
      border: 'rgba(16, 185, 129, 0.25)',
      actionText: 'Security Settings'
    },
    {
      id: 'bill-reminder',
      category: 'PAYMENT REMINDER',
      title: 'MSEB Electricity Bill Due',
      summary: 'Electricity consumer #8929 has an active invoice of ₹1,420 due in 4 days. Pay via UPI with zero convenience fees.',
      fullText: 'Ensure uninterrupted service by settling your monthly utility bills through our integrated UPI billing gateway. Transactions are settled in real-time with instant digital receipt generation and SMS confirmation.',
      icon: Clock,
      color: '#0284c7',
      bg: 'rgba(2, 132, 199, 0.08)',
      border: 'rgba(2, 132, 199, 0.25)',
      actionText: 'Pay Bill Now'
    },
    {
      id: 'credit-insight',
      category: 'CREDIT INSIGHT',
      title: 'Boost Your Experian Score to 800+',
      summary: 'Keep revolving credit card utilization below 30% and ensure zero late payment marks across active accounts.',
      fullText: 'Your credit rating measures creditworthiness for future personal loans, mortgages, and credit limits. Maintaining a utilization ratio beneath 30% on revolving lines and maintaining seasoned, active savings accounts directly elevates your score into the excellent 750-900 band.',
      icon: FileCheck,
      color: '#a855f7',
      bg: 'rgba(168, 85, 247, 0.08)',
      border: 'rgba(168, 85, 247, 0.25)',
      actionText: 'Check Credit Score'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
          Financial Insights & Advisories
        </h3>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Sample Financial Content
        </span>
      </div>

      {/* Horizontal Scrollable Carousel Container */}
      <div 
        className="horizontal-scroll-container"
        style={{
          display: 'flex',
          gap: '1rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem'
        }}
      >
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.id}
              onClick={() => setSelectedArticle(c)}
              className="fintech-card fintech-card-interactive"
              style={{
                minWidth: '270px',
                maxWidth: '300px',
                flex: '0 0 auto',
                padding: '1.2rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    color: c.color,
                    background: c.bg,
                    border: `1px solid ${c.border}`,
                    padding: '0.2rem 0.5rem',
                    borderRadius: 'var(--radius-full)'
                  }}>
                    {c.category}
                  </span>

                  <Icon size={16} color={c.color} />
                </div>

                <h4 style={{
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  margin: '0 0 0.4rem',
                  lineHeight: 1.35
                }}>
                  {c.title}
                </h4>

                <p style={{
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                  margin: 0,
                  lineHeight: 1.45
                }}>
                  {c.summary}
                </p>
              </div>

              <div style={{
                marginTop: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: c.color
              }}>
                <span>Read More</span>
                <ArrowRight size={13} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: selectedArticle.color,
                background: selectedArticle.bg,
                border: `1px solid ${selectedArticle.border}`,
                padding: '0.25rem 0.65rem',
                borderRadius: 'var(--radius-full)'
              }}>
                {selectedArticle.category}
              </span>

              <button 
                onClick={() => setSelectedArticle(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.75rem', color: 'var(--text-main)' }}>
              {selectedArticle.title}
            </h3>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: '0 0 1.25rem' }}>
              {selectedArticle.fullText}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button 
                onClick={() => setSelectedArticle(null)}
                className="fintech-button fintech-button-outline"
              >
                Dismiss
              </button>
              <button 
                onClick={() => {
                  const act = selectedArticle.id;
                  setSelectedArticle(null);
                  if (onCardAction) onCardAction(act);
                }}
                className="fintech-button fintech-button-primary"
              >
                <span>{selectedArticle.actionText}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
