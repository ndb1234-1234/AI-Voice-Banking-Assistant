import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import { 
  Wallet, 
  PlusCircle, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  ArrowLeftRight,
  TrendingUp,
  CreditCard,
  Lock,
  Landmark,
  Eye,
  EyeOff,
  Copy,
  Check,
  History,
  Layers,
  Sparkles
} from 'lucide-react';

export const AccountsPage = ({ onNavigateTab }) => {
  const { accounts, refreshAccounts, totalBalance } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [accountType, setAccountType] = useState('SAVINGS');
  const [currency, setCurrency] = useState('INR');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showBalances, setShowBalances] = useState(true);
  const [copiedAcc, setCopiedAcc] = useState(null);

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.createAccount(accountType, currency);
      setFeedback({ type: 'success', text: `New ${accountType} account (${res.accountNumber}) opened successfully!` });
      await refreshAccounts();
      setTimeout(() => {
        setShowCreateModal(false);
        setFeedback(null);
      }, 2000);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to create account.' });
    } finally {
      setLoading(false);
    }
  };

  const copyAccNumber = (accNo) => {
    navigator.clipboard?.writeText(accNo);
    setCopiedAcc(accNo);
    setTimeout(() => setCopiedAcc(null), 2000);
  };

  return (
    <div style={{ maxWidth: '1220px', margin: '0 auto', padding: '1.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Top Header Card */}
      <div 
        className="fintech-header-card" 
        style={{
          padding: '1.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
            <Wallet size={26} color="#38bdf8" />
            <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>
              Accounts & Vault Management
            </h2>
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '0.9rem', margin: 0 }}>
            Total Combined Portfolio: <strong style={{ color: '#38bdf8', fontSize: '1.15rem' }} className="num-tabular">
              {showBalances ? `₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR` : '••••••••'}
            </strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowBalances(!showBalances)}
            className="fintech-button fintech-button-outline"
            style={{ padding: '0.6rem 1rem', fontSize: '0.84rem', borderColor: 'rgba(255, 255, 255, 0.25)', color: '#ffffff' }}
          >
            {showBalances ? <EyeOff size={16} /> : <Eye size={16} />}
            <span>{showBalances ? 'Hide Balance' : 'Show Balance'}</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="fintech-button fintech-button-primary"
            style={{ padding: '0.6rem 1.25rem', fontSize: '0.88rem' }}
          >
            <PlusCircle size={17} />
            <span>Open New Account</span>
          </button>
        </div>
      </div>

      {/* Account Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {accounts.map((acc) => {
          const isSavings = acc.accountType === 'SAVINGS';
          const isCurrent = acc.accountType === 'CURRENT';
          const isFD = acc.accountType === 'FIXED_DEPOSIT';
          const maskedNo = acc.accountNumber 
            ? `${acc.accountNumber.substring(0, 4)} •••• •••• ${acc.accountNumber.slice(-4)}`
            : 'ACC••••8892';

          return (
            <div 
              key={acc.id}
              className="fintech-card"
              style={{
                padding: '1.6rem',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderLeft: `4px solid ${isSavings ? '#7c3aed' : isCurrent ? '#0284c7' : '#f59e0b'}`,
                background: 'var(--bg-card)'
              }}
            >
              {/* Card Top Details */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ 
                      fontSize: '0.74rem', 
                      fontWeight: 800, 
                      color: isSavings ? 'var(--brand-purple-light)' : isCurrent ? '#38bdf8' : '#f59e0b', 
                      letterSpacing: '0.06em', 
                      textTransform: 'uppercase' 
                    }}>
                      {isSavings ? 'Primary Savings Vault' : isCurrent ? 'Business Current Account' : 'Fixed Deposit Vault'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontFamily: 'monospace', color: 'var(--text-main)', margin: 0, fontWeight: 700 }}>
                        {maskedNo}
                      </h3>
                      <button
                        onClick={() => copyAccNumber(acc.accountNumber)}
                        style={{ background: 'transparent', border: 'none', color: copiedAcc === acc.accountNumber ? '#10b981' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        title="Copy full account number"
                      >
                        {copiedAcc === acc.accountNumber ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>

                  <span className="fintech-badge fintech-badge-success">
                    {acc.accountStatus}
                  </span>
                </div>

                {/* Balance Section */}
                <div style={{ margin: '1.5rem 0 1rem' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Available Ledger Balance
                  </div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)', marginTop: '0.15rem' }} className="num-tabular">
                    {showBalances ? `₹${Number(acc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '••••••••'}
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '0.45rem', fontWeight: 600 }}>{acc.currency}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#10b981', marginTop: '0.2rem', fontWeight: 600 }}>
                    {isSavings ? '● 3.50% p.a. Savings Interest' : isFD ? '● 7.20% p.a. Compounded Quarterly' : '● Instant Overdraft Protected'}
                  </div>
                </div>
              </div>

              {/* Bottom Quick Action Buttons */}
              <div style={{ display: 'flex', gap: '0.65rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <button
                  onClick={() => onNavigateTab('transfers')}
                  className="fintech-button fintech-button-primary"
                  style={{ flex: 1, padding: '0.55rem', fontSize: '0.82rem' }}
                >
                  <ArrowLeftRight size={14} />
                  <span>Transfer</span>
                </button>
                <button
                  onClick={() => onNavigateTab('transactions')}
                  className="fintech-button fintech-button-outline"
                  style={{ flex: 1, padding: '0.55rem', fontSize: '0.82rem' }}
                >
                  <History size={14} />
                  <span>Passbook</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Open New Account Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Landmark size={22} color="var(--brand-purple-light)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Open New Banking Vault
                </h3>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {feedback && (
              <div style={{ 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-sm)', 
                marginBottom: '1rem', 
                fontSize: '0.85rem', 
                background: feedback.type === 'success' ? 'var(--accent-emerald-bg)' : 'var(--accent-rose-bg)', 
                color: feedback.type === 'success' ? '#10b981' : '#ef4444' 
              }}>
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleCreateAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', fontWeight: 700 }}>
                  Account / Vault Type
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="fintech-input"
                >
                  <option value="SAVINGS">Digital Savings Account (3.5% p.a. APY)</option>
                  <option value="CURRENT">Current Account (Unlimited Business Transactions)</option>
                  <option value="FIXED_DEPOSIT">Fixed Deposit Vault (7.2% p.a. Compounded)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', fontWeight: 700 }}>
                  Base Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="fintech-input"
                >
                  <option value="INR">INR (₹ - Indian Rupee)</option>
                  <option value="USD">USD ($ - US Dollar)</option>
                </select>
              </div>

              <div style={{ background: 'var(--bg-input)', padding: '0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Account generation utilizes 16-digit cryptographic sequencing with instant zero-balance activation under RBI digital banking guidelines.
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(false)}
                  className="fintech-button fintech-button-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="fintech-button fintech-button-primary"
                >
                  {loading ? 'Opening Account...' : 'Confirm & Open'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
