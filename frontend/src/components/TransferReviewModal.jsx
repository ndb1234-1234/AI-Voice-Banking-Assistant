import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ArrowRight,
  X,
  Lock,
  ArrowLeftRight,
  Loader2,
  RefreshCw,
  Info,
  Check
} from 'lucide-react';

/**
 * Global Transfer Review & Authorization Modal.
 * Appears across all pages (Transactions, Accounts, Dashboard, etc.) when a voice
 * or text transfer confirmation action is triggered.
 *
 * Security Requirements:
 * - Requires explicit user review of sender, recipient, and amount.
 * - Requires entering valid 6-digit OTP dispatched to user's registered email.
 * - Never executes a transfer automatically.
 * - Does not complete or debit balance until backend confirms execution.
 */
export const TransferReviewModal = ({ isOpen, onClose, transferData, onSuccess }) => {
  const { user, accounts, refreshAccounts } = useAuth();

  const [senderAccountId, setSenderAccountId] = useState('');
  const [receiverAccountId, setReceiverAccountId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [receiverAccNum, setReceiverAccNum] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Voice Fund Transfer');

  // OTP and Execution state
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successData, setSuccessData] = useState(null);

  // Quick Contacts dictionary for fallback name/account resolution
  const quickContacts = [
    { id: 2, name: 'Rahul Sharma', acc: 'ACC100000000002', upi: 'rahul@oksbi', bank: 'HDFC Bank' },
    { id: 3, name: 'Priya Patel', acc: 'ACC100000000003', upi: 'priya@okhdfc', bank: 'SBI Vault' },
    { id: 1, name: 'Self Savings Vault', acc: accounts[0]?.accountNumber || 'ACC100000000001', upi: 'self@aibp', bank: 'AI Bank Core' }
  ];

  // OTP Timer countdown
  useEffect(() => {
    let interval = null;
    if (otpTimer > 0) {
      interval = setInterval(() => setOtpTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Synchronize when modal opens with new transferData
  useEffect(() => {
    if (isOpen && transferData) {
      setErrorMsg(null);
      setSuccessData(null);
      setOtpCode('');

      // Set sender account
      const sId = transferData.senderAccountId || (accounts.length > 0 ? accounts[0].id : '');
      setSenderAccountId(sId);

      // Set amount
      setAmount(transferData.amount ? String(transferData.amount) : '');

      // Set description
      setDescription(transferData.description || 'Voice Fund Transfer');

      // Resolve recipient and receiver account ID
      const rawRec = transferData.recipient || '';
      setRecipientName(rawRec);

      let rId = transferData.receiverAccountId || '';
      let rAccNum = transferData.receiverAccountNumber || '';

      if (!rId && rawRec) {
        const lower = rawRec.toLowerCase();
        const matched = quickContacts.find(
          (c) => c.name.toLowerCase().includes(lower) || lower.includes(c.name.toLowerCase().split(' ')[0])
        );
        if (matched) {
          rId = matched.id;
          rAccNum = matched.acc;
          setRecipientName(matched.name);
        }
      }

      setReceiverAccountId(rId);
      setReceiverAccNum(rAccNum);

      // Automatically dispatch OTP when modal opens
      dispatchOtp();
    }
  }, [isOpen, transferData]);

  const dispatchOtp = async () => {
    try {
      setErrorMsg(null);
      const email = user?.email;
      if (!email) return;

      await api.sendOtp(email, 'TRANSFER', 'EMAIL');
      setOtpSent(true);
      setOtpTimer(30);
    } catch (err) {
      console.warn('Notice while requesting transfer OTP:', err);
      // Even if rate limited (< 30s), mark sent so user can enter the received code
      setOtpSent(true);
      if (err.message && !err.message.includes('wait 30 seconds')) {
        setErrorMsg(err.message);
      }
    }
  };

  const handleResendOtp = async () => {
    if (otpTimer > 0) return;
    await dispatchOtp();
  };

  const handleAuthorizeTransfer = async (e) => {
    e?.preventDefault();
    setErrorMsg(null);

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setErrorMsg('Please enter a valid transfer amount.');
      return;
    }

    const senderAcc = accounts.find((a) => String(a.id) === String(senderAccountId)) || accounts[0];
    if (senderAcc && numAmount > parseFloat(senderAcc.balance)) {
      setErrorMsg(`Insufficient funds in source account. Available balance: ₹${parseFloat(senderAcc.balance).toFixed(2)}`);
      return;
    }

    if (!receiverAccountId) {
      setErrorMsg('Please select or specify a valid recipient account ID.');
      return;
    }

    if (String(senderAccountId) === String(receiverAccountId)) {
      setErrorMsg('Sender and receiver accounts cannot be the same.');
      return;
    }

    if (otpCode.length !== 6) {
      setErrorMsg('Please enter the 6-digit transaction authorization OTP sent to your email.');
      return;
    }

    setLoading(true);

    try {
      // Step 1: Verify OTP explicitly with backend
      const email = user?.email;
      await api.verifyOtp(email, otpCode, 'TRANSFER');

      // Step 2: Execute internal transfer
      const res = await api.transfer(senderAccountId, receiverAccountId, numAmount, description);

      // Step 3: Refresh accounts
      await refreshAccounts();

      // Step 4: Dispatch global event for transactions page to reload
      window.dispatchEvent(new CustomEvent('transactionUpdated', { detail: res }));

      setSuccessData(res);
      if (onSuccess) onSuccess(res);
    } catch (err) {
      console.error('Transfer authorization error:', err);
      setErrorMsg(err.message || 'Authorization failed. Please check the OTP and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const senderAcc = accounts.find((a) => String(a.id) === String(senderAccountId)) || accounts[0];
  const receiverContact = quickContacts.find((c) => String(c.id) === String(receiverAccountId));

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(5, 10, 24, 0.82)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        animation: 'fadeIn 0.2s ease-out'
      }}
    >
      <div
        className="glass-panel robot-red-border"
        style={{
          width: '100%',
          maxWidth: '520px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75), 0 0 35px rgba(124, 58, 237, 0.25)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.6rem',
            background: 'linear-gradient(135deg, rgba(95, 37, 159, 0.35) 0%, rgba(15, 23, 42, 0.9) 100%)',
            borderBottom: '1px solid var(--border-glass)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, var(--phonepe-purple), #00b9f1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 15px rgba(124, 58, 237, 0.4)'
              }}
            >
              <ArrowLeftRight size={20} color="#fff" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '0.02em' }}>
                Voice Transfer Authorization
              </h3>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Step 2 of 2: Review & OTP Verification
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.35rem',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s ease'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.6rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Error Alert */}
          {errorMsg && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.85rem 1rem',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                borderRadius: 'var(--radius-sm)',
                color: '#f87171',
                fontSize: '0.86rem'
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* SUCCESS VIEW */}
          {successData ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '2px solid #10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981',
                  boxShadow: '0 0 25px rgba(16, 185, 129, 0.35)'
                }}
              >
                <CheckCircle2 size={36} />
              </div>

              <div>
                <h4 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Transfer Successful!
                </h4>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  ₹{parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} sent to {recipientName || `Account ${receiverAccountId}`}
                </p>
              </div>

              <div
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  fontSize: '0.84rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Reference Number:</span>
                  <strong style={{ color: '#00f0ff', fontFamily: 'monospace' }}>{successData.referenceNumber}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Status:</span>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>COMPLETED</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Debit Account:</span>
                  <span style={{ color: 'var(--text-main)' }}>{senderAcc?.accountNumber}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="fintech-button fintech-button-primary"
                style={{ width: '100%', padding: '0.85rem', fontWeight: 800, marginTop: '0.5rem' }}
              >
                <span>Done</span>
                <Check size={18} />
              </button>
            </div>
          ) : (
            /* REVIEW & AUTHORIZE FORM */
            <form onSubmit={handleAuthorizeTransfer} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              
              {/* Highlight Amount */}
              <div style={{ textAlign: 'center', padding: '0.25rem 0' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Transfer Amount
                </span>
                <div
                  style={{
                    fontSize: '2.4rem',
                    fontWeight: 900,
                    color: 'var(--text-main)',
                    marginTop: '0.15rem'
                  }}
                  className="num-tabular"
                >
                  ₹{parseFloat(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>

              {/* Source Account Selector */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    Debit Account
                  </label>
                  {senderAcc && (
                    <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>
                      Avail: ₹{parseFloat(senderAcc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
                <select
                  value={senderAccountId}
                  onChange={(e) => setSenderAccountId(e.target.value)}
                  className="fintech-input"
                  style={{ width: '100%' }}
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.accountType} ({acc.accountNumber}) — ₹{parseFloat(acc.balance).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Beneficiary Details Breakdown */}
              <div
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  fontSize: '0.86rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>To Beneficiary:</span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {recipientName || (receiverContact ? receiverContact.name : `Account ID: ${receiverAccountId}`)}
                  </strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Target Account ID:</span>
                  <span style={{ color: 'var(--text-main)', fontFamily: 'monospace' }}>
                    {receiverAccNum ? `${receiverAccNum} (ID: ${receiverAccountId})` : `ID: ${receiverAccountId}`}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Payment Note:</span>
                  <span style={{ color: 'var(--text-main)' }}>{description}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.6rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Fee & Taxes:</span>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>₹0.00 (Free)</span>
                </div>
              </div>

              {/* OTP Security Input */}
              <div
                style={{
                  padding: '1.15rem',
                  background: 'var(--brand-purple-subtle)',
                  border: '1px solid var(--brand-purple-light)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <KeyRound size={17} color="var(--brand-purple-light)" />
                    <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                      6-Digit Security Authorization OTP
                    </span>
                  </div>
                  <span style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 600 }}>
                    Email Dispatched
                  </span>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>
                  Enter the 6-digit confirmation code dispatched to <strong>{user?.email}</strong>.
                </p>

                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••••"
                  className="fintech-input"
                  style={{
                    letterSpacing: '0.35em',
                    fontSize: '1.35rem',
                    fontWeight: 800,
                    textAlign: 'center',
                    maxWidth: '220px',
                    margin: '0.2rem auto'
                  }}
                />

                <div style={{ textAlign: 'center', fontSize: '0.78rem' }}>
                  {otpTimer > 0 ? (
                    <span style={{ color: 'var(--text-muted)' }}>
                      Resend available in {otpTimer}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--brand-purple-light)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.35rem' }}>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="fintech-button fintech-button-outline"
                  style={{ flex: 1, padding: '0.85rem' }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className="fintech-button fintech-button-primary"
                  style={{ flex: 2, padding: '0.85rem', fontWeight: 800 }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Authorizing...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm & Send Money</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
