import React from 'react';
import { 
  Wallet, 
  ArrowLeftRight, 
  QrCode, 
  History, 
  Users, 
  Smartphone, 
  Zap, 
  Landmark, 
  FileText, 
  Coins,
  ChevronRight
} from 'lucide-react';

/**
 * BankingShortcutsGrid Component
 * High-frequency PhonePe-inspired banking actions grid.
 * All 10 shortcuts are mapped to working application functionality.
 */
export const BankingShortcutsGrid = ({ onAction }) => {
  const shortcuts = [
    {
      id: 'check_balance',
      label: 'Check Balance',
      sublabel: 'View Vaults',
      icon: Wallet,
      color: '#0284c7',
      bg: 'rgba(2, 132, 199, 0.12)',
      border: 'rgba(2, 132, 199, 0.25)'
    },
    {
      id: 'money_transfer',
      label: 'Money Transfer',
      sublabel: 'Send with OTP',
      icon: ArrowLeftRight,
      color: '#7c3aed',
      bg: 'rgba(124, 58, 237, 0.12)',
      border: 'rgba(124, 58, 237, 0.25)'
    },
    {
      id: 'upi_payments',
      label: 'UPI Payments',
      sublabel: 'Scan & Pay VPA',
      icon: QrCode,
      color: '#00b9f1',
      bg: 'rgba(0, 185, 241, 0.12)',
      border: 'rgba(0, 185, 241, 0.25)'
    },
    {
      id: 'recent_transactions',
      label: 'Transactions',
      sublabel: 'Passbook Ledger',
      icon: History,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.12)',
      border: 'rgba(16, 185, 129, 0.25)'
    },
    {
      id: 'beneficiaries',
      label: 'Beneficiaries',
      sublabel: 'Saved Contacts',
      icon: Users,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.12)',
      border: 'rgba(236, 72, 153, 0.25)'
    },
    {
      id: 'mobile_recharge',
      label: 'Mobile Recharge',
      sublabel: 'Jio, Airtel, Vi',
      icon: Smartphone,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.12)',
      border: 'rgba(245, 158, 11, 0.25)'
    },
    {
      id: 'electricity_bills',
      label: 'Electricity Bills',
      sublabel: 'Power Utilities',
      icon: Zap,
      color: '#eab308',
      bg: 'rgba(234, 179, 8, 0.12)',
      border: 'rgba(234, 179, 8, 0.25)'
    },
    {
      id: 'loan_repayment',
      label: 'Loan Repayment',
      sublabel: 'Pay EMIs',
      icon: Landmark,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.12)',
      border: 'rgba(99, 102, 241, 0.25)'
    },
    {
      id: 'account_details',
      label: 'Account Details',
      sublabel: 'IFSC & Statement',
      icon: FileText,
      color: '#14b8a6',
      bg: 'rgba(20, 184, 166, 0.12)',
      border: 'rgba(20, 184, 166, 0.25)'
    },
    {
      id: 'savings_investments',
      label: 'Gold & Silver',
      sublabel: 'Precious Metals',
      icon: Coins,
      color: '#d97706',
      bg: 'rgba(217, 119, 6, 0.12)',
      border: 'rgba(217, 119, 6, 0.25)'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      
      {/* Section Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
          Banking & Payment Services
        </h3>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Quick UPI & Ledger Access
        </span>
      </div>

      {/* Grid: 5 columns on desktop, 3 columns on tablet, 2 on small mobile */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
        gap: '0.75rem'
      }}>
        {shortcuts.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => onAction(s.id)}
              className="fintech-card fintech-card-interactive"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                padding: '1rem 0.65rem',
                gap: '0.55rem',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
              title={s.sublabel}
            >
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '14px',
                backgroundColor: s.bg,
                border: `1px solid ${s.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: s.color,
                transition: 'transform 0.2s ease'
              }}>
                <Icon size={22} />
              </div>

              <div>
                <span style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  display: 'block',
                  lineHeight: 1.25
                }}>
                  {s.label}
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  color: 'var(--text-dim)',
                  display: 'block',
                  marginTop: '0.15rem'
                }}>
                  {s.sublabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>

    </div>
  );
};
