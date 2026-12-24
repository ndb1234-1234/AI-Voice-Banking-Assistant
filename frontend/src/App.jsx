import React, { useState } from 'react'
import { useAuth } from './context/AuthContext'
import { Navbar } from './components/Navbar'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { VoiceStudioPage } from './pages/VoiceStudioPage'
import { AccountsPage } from './pages/AccountsPage'
import { TransfersPage } from './pages/TransfersPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { ProfilePage } from './pages/ProfilePage'
import { FloatingVoiceAssistant } from './components/FloatingVoiceAssistant'
import { TransferReviewModal } from './components/TransferReviewModal'
import { Bot, Loader2 } from 'lucide-react'

export default function App() {
  const { 
    user, 
    loading, 
    accounts,
    refreshAccounts,
    pendingTransfer,
    isTransferModalOpen,
    triggerTransferReview,
    closeTransferReview
  } = useAuth()
  const [currentTab, setCurrentTab] = useState('dashboard')
  const [currentLang, setCurrentLang] = useState('en')

  // Action callback triggered from voice / chat assistant
  const handleAssistantAction = async (intent, payload) => {
    console.log('Voice Assistant Action Triggered:', intent, payload)
    await refreshAccounts()

    // Handle Transfer Confirmation Modal
    if (intent === 'TRANSFER_MONEY' || payload?.actionRequired || payload?.actionPayload) {
      if (payload?.clarificationNeeded) {
        return;
      }

      let actionData = {}
      if (payload?.actionPayload) {
        try {
          actionData = typeof payload.actionPayload === 'string'
            ? JSON.parse(payload.actionPayload)
            : payload.actionPayload
        } catch (e) {
          console.warn('Could not parse actionPayload', e)
        }
      }

      const amt = actionData.amount || payload?.entities?.amount
      const rec = actionData.recipient || payload?.entities?.recipient || payload?.entities?.account_reference

      if (amt) {
        triggerTransferReview({
          amount: amt,
          recipient: rec || '',
          receiverAccountId: actionData.receiverAccountId || '',
          receiverAccountNumber: actionData.receiverAccountNumber || '',
          senderAccountId: actionData.senderAccountId || (accounts[0]?.id || ''),
          description: 'Voice Fund Transfer'
        })
      }
    }
  }

  // Modern loading screen while checking existing JWT session
  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.2rem',
          background: 'var(--bg-primary)',
          color: 'var(--text-main)',
        }}
      >
        <div
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, var(--phonepe-purple), #00b9f1)',
            border: '2.5px solid #ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 35px rgba(124, 58, 237, 0.5), 0 0 20px rgba(239, 68, 68, 0.4)',
          }}
        >
          <Bot size={40} color="#ffffff" className="animate-pulse-glow" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--text-muted)' }}>
          <Loader2 size={18} className="animate-spin" color="#00f0ff" />
          <span style={{ fontSize: '0.96rem', fontWeight: 600 }}>Connecting to AI Voice Banking System...</span>
        </div>
      </div>
    )
  }

  // Unauthenticated user -> render login / registration portal with real OTP
  if (!user) {
    return <AuthPage />
  }

  // Render active tab view
  const renderTabContent = () => {
    switch (currentTab) {
      case 'voice-studio':
        return <VoiceStudioPage currentLang={currentLang} onSelectLang={setCurrentLang} />
      case 'accounts':
        return <AccountsPage onNavigateTab={setCurrentTab} />
      case 'transfers':
        return <TransfersPage />
      case 'transactions':
        return <TransactionsPage />
      case 'profile':
        return <ProfilePage />
      case 'dashboard':
      default:
        return <DashboardPage onNavigateTab={setCurrentTab} />
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
      />

      <main style={{ flex: 1, paddingBottom: '5.5rem' }}>
        {renderTabContent()}
      </main>

      {/* Global Voice-Initiated Transfer Review & Authorization Modal */}
      <TransferReviewModal
        isOpen={isTransferModalOpen}
        onClose={closeTransferReview}
        transferData={pendingTransfer}
        onSuccess={async () => {
          await refreshAccounts();
        }}
      />

      {/* Floating Interactive Robot Assistant with Cursor Following Flying Mode */}
      <FloatingVoiceAssistant 
        onActionTriggered={handleAssistantAction}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
      />
    </div>
  )
}
