import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import { 
  ArrowLeftRight, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  KeyRound, 
  RefreshCw, 
  Send, 
  Lock, 
  ArrowRight, 
  User, 
  Sparkles, 
  Smartphone, 
  Landmark, 
  Building,
  Check,
  ChevronRight,
  ShieldAlert,
  Info
} from 'lucide-react';

export const TransfersPage = () => {
  const { accounts, refreshAccounts, totalBalance, pendingTransfer } = useAuth();
  const [senderAccountId, setSenderAccountId] = useState('');
  const [receiverAccountId, setReceiverAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Fund Transfer');
  const [confirmStep, setConfirmStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultMessage, setResultMessage] = useState(null);

  // Transfer OTP verification for transactions >= ₹500
  const [requireOtp, setRequireOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Quick Beneficiaries (PhonePe style)
  const quickContacts = [
    { id: 2, name: 'Rahul Sharma', acc: 'ACC100000000002', upi: 'rahul@oksbi', bank: 'HDFC Bank' },
    { id: 3, name: 'Priya Patel', acc: 'ACC100000000003', upi: 'priya@okhdfc', bank: 'SBI Vault' },
    { id: 1, name: 'Self Savings Vault', acc: accounts[0]?.accountNumber || 'ACC100000000001', upi: 'self@aibp', bank: 'AI Bank Core' }
  ];

  const quickAmounts = [100, 500, 1000, 2000, 5000];

  // Sync from pendingTransfer if initiated from voice assistant
  useEffect(() => {
    if (pendingTransfer) {
      if (pendingTransfer.amount) setAmount(String(pendingTransfer.amount));
      if (pendingTransfer.receiverAccountId) setReceiverAccountId(String(pendingTransfer.receiverAccountId));
      if (pendingTransfer.senderAccountId) setSenderAccountId(String(pendingTransfer.senderAccountId));
      if (pendingTransfer.description) setDescription(pendingTransfer.description);
    }
  }, [pendingTransfer]);

  useEffect(() => {
    if (accounts.length > 0 && !senderAccountId) {
      setSenderAccountId(accounts[0].id);
    }
  }, [accounts]);

  const senderAcc = accounts.find((a) => String(a.id) === String(senderAccountId)) || accounts[0];
  const receiverContact = quickContacts.find((c) => String(c.id) === String(receiverAccountId));

  const handleReview = (e) => {
    e.preventDefault();
    setResultMessage(null);

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setResultMessage({ type: 'error', text: 'Please enter a valid transfer amount.' });
      return;
    }

    if (senderAcc && numAmount > parseFloat(senderAcc.balance)) {
      setResultMessage({ type: 'error', text: `Insufficient funds. Available balance: ₹${parseFloat(senderAcc.balance).toFixed(2)}` });
      return;
    }

    if (String(senderAccountId) === String(receiverAccountId)) {
      setResultMessage({ type: 'error', text: 'Sender and receiver accounts cannot be the same.' });
      return;
    }

    if (numAmount >= 500 && !otpSent) {
      setRequireOtp(true);
      sendTransferOtp();
    }

    setConfirmStep(true);
  };

  const sendTransferOtp = async () => {
    try {
      const profile = await api.getProfile();
      await api.sendOtp(profile.email, 'TRANSFER', 'EMAIL');
      setOtpSent(true);
      setResultMessage({ type: 'info', text: `Security authorization OTP dispatched to ${profile.email}.` });
    } catch (e) {
      console.warn('OTP dispatch notice:', e);
    }
  };

  const handleExecuteTransfer = async () => {
    setLoading(true);
    setResultMessage(null);

    try {
      if (requireOtp) {
        if (otpCode.length !== 6) {
          throw new Error('Please enter the 6-digit transaction authorization OTP.');
        }
        const profile = await api.getProfile();
        await api.verifyOtp(profile.email, otpCode, 'TRANSFER');
      }

      const res = await api.transfer(senderAccountId, receiverAccountId, amount, description);
      setResultMessage({
        type: 'success',
        text: `Transfer of ₹${parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} completed successfully! Transaction Reference: ${res.referenceNumber}`
      });

      await refreshAccounts();
      setAmount('');
      setConfirmStep(false);
      setRequireOtp(false);
      setOtpCode('');
      setOtpSent(false);
    } catch (err) {
      setResultMessage({ type: 'error', text: err.message || 'Transfer execution failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', padding: '1.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
      
      {/* Header Banner */}
      <div 
        className="fintech-header-card" 
        style={{
          padding: '1.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
            <ArrowLeftRight size={24} color="#38bdf8" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>
              Money Transfer & Beneficiaries
            </h2>
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: 0 }}>
            Instant account-to-account transfer with mandatory 2-step OTP protection (≥ ₹500).
          </p>
        </div>

        <span className="fintech-badge fintech-badge-success" style={{ padding: '0.4rem 0.8rem' }}>
          <ShieldCheck size={14} />
          <span>ZERO TRANSFER FEES</span>
        </span>
      </div>

      {/* Quick Beneficiary Selection (PhonePe Style) */}
      <div className="fintech-card" style={{ padding: '1.4rem' }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Select Beneficiary / Recipient
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {quickContacts.map(c => {
            const isSelected = String(receiverAccountId) === String(c.id);
            return (
              <div
                key={c.id}
                onClick={() => { setReceiverAccountId(c.id); setDescription(`Transfer to ${c.name}`); }}
                style={{
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  borderRadius: 'var(--radius-sm)',
                  background: isSelected ? 'var(--brand-purple-subtle)' : 'var(--bg-input)',
                  border: isSelected ? '2px solid var(--brand-purple-light)' : '1px solid var(--border-subtle)',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: isSelected ? 'linear-gradient(135deg, var(--brand-purple), var(--brand-purple-light))' : 'var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.9rem'
                }}>
                  {c.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {c.name}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {c.bank} • {c.acc.slice(-4)}
                  </div>
                </div>
                {isSelected && <Check size={16} color="var(--brand-purple-light)" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Transfer Form Card */}
      <div className="fintech-card" style={{ padding: '2rem' }}>
        
        {/* Status / Error Banner */}
        {resultMessage && (
          <div style={{
            padding: '1rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            background: resultMessage.type === 'success' 
              ? 'var(--accent-emerald-bg)' 
              : resultMessage.type === 'info' 
              ? 'rgba(2, 132, 199, 0.12)' 
              : 'var(--accent-rose-bg)',
            color: resultMessage.type === 'success' 
              ? '#10b981' 
              : resultMessage.type === 'info' 
              ? '#38bdf8' 
              : '#ef4444',
            border: `1px solid ${resultMessage.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : resultMessage.type === 'info' ? 'rgba(2, 132, 199, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
          }}>
            {resultMessage.type === 'success' ? <CheckCircle2 size={18} /> : resultMessage.type === 'info' ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
            <span>{resultMessage.text}</span>
          </div>
        )}

        {/* STEP 1: Enter Details */}
        {!confirmStep ? (
          <form onSubmit={handleReview} style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            
            {/* Debit Account Selector */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  Debit Account
                </label>
                {senderAcc && (
                  <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>
                    Balance: ₹{parseFloat(senderAcc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                )}
              </div>
              <select
                value={senderAccountId}
                onChange={(e) => setSenderAccountId(e.target.value)}
                className="fintech-input"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountType} Account ({acc.accountNumber}) — Balance: ₹{parseFloat(acc.balance).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            {/* Recipient Account Number */}
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.45rem' }}>
                Recipient Account ID or Beneficiary
              </label>
              <input
                type="text"
                required
                value={receiverAccountId}
                onChange={(e) => setReceiverAccountId(e.target.value)}
                placeholder="Select from above or enter target account ID (e.g. 2 or 3)"
                className="fintech-input"
              />
            </div>

            {/* Transfer Amount */}
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.45rem' }}>
                Transfer Amount (₹ INR)
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="fintech-input"
                  style={{ paddingLeft: '2.4rem', fontSize: '1.25rem', fontWeight: 800 }}
                />
              </div>

              {/* Quick Amount Suggestion Chips */}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
                {quickAmounts.map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(String(val))}
                    className="fintech-button fintech-button-outline"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', borderRadius: 'var(--radius-full)' }}
                  >
                    +₹{val.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Transfer Note */}
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.45rem' }}>
                Payment Remarks / Note
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Freelance project, Rent, Grocery"
                className="fintech-input"
              />
            </div>

            {/* Submit Button */}
            <div style={{ marginTop: '0.5rem' }}>
              <button
                type="submit"
                className="fintech-button fintech-button-primary"
                style={{ width: '100%', padding: '0.9rem', fontSize: '0.95rem', fontWeight: 800 }}
              >
                <span>Proceed to Review Details</span>
                <ArrowRight size={17} />
              </button>
            </div>

          </form>
        ) : (
          /* STEP 2: Review & Authorize with OTP */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
            <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Review Transfer Summary
              </span>
              <div style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--text-main)', marginTop: '0.2rem' }} className="num-tabular">
                ₹{parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
            </div>

            {/* Transfer Summary Breakdown */}
            <div style={{ 
              background: 'var(--bg-input)', 
              borderRadius: 'var(--radius-md)', 
              padding: '1.25rem',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              fontSize: '0.88rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>From Account:</span>
                <strong style={{ color: 'var(--text-main)' }}>{senderAcc?.accountType} ({senderAcc?.accountNumber})</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>To Beneficiary:</span>
                <strong style={{ color: 'var(--text-main)' }}>
                  {receiverContact ? `${receiverContact.name} (${receiverContact.acc})` : `Account ID: ${receiverAccountId}`}
                </strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Transfer Note:</span>
                <span style={{ color: 'var(--text-main)' }}>{description || 'Fund Transfer'}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Processing Fee & Taxes:</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>₹0.00 (Free)</span>
              </div>
            </div>

            {/* OTP Authorization input if required */}
            {requireOtp && (
              <div style={{ 
                padding: '1.25rem', 
                background: 'var(--brand-purple-subtle)', 
                border: '1px solid var(--brand-purple-light)', 
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <KeyRound size={18} color="var(--brand-purple-light)" />
                  <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                    Enter 6-Digit Transfer Authorization OTP
                  </span>
                </div>

                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                  A secure 6-digit confirmation code was sent to your registered email address (valid for 5 minutes).
                </p>

                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  className="fintech-input"
                  style={{
                    letterSpacing: '0.3em',
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    textAlign: 'center',
                    maxWidth: '240px',
                    margin: '0 auto'
                  }}
                />

                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={sendTransferOtp}
                    style={{ background: 'transparent', border: 'none', color: 'var(--brand-purple-light)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Resend Code
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setConfirmStep(false)}
                className="fintech-button fintech-button-outline"
                style={{ flex: 1, padding: '0.85rem' }}
              >
                Back to Edit
              </button>

              <button
                type="button"
                onClick={handleExecuteTransfer}
                disabled={loading || (requireOtp && otpCode.length !== 6)}
                className="fintech-button fintech-button-primary"
                style={{ flex: 2, padding: '0.85rem', fontWeight: 800 }}
              >
                {loading ? 'Authorizing Transfer...' : 'Confirm & Send Money'}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Compliance Notice */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.65rem', 
        padding: '0.85rem 1rem', 
        background: 'var(--bg-input)', 
        borderRadius: 'var(--radius-sm)', 
        fontSize: '0.78rem', 
        color: 'var(--text-dim)',
        border: '1px solid var(--border-subtle)'
      }}>
        <Info size={16} color="#38bdf8" style={{ flexShrink: 0 }} />
        <span>
          <strong>Academic Demo Note:</strong> Transfers execute within your verified internal MySQL ledger database. No live bank switch or real currency is settled externally.
        </span>
      </div>

    </div>
  );
};
