import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import { MarketBannerCarousel } from '../components/MarketBannerCarousel';
import { MarketRatesSection } from '../components/MarketRatesSection';
import { BankingShortcutsGrid } from '../components/BankingShortcutsGrid';
import { FinancialInfoCards } from '../components/FinancialInfoCards';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ArrowLeftRight, 
  PlusCircle, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  X,
  CreditCard,
  QrCode,
  Zap,
  Shield,
  Smartphone,
  Tv,
  FileText,
  Gift,
  Lock,
  Unlock,
  ChevronRight,
  Eye,
  EyeOff,
  Droplets,
  Wifi,
  Flame,
  Umbrella,
  Landmark,
  Send,
  Building,
  UserCheck,
  Search,
  Copy,
  Check,
  Coins,
  History,
  Layers
} from 'lucide-react';

export const DashboardPage = ({ onNavigateTab }) => {
  const { user, accounts, refreshAccounts, totalBalance } = useAuth();
  const [recentTxns, setRecentTxns] = useState([]);
  const [loadingTxns, setLoadingTxns] = useState(true);

  // Balance Visibility Toggle
  const [showBalance, setShowBalance] = useState(true);

  // Modals: 'deposit' | 'withdraw' | 'transfer' | 'scan_pay' | 'statement' | 'bills' | 'invest_vault' | 'balance_check' | 'beneficiaries'
  const [activeModal, setActiveModal] = useState(null);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [receiverAccountId, setReceiverAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [transferConfirmStep, setTransferConfirmStep] = useState(false);
  const [opLoading, setOpLoading] = useState(false);
  const [opMessage, setOpMessage] = useState(null);

  // 2-Step OTP Transfer States for transfers >= 500
  const [requireOtp, setRequireOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // UPI & Bill States
  const [upiId, setUpiId] = useState('');
  const [billType, setBillType] = useState('ELECTRICITY');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Virtual Debit Card State
  const [cardFrozen, setCardFrozen] = useState(false);
  const [showCvv, setShowCvv] = useState(false);

  // Investment Vault Modal state
  const [investMetal, setInvestMetal] = useState('Gold 24K');
  const [investGrams, setInvestGrams] = useState('1');

  useEffect(() => {
    fetchRecentTransactions();
    if (accounts.length > 0 && !selectedAccountId) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accounts]);

  const fetchRecentTransactions = async () => {
    try {
      const data = await api.getTransactionHistory(0, 6);
      setRecentTxns(data.content || []);
    } catch (e) {
      console.warn('Error fetching transactions:', e);
    } finally {
      setLoadingTxns(false);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    setOpLoading(true);
    setOpMessage(null);
    try {
      const res = await api.deposit(selectedAccountId, amount, description || 'Online Deposit');
      setOpMessage({ type: 'success', text: `Deposit of ₹${amount} successful! Ref: ${res.referenceNumber}` });
      await refreshAccounts();
      await fetchRecentTransactions();
      setTimeout(() => { setActiveModal(null); setOpMessage(null); setAmount(''); }, 2000);
    } catch (err) {
      setOpMessage({ type: 'error', text: err.message || 'Deposit failed' });
    } finally {
      setOpLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setOpLoading(true);
    setOpMessage(null);
    try {
      const res = await api.withdraw(selectedAccountId, amount, description || 'ATM Withdrawal');
      setOpMessage({ type: 'success', text: `Withdrawal of ₹${amount} successful! Ref: ${res.referenceNumber}` });
      await refreshAccounts();
      await fetchRecentTransactions();
      setTimeout(() => { setActiveModal(null); setOpMessage(null); setAmount(''); }, 2000);
    } catch (err) {
      setOpMessage({ type: 'error', text: err.message || 'Withdrawal failed' });
    } finally {
      setOpLoading(false);
    }
  };

  const sendTransferOtp = async () => {
    try {
      const profile = await api.getProfile();
      await api.sendOtp(profile.email, 'TRANSFER', 'EMAIL');
      setOtpSent(true);
      setOpMessage({ type: 'info', text: `Security authorization OTP sent to ${profile.email}` });
    } catch (e) {
      console.warn('OTP dispatch notice:', e);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (!transferConfirmStep) {
      if (numAmount >= 500 && !otpSent) {
        setRequireOtp(true);
        sendTransferOtp();
      }
      setTransferConfirmStep(true);
      return;
    }

    setOpLoading(true);
    setOpMessage(null);
    try {
      if (requireOtp) {
        if (otpCode.length !== 6) {
          throw new Error('Please enter a valid 6-digit transaction authorization OTP.');
        }
        const profile = await api.getProfile();
        await api.verifyOtp(profile.email, otpCode, 'TRANSFER');
      }

      const res = await api.transfer(selectedAccountId, receiverAccountId, amount, description || 'Transfer');
      setOpMessage({ type: 'success', text: `Transfer of ₹${amount} successful! Ref: ${res.referenceNumber}` });
      await refreshAccounts();
      await fetchRecentTransactions();
      setTimeout(() => { 
        setActiveModal(null); 
        setOpMessage(null); 
        setAmount(''); 
        setTransferConfirmStep(false);
        setRequireOtp(false);
        setOtpCode('');
        setOtpSent(false);
      }, 2200);
    } catch (err) {
      setOpMessage({ type: 'error', text: err.message || 'Transfer failed' });
    } finally {
      setOpLoading(false);
    }
  };

  const handleUpiPay = async (e) => {
    e.preventDefault();
    setOpLoading(true);
    setOpMessage(null);
    try {
      const targetId = receiverAccountId || (accounts.length > 1 ? accounts[1].id : accounts[0].id);
      const res = await api.transfer(selectedAccountId, targetId, amount, `UPI Pay: ${upiId || 'merchant@upi'}`);
      setOpMessage({ type: 'success', text: `UPI Payment of ₹${amount} to ${upiId || 'Merchant'} successful! Ref: ${res.referenceNumber}` });
      await refreshAccounts();
      await fetchRecentTransactions();
      setTimeout(() => { setActiveModal(null); setOpMessage(null); setAmount(''); setUpiId(''); }, 2200);
    } catch (err) {
      setOpMessage({ type: 'error', text: err.message || 'UPI Payment failed' });
    } finally {
      setOpLoading(false);
    }
  };

  const handleBillPay = async (e) => {
    e.preventDefault();
    setOpLoading(true);
    setOpMessage(null);
    try {
      const targetId = accounts.length > 1 ? accounts[1].id : accounts[0].id;
      const res = await api.transfer(selectedAccountId, targetId, amount, `${billType} Bill: ${consumerNumber || 'Acct #8892'}`);
      setOpMessage({ type: 'success', text: `${billType} Payment of ₹${amount} successful! Ref: ${res.referenceNumber}` });
      await refreshAccounts();
      await fetchRecentTransactions();
      setTimeout(() => { setActiveModal(null); setOpMessage(null); setAmount(''); setConsumerNumber(''); }, 2200);
    } catch (err) {
      setOpMessage({ type: 'error', text: err.message || 'Bill payment failed' });
    } finally {
      setOpLoading(false);
    }
  };

  const handleInvestVault = (e) => {
    e.preventDefault();
    setOpLoading(true);
    setTimeout(async () => {
      setOpMessage({ 
        type: 'success', 
        text: `Order placed! ₹${(parseFloat(investGrams || 1) * 7845).toFixed(2)} allocated to ${investMetal} Vault. Physical certificates generated.` 
      });
      setOpLoading(false);
      setTimeout(() => { setActiveModal(null); setOpMessage(null); }, 2200);
    }, 1000);
  };

  // Shortcut routing handler
  const handleShortcutAction = (shortcutId) => {
    switch (shortcutId) {
      case 'check_balance':
        setActiveModal('balance_check');
        break;
      case 'money_transfer':
        onNavigateTab('transfers');
        break;
      case 'upi_payments':
        setActiveModal('scan_pay');
        break;
      case 'recent_transactions':
        onNavigateTab('transactions');
        break;
      case 'beneficiaries':
        setActiveModal('beneficiaries');
        break;
      case 'mobile_recharge':
        setBillType('MOBILE');
        setActiveModal('bills');
        break;
      case 'electricity_bills':
        setBillType('ELECTRICITY');
        setActiveModal('bills');
        break;
      case 'loan_repayment':
        setBillType('LOAN');
        setActiveModal('bills');
        break;
      case 'account_details':
        onNavigateTab('accounts');
        break;
      case 'savings_investments':
        setActiveModal('invest_vault');
        break;
      default:
        break;
    }
  };

  const copyUpiId = () => {
    const upi = `${(user?.email || 'user').split('@')[0]}@aibp`;
    navigator.clipboard?.writeText(upi);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const formattedTotalBalance = showBalance 
    ? `₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` 
    : '••••••••';

  // Quick Beneficiaries
  const beneficiariesList = [
    { id: 2, name: 'Rahul Sharma', acc: 'ACC100000000002', bank: 'HDFC Bank', upi: 'rahul@oksbi' },
    { id: 3, name: 'Priya Patel', acc: 'ACC100000000003', bank: 'SBI Vault', upi: 'priya@okhdfc' },
    { id: 1, name: 'Self Savings Vault', acc: accounts[0]?.accountNumber || 'ACC100000000001', bank: 'AI Bank Core', upi: 'self@aibp' }
  ];

  return (
    <div style={{ maxWidth: '1220px', margin: '0 auto', padding: '1.5rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* ============================================================
          1. HEADER GREETING & ACCOUNT BALANCE BAR (PhonePe / iMobile style)
          ============================================================ */}
      <div 
        className="fintech-header-card"
        style={{
          padding: '1.5rem 1.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--brand-purple), #0284c7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.3rem',
            fontWeight: 800,
            color: '#ffffff',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)'
          }}>
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'C'}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                Namaste, {user?.fullName || 'Customer'}!
              </h2>
              <span className="fintech-badge fintech-badge-success" style={{ fontSize: '0.7rem' }}>
                KYC VERIFIED
              </span>
            </div>
            <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
              UPI ID: <strong style={{ color: '#38bdf8' }}>{(user?.email || 'user').split('@')[0]}@aibp</strong>
              <button 
                onClick={copyUpiId}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', marginLeft: '6px' }}
                title="Copy UPI ID"
              >
                {copiedUpi ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
              </button>
            </span>
          </div>
        </div>

        {/* Net Worth & Quick Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.35rem', justifyContent: 'flex-end' }}>
              <span>Total Available Balance</span>
              <button 
                onClick={() => setShowBalance(!showBalance)}
                style={{ background: 'transparent', border: 'none', color: '#cbd5e1', cursor: 'pointer' }}
                title={showBalance ? "Hide Balance" : "Show Balance"}
              >
                {showBalance ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </span>
            <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#ffffff' }} className="num-tabular">
              {formattedTotalBalance}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setActiveModal('scan_pay')}
              className="fintech-button fintech-button-outline"
              style={{ padding: '0.55rem 0.95rem', fontSize: '0.82rem', borderColor: 'rgba(255, 255, 255, 0.2)' }}
            >
              <QrCode size={16} color="#38bdf8" />
              <span>Scan QR</span>
            </button>

            <button
              onClick={() => setActiveModal('deposit')}
              className="fintech-button fintech-button-primary"
              style={{ padding: '0.55rem 0.95rem', fontSize: '0.82rem' }}
            >
              <PlusCircle size={16} />
              <span>Add Money</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================
          2. FINANCIAL MARKET PROMOTIONAL BANNER (Realistic Photography)
          ============================================================ */}
      <MarketBannerCarousel 
        onActionClick={(actionType) => {
          if (actionType === 'silver') {
            setInvestMetal('999 Pure Silver');
            setActiveModal('invest_vault');
          } else if (actionType === 'gold') {
            setInvestMetal('24K 999 Gold');
            setActiveModal('invest_vault');
          } else {
            onNavigateTab('accounts');
          }
        }}
      />

      {/* ============================================================
          3. LIVE GOLD & SILVER MARKET RATES
          ============================================================ */}
      <MarketRatesSection 
        onOpenInvestModal={(metalType) => {
          setInvestMetal(metalType);
          setActiveModal('invest_vault');
        }}
      />

      {/* ============================================================
          4. BANKING SHORTCUTS GRID (10 Working Actions)
          ============================================================ */}
      <BankingShortcutsGrid onAction={handleShortcutAction} />

      {/* ============================================================
          5. ACTIVE ACCOUNTS OVERVIEW & VIRTUAL PLATINUM DEBIT CARD
          ============================================================ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.25rem'
      }}>
        
        {/* Account Balance Summary Card */}
        <div className="fintech-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={18} color="#7c3aed" />
              <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                Active Bank Accounts ({accounts.length})
              </h4>
            </div>

            <button 
              onClick={() => onNavigateTab('accounts')}
              style={{ background: 'transparent', border: 'none', color: 'var(--brand-purple-light)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
            >
              <span>Manage</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {accounts.map((acc) => (
              <div 
                key={acc.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.85rem 1rem',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      {acc.accountType} Account
                    </span>
                    <span className="fintech-badge fintech-badge-success" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                      {acc.accountStatus}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-dim)', letterSpacing: '0.04em' }}>
                    {acc.accountNumber.substring(0, 4)} •••• {acc.accountNumber.substring(acc.accountNumber.length - 4)}
                  </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)' }} className="num-tabular">
                    {showBalance ? `₹${parseFloat(acc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '••••••'}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#10b981' }}>Available</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
            <button 
              onClick={() => onNavigateTab('transfers')}
              className="fintech-button fintech-button-outline"
              style={{ flex: 1, padding: '0.6rem', fontSize: '0.82rem' }}
            >
              <ArrowLeftRight size={15} />
              <span>Transfer</span>
            </button>
            <button 
              onClick={() => onNavigateTab('transactions')}
              className="fintech-button fintech-button-outline"
              style={{ flex: 1, padding: '0.6rem', fontSize: '0.82rem' }}
            >
              <History size={15} />
              <span>Passbook</span>
            </button>
          </div>
        </div>

        {/* Virtual Platinum Debit Card */}
        <div 
          style={{
            background: cardFrozen 
              ? 'linear-gradient(135deg, #1e293b, #0f172a)' 
              : 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #31104b 100%)',
            border: '1px solid rgba(124, 58, 237, 0.4)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'var(--shadow-md)',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '230px'
          }}
        >
          {/* Card Top Details */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>
                AI VOICE BANK • PLATINUM
              </span>
              <div style={{ fontSize: '1rem', fontWeight: 900, color: '#38bdf8' }}>
                International Contactless
              </div>
            </div>

            <CreditCard size={28} color="#cbd5e1" />
          </div>

          {/* Masked Card Number */}
          <div style={{ margin: '1.25rem 0 0.5rem' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.15em', fontFamily: 'monospace' }}>
              4532 •••• •••• {accounts[0]?.accountNumber?.slice(-4) || '8821'}
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.4rem', fontSize: '0.75rem', color: '#cbd5e1' }}>
              <span>VALID THRU: <strong>11/29</strong></span>
              <span>
                CVV: <strong>{showCvv ? '892' : '•••'}</strong>
                <button 
                  onClick={() => setShowCvv(!showCvv)}
                  style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer', marginLeft: '6px' }}
                >
                  {showCvv ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
              </span>
            </div>
          </div>

          {/* Card Bottom Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(255, 255, 255, 0.12)', paddingTop: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase' }}>Cardholder</span>
              <div style={{ fontSize: '0.88rem', fontWeight: 800, textTransform: 'uppercase' }}>
                {user?.fullName || 'Valued Customer'}
              </div>
            </div>

            <button
              onClick={() => setCardFrozen(!cardFrozen)}
              className="fintech-button"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.75rem',
                backgroundColor: cardFrozen ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.25)',
                border: `1px solid ${cardFrozen ? '#ef4444' : '#10b981'}`,
                color: '#ffffff'
              }}
            >
              {cardFrozen ? <Lock size={12} /> : <Unlock size={12} />}
              <span>{cardFrozen ? 'Card Frozen' : 'Freeze Card'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* ============================================================
          6. RECENT TRANSACTIONS LEDGER (Last 5 transactions)
          ============================================================ */}
      <div className="fintech-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              Recent Transactions
            </h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Real-time ledger updates
            </span>
          </div>

          <button 
            onClick={() => onNavigateTab('transactions')}
            className="fintech-button fintech-button-outline"
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
          >
            <span>View Full Passbook</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {loadingTxns ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading ledger records...
          </div>
        ) : recentTxns.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No transactions recorded yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {recentTxns.slice(0, 5).map((t) => {
              const isCredit = t.transactionType === 'DEPOSIT';
              return (
                <div 
                  key={t.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.85rem 1rem',
                    background: 'var(--bg-input)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: isCredit ? 'var(--accent-emerald-bg)' : 'var(--accent-rose-bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isCredit ? '#10b981' : '#ef4444'
                    }}>
                      {isCredit ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                        {t.description || (isCredit ? 'Cash Deposit' : 'Transfer')}
                      </div>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                        Ref: {t.referenceNumber} • {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div 
                      style={{ 
                        fontSize: '1rem', 
                        fontWeight: 800, 
                        color: isCredit ? '#10b981' : 'var(--text-main)' 
                      }} 
                      className="num-tabular"
                    >
                      {isCredit ? '+' : '-'}₹{parseFloat(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <span className={`fintech-badge ${isCredit ? 'fintech-badge-success' : 'fintech-badge-info'}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                      {t.status || 'COMPLETED'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ============================================================
          7. FINANCIAL INSIGHTS & ADVISORIES CARDS
          ============================================================ */}
      <FinancialInfoCards 
        onCardAction={(actionId) => {
          if (actionId === 'savings-tip' || actionId === 'silver-market-update') {
            setActiveModal('invest_vault');
          } else if (actionId === 'bill-reminder') {
            setActiveModal('bills');
          } else if (actionId === 'credit-insight') {
            setActiveModal('balance_check');
          } else {
            onNavigateTab('profile');
          }
        }}
      />

      {/* ============================================================
          MODALS FOR ACTIONS (Deposit, Withdraw, Transfer, Bills, UPI)
          ============================================================ */}

      {/* 1. Deposit Modal */}
      {activeModal === 'deposit' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={20} color="#10b981" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Deposit Funds to Account</h3>
              </div>
              <button onClick={() => setActiveModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            {opMessage && (
              <div style={{ 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-sm)', 
                marginBottom: '1rem',
                fontSize: '0.85rem',
                background: opMessage.type === 'success' ? 'var(--accent-emerald-bg)' : 'var(--accent-rose-bg)',
                color: opMessage.type === 'success' ? '#10b981' : '#ef4444'
              }}>
                {opMessage.text}
              </div>
            )}

            <form onSubmit={handleDeposit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Target Account
                </label>
                <select 
                  value={selectedAccountId} 
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="fintech-input"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>{a.accountType} ({a.accountNumber}) - ₹{parseFloat(a.balance).toFixed(2)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Amount (₹ INR)
                </label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="1" 
                  required 
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="fintech-input"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Description / Purpose
                </label>
                <input 
                  type="text" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Monthly Savings"
                  className="fintech-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="fintech-button fintech-button-outline">
                  Cancel
                </button>
                <button type="submit" disabled={opLoading} className="fintech-button fintech-button-primary">
                  {opLoading ? 'Processing...' : 'Confirm Deposit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Scan & Pay Modal */}
      {activeModal === 'scan_pay' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <QrCode size={20} color="#00b9f1" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>UPI Scan & Instant Pay</h3>
              </div>
              <button onClick={() => setActiveModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            {opMessage && (
              <div style={{ 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-sm)', 
                marginBottom: '1rem',
                fontSize: '0.85rem',
                background: opMessage.type === 'success' ? 'var(--accent-emerald-bg)' : 'var(--accent-rose-bg)',
                color: opMessage.type === 'success' ? '#10b981' : '#ef4444'
              }}>
                {opMessage.text}
              </div>
            )}

            <form onSubmit={handleUpiPay} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  margin: '0 auto',
                  border: '2px dashed #00b9f1',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  color: '#00b9f1'
                }}>
                  <QrCode size={40} />
                  <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>Scan QR Code</span>
                </div>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '0.4rem', display: 'block' }}>
                  Camera scanner simulator active
                </span>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Or Enter UPI ID / VPA
                </label>
                <input 
                  type="text" 
                  required 
                  value={upiId} 
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. merchant@oksbi or 9876543210@paytm"
                  className="fintech-input"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Amount (₹ INR)
                </label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="1" 
                  required 
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 750"
                  className="fintech-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="fintech-button fintech-button-outline">
                  Cancel
                </button>
                <button type="submit" disabled={opLoading} className="fintech-button fintech-button-primary">
                  {opLoading ? 'Authorizing UPI...' : 'Pay via UPI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Bills & Utilities Modal */}
      {activeModal === 'bills' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Zap size={20} color="#eab308" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Pay Utility Bill & Recharge</h3>
              </div>
              <button onClick={() => setActiveModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            {opMessage && (
              <div style={{ 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-sm)', 
                marginBottom: '1rem',
                fontSize: '0.85rem',
                background: opMessage.type === 'success' ? 'var(--accent-emerald-bg)' : 'var(--accent-rose-bg)',
                color: opMessage.type === 'success' ? '#10b981' : '#ef4444'
              }}>
                {opMessage.text}
              </div>
            )}

            <form onSubmit={handleBillPay} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Utility Category
                </label>
                <select 
                  value={billType} 
                  onChange={(e) => setBillType(e.target.value)}
                  className="fintech-input"
                >
                  <option value="ELECTRICITY">Electricity (State Discom)</option>
                  <option value="MOBILE">Mobile Postpaid / Recharge</option>
                  <option value="BROADBAND">Fiber Internet / Broadband</option>
                  <option value="LOAN">Loan EMI Repayment</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Consumer Number / Mobile ID
                </label>
                <input 
                  type="text" 
                  required 
                  value={consumerNumber} 
                  onChange={(e) => setConsumerNumber(e.target.value)}
                  placeholder="e.g. MSEB-8929103 or 9876543210"
                  className="fintech-input"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Bill Amount (₹ INR)
                </label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="1" 
                  required 
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 1420"
                  className="fintech-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="fintech-button fintech-button-outline">
                  Cancel
                </button>
                <button type="submit" disabled={opLoading} className="fintech-button fintech-button-primary">
                  {opLoading ? 'Paying Bill...' : 'Pay Bill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Digital Precious Metals Investment Vault Modal */}
      {activeModal === 'invest_vault' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Coins size={20} color="#f59e0b" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Buy Digital Gold & Silver</h3>
              </div>
              <button onClick={() => setActiveModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            {opMessage && (
              <div style={{ 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-sm)', 
                marginBottom: '1rem',
                fontSize: '0.85rem',
                background: opMessage.type === 'success' ? 'var(--accent-emerald-bg)' : 'var(--accent-rose-bg)',
                color: opMessage.type === 'success' ? '#10b981' : '#ef4444'
              }}>
                {opMessage.text}
              </div>
            )}

            <form onSubmit={handleInvestVault} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Select Metal Asset
                </label>
                <select 
                  value={investMetal} 
                  onChange={(e) => setInvestMetal(e.target.value)}
                  className="fintech-input"
                >
                  <option value="24K 999 Gold">24K 999 Pure Gold (₹7,845.50 / g)</option>
                  <option value="22K 916 Gold">22K 916 Standard Gold (₹7,192.00 / g)</option>
                  <option value="999 Pure Silver">999 Fine Silver (₹93.50 / g)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Weight to Allocate (Grams)
                </label>
                <input 
                  type="number" 
                  step="0.1" 
                  min="0.1" 
                  required 
                  value={investGrams} 
                  onChange={(e) => setInvestGrams(e.target.value)}
                  placeholder="e.g. 1"
                  className="fintech-input"
                />
              </div>

              <div style={{ background: 'var(--bg-input)', padding: '0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Estimated Order Value: <strong style={{ color: '#f59e0b' }} className="num-tabular">
                  ₹{(parseFloat(investGrams || 1) * (investMetal.includes('Silver') ? 93.50 : 7845.50)).toFixed(2)}
                </strong> (Vault storage insured by Brink's India).
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="fintech-button fintech-button-outline">
                  Cancel
                </button>
                <button type="submit" disabled={opLoading} className="fintech-button fintech-button-gold">
                  {opLoading ? 'Allocating Bullion...' : 'Confirm Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Beneficiaries Modal */}
      {activeModal === 'beneficiaries' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserCheck size={20} color="#7c3aed" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Saved Beneficiaries</h3>
              </div>
              <button onClick={() => setActiveModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {beneficiariesList.map(b => (
                <div 
                  key={b.id}
                  onClick={() => {
                    setActiveModal(null);
                    onNavigateTab('transfers');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem',
                    background: 'var(--bg-input)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--brand-purple), #0284c7)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontWeight: 800
                    }}>
                      {b.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{b.name}</div>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>{b.bank} • {b.upi}</span>
                    </div>
                  </div>

                  <span style={{ color: 'var(--brand-purple-light)', fontSize: '0.8rem', fontWeight: 700 }}>
                    Send Money →
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button onClick={() => setActiveModal(null)} className="fintech-button fintech-button-outline">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Quick Balance Check Dialog */}
      {activeModal === 'balance_check' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wallet size={20} color="#0284c7" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Account Balance Verification</h3>
              </div>
              <button onClick={() => setActiveModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Total Verified Net Worth Across Vaults
              </span>
              <div style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--text-main)' }} className="num-tabular">
                ₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700, marginTop: '0.4rem', display: 'inline-block' }}>
                ● Real-time Spring Boot Ledger Synchronized
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              {accounts.map(a => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{a.accountType} ({a.accountNumber.slice(-4)}):</span>
                  <strong style={{ color: 'var(--text-main)' }} className="num-tabular">₹{parseFloat(a.balance).toFixed(2)}</strong>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button onClick={() => setActiveModal(null)} className="fintech-button fintech-button-primary">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
