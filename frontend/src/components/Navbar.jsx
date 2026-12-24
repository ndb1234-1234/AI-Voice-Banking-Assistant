import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Bot, 
  LayoutDashboard, 
  Wallet, 
  ArrowLeftRight, 
  Mic, 
  History, 
  User, 
  LogOut,
  Globe,
  Bell,
  Sun,
  Moon,
  CreditCard,
  Zap,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  X,
  Coins
} from 'lucide-react';

export const Navbar = ({ currentTab, onSelectTab, currentLang, onSelectLang }) => {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const notificationsList = [
    { id: 1, title: 'Deposit Successful', desc: '₹25,000 received via Salary NEFT transfer', time: '10 mins ago', type: 'success' },
    { id: 2, title: 'Gold Market Alert', desc: 'Gold 24K touched ₹7,845.50/g (+0.42% intraday)', time: '1 hour ago', type: 'info' },
    { id: 3, title: 'Security Alert', desc: 'New login detected from Chrome Browser (Windows)', time: '2 hours ago', type: 'info' },
    { id: 4, title: 'Electricity Bill Due', desc: 'Bill for MSEB Consumer #8929 due in 4 days', time: 'Yesterday', type: 'warning' }
  ];

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'accounts', label: 'Accounts', icon: Wallet },
    { id: 'transfers', label: 'Money Transfer', icon: ArrowLeftRight },
    { id: 'transactions', label: 'Transactions', icon: History },
    { id: 'voice-studio', label: 'AI Voice Studio', icon: Mic, highlight: true },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <>
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-card)',
        padding: '0.65rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-xs)'
      }}>
        {/* Brand Logo (Modern Indian Digital Banking) */}
        <div 
          onClick={() => onSelectTab('dashboard')} 
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', userSelect: 'none' }}
        >
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--brand-purple), #0284c7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(95, 37, 159, 0.35)'
          }}>
            <Bot size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ 
              fontSize: '1.15rem', 
              fontWeight: 900, 
              letterSpacing: '-0.02em',
              color: 'var(--text-main)',
              lineHeight: 1.15
            }}>
              AI VOICE BANK
            </div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block', fontWeight: 700, letterSpacing: '0.04em' }}>
              DIGITAL BANKING ASSISTANT
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: isActive 
                    ? '1px solid var(--brand-purple-light)' 
                    : item.highlight 
                    ? '1px solid rgba(16, 185, 129, 0.3)' 
                    : '1px solid transparent',
                  background: isActive 
                    ? 'var(--brand-purple-subtle)' 
                    : item.highlight 
                    ? 'rgba(16, 185, 129, 0.08)' 
                    : 'transparent',
                  color: isActive 
                    ? 'var(--brand-purple-light)' 
                    : item.highlight 
                    ? '#10b981' 
                    : 'var(--text-muted)',
                  fontWeight: isActive || item.highlight ? 700 : 500,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease'
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Theme Toggle, Notifications, Language, User Menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          
          {/* Theme Toggle (Dark / Light) */}
          <button
            onClick={toggleTheme}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '9px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-card)',
              color: 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {theme === 'dark' ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#7c3aed" />}
          </button>

          {/* Notifications Bell */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setHasUnread(false);
              }}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-card)',
                color: 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative'
              }}
              title="Notifications & Alerts"
            >
              <Bell size={16} />
              {hasUnread && (
                <span style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#ef4444'
                }} />
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {showNotifications && (
              <div 
                className="fintech-card"
                style={{
                  position: 'absolute',
                  top: '46px',
                  right: 0,
                  width: '320px',
                  background: 'var(--bg-card)',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-md)',
                  zIndex: 100,
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '0.85rem 1rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--brand-purple-subtle)'
                }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main)' }}>Notifications</span>
                  <button onClick={() => setShowNotifications(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <X size={15} />
                  </button>
                </div>
                <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  {notificationsList.map((n) => (
                    <div key={n.id} style={{
                      padding: '0.75rem 1rem',
                      borderBottom: '1px solid var(--border-subtle)',
                      fontSize: '0.82rem'
                    }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.15rem' }}>{n.title}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.76rem', lineHeight: 1.35 }}>{n.desc}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--brand-purple-light)', marginTop: '0.25rem' }}>{n.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Multilingual Selector */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'var(--bg-input)',
            padding: '0.35rem 0.65rem',
            borderRadius: '9px',
            border: '1px solid var(--border-card)'
          }}>
            <Globe size={13} color="var(--brand-purple-light)" />
            <select
              value={currentLang}
              onChange={(e) => onSelectLang(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-main)',
                fontSize: '0.8rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="en" style={{ background: '#0f172a', color: '#fff' }}>English</option>
              <option value="hi" style={{ background: '#0f172a', color: '#fff' }}>हिन्दी (Hindi)</option>
              <option value="te" style={{ background: '#0f172a', color: '#fff' }}>తెలుగు (Telugu)</option>
            </select>
          </div>

          {/* User Profile Badge & Logout */}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <div 
                onClick={() => onSelectTab('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                  padding: '0.25rem 0.45rem',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--brand-purple), #0284c7)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  color: '#ffffff'
                }}>
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="desktop-only" style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)' }}>{user.fullName || 'User'}</div>
                  <div style={{ fontSize: '0.68rem', color: '#0284c7', fontWeight: 600 }}>{user.role || 'SAVINGS'}</div>
                </div>
              </div>

              <button
                onClick={logout}
                className="fintech-button fintech-button-danger"
                style={{ padding: '0.4rem 0.65rem', fontSize: '0.78rem' }}
                title="Logout from Account"
              >
                <LogOut size={13} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* PhonePe-Style Mobile Bottom Navigation Bar (< 768px) */}
      <nav className="mobile-bottom-nav">
        <button
          onClick={() => onSelectTab('dashboard')}
          className={`mobile-nav-item ${currentTab === 'dashboard' ? 'active' : ''}`}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </button>
        <button
          onClick={() => onSelectTab('transfers')}
          className={`mobile-nav-item ${currentTab === 'transfers' ? 'active' : ''}`}
        >
          <ArrowLeftRight size={19} />
          <span>Transfer</span>
        </button>
        <button
          onClick={() => onSelectTab('voice-studio')}
          className={`mobile-nav-item ${currentTab === 'voice-studio' ? 'active' : ''}`}
        >
          <Mic size={19} />
          <span>AI Voice</span>
        </button>
        <button
          onClick={() => onSelectTab('transactions')}
          className={`mobile-nav-item ${currentTab === 'transactions' ? 'active' : ''}`}
        >
          <History size={19} />
          <span>Passbook</span>
        </button>
        <button
          onClick={() => onSelectTab('profile')}
          className={`mobile-nav-item ${currentTab === 'profile' ? 'active' : ''}`}
        >
          <User size={19} />
          <span>Profile</span>
        </button>
      </nav>
    </>
  );
};
