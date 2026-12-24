import React, { useState, useEffect } from 'react';
import { api } from '../api/apiClient';
import { 
  History, 
  ArrowDownLeft, 
  ArrowUpRight, 
  ArrowLeftRight, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  Clock, 
  Filter, 
  CheckCircle2, 
  Calendar, 
  Download, 
  Copy, 
  Check,
  FileSpreadsheet,
  X,
  CreditCard
} from 'lucide-react';

export const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [copiedRef, setCopiedRef] = useState(null);
  const [selectedTxn, setSelectedTxn] = useState(null);

  useEffect(() => {
    loadTransactions();
    const handleTxnUpdate = () => loadTransactions();
    window.addEventListener('transactionUpdated', handleTxnUpdate);
    return () => window.removeEventListener('transactionUpdated', handleTxnUpdate);
  }, [page]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const data = await api.getTransactionHistory(page, 15);
      setTransactions(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalElements(data.totalElements || 0);
    } catch (e) {
      console.error('Error fetching transactions:', e);
    } finally {
      setLoading(false);
    }
  };

  const copyRef = (ref, e) => {
    e?.stopPropagation();
    navigator.clipboard?.writeText(ref);
    setCopiedRef(ref);
    setTimeout(() => setCopiedRef(null), 2000);
  };

  const exportStatementCsv = () => {
    if (!transactions.length) return;
    const headers = ['Transaction ID', 'Date & Time', 'Reference Number', 'Type', 'Description', 'Amount (INR)', 'Status'];
    const rows = transactions.map(t => [
      t.id,
      t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A',
      t.referenceNumber || 'N/A',
      t.transactionType,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.amount,
      t.status || 'COMPLETED'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Account_Statement_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = transactions.filter((t) => {
    const matchesSearch = 
      (t.referenceNumber && t.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filterType === 'ALL' || t.transactionType === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div style={{ maxWidth: '1220px', margin: '0 auto', padding: '1.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
      
      {/* Top Header Card */}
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
            <History size={26} color="#38bdf8" />
            <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>
              Transaction Ledger & Passbook
            </h2>
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: 0 }}>
            Official audit trail of settled deposits, withdrawals, transfers, and bill payments.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            onClick={exportStatementCsv}
            disabled={!transactions.length}
            className="fintech-button fintech-button-outline"
            style={{ padding: '0.6rem 1rem', fontSize: '0.84rem', borderColor: 'rgba(255, 255, 255, 0.25)', color: '#ffffff' }}
            title="Download CSV Account Statement"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={loadTransactions}
            className="fintech-button fintech-button-primary"
            style={{ padding: '0.6rem 1rem', fontSize: '0.84rem' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="fintech-card" style={{ padding: '1.1rem 1.4rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search Input */}
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by reference number (TXN...) or description..."
            className="fintech-input"
            style={{ paddingLeft: '2.5rem' }}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: 'All Entries' },
            { id: 'DEPOSIT', label: 'Credits' },
            { id: 'WITHDRAWAL', label: 'Debits' },
            { id: 'TRANSFER', label: 'Transfers' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              style={{
                padding: '0.45rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                border: filterType === f.id ? '1px solid var(--brand-purple-light)' : '1px solid var(--border-card)',
                background: filterType === f.id ? 'var(--brand-purple-subtle)' : 'transparent',
                color: filterType === f.id ? 'var(--brand-purple-light)' : 'var(--text-muted)',
                fontWeight: filterType === f.id ? 700 : 500,
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table / List */}
      <div className="fintech-card" style={{ padding: '1.25rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
            <RefreshCw size={26} className="animate-spin" style={{ margin: '0 auto 0.8rem', color: 'var(--brand-purple-light)' }} />
            <div>Loading verified ledger entries...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
            No transactions match the selected filter or search term.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {filtered.map((txn) => {
              const isCredit = txn.transactionType === 'DEPOSIT';
              const sign = isCredit ? '+' : '-';

              return (
                <div
                  key={txn.id}
                  onClick={() => setSelectedTxn(txn)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.95rem 1.15rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s ease, background 0.2s ease',
                    flexWrap: 'wrap',
                    gap: '0.85rem'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--brand-purple-light)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: isCredit 
                        ? 'var(--accent-emerald-bg)' 
                        : txn.transactionType === 'WITHDRAWAL' 
                        ? 'var(--accent-rose-bg)' 
                        : 'rgba(124, 58, 237, 0.12)',
                      color: isCredit ? '#10b981' : txn.transactionType === 'WITHDRAWAL' ? '#ef4444' : 'var(--brand-purple-light)'
                    }}>
                      {isCredit ? <ArrowDownLeft size={20} /> : txn.transactionType === 'WITHDRAWAL' ? <ArrowUpRight size={20} /> : <ArrowLeftRight size={20} />}
                    </div>

                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {txn.description || (isCredit ? 'Cash Deposit' : 'Bank Transfer')}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                        <span style={{ fontFamily: 'monospace' }}>Ref: {txn.referenceNumber}</span>
                        <button
                          onClick={(e) => copyRef(txn.referenceNumber, e)}
                          style={{ background: 'transparent', border: 'none', color: copiedRef === txn.referenceNumber ? '#10b981' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Copy reference number"
                        >
                          {copiedRef === txn.referenceNumber ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                        <span>•</span>
                        <span>{txn.transactionType}</span>
                        {txn.createdAt && (
                          <>
                            <span>•</span>
                            <span>{new Date(txn.createdAt).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div 
                      style={{ 
                        fontSize: '1.05rem', 
                        fontWeight: 800, 
                        color: isCredit ? '#10b981' : 'var(--text-main)' 
                      }} 
                      className="num-tabular"
                    >
                      {sign}₹{parseFloat(txn.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <span className={`fintech-badge ${isCredit ? 'fintech-badge-success' : 'fintech-badge-info'}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.45rem' }}>
                      {txn.status || 'SUCCESS'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
            <button
              onClick={() => setPage(prev => Math.max(0, prev - 1))}
              disabled={page === 0}
              className="fintech-button fintech-button-outline"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Page {page + 1} of {totalPages} ({totalElements} total entries)
            </span>
            <button
              onClick={() => setPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={page >= totalPages - 1}
              className="fintech-button fintech-button-outline"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {selectedTxn && (
        <div className="modal-overlay" onClick={() => setSelectedTxn(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={22} color="#10b981" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  Transaction Receipt
                </h3>
              </div>
              <button 
                onClick={() => setSelectedTxn(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ textAlign: 'center', padding: '1rem 0', borderBottom: '1px solid var(--border-subtle)', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Settlement Amount
              </span>
              <div 
                style={{ 
                  fontSize: '2rem', 
                  fontWeight: 900, 
                  color: selectedTxn.transactionType === 'DEPOSIT' ? '#10b981' : 'var(--text-main)',
                  marginTop: '0.2rem'
                }} 
                className="num-tabular"
              >
                ₹{parseFloat(selectedTxn.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <span className="fintech-badge fintech-badge-success" style={{ marginTop: '0.4rem' }}>
                {selectedTxn.status || 'COMPLETED'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Reference Number:</span>
                <strong style={{ color: 'var(--text-main)', fontFamily: 'monospace' }}>{selectedTxn.referenceNumber}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Transaction Type:</span>
                <strong style={{ color: 'var(--text-main)' }}>{selectedTxn.transactionType}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Description / Remarks:</span>
                <span style={{ color: 'var(--text-main)' }}>{selectedTxn.description || 'Standard Banking Transaction'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Execution Date:</span>
                <span style={{ color: 'var(--text-main)' }}>{selectedTxn.createdAt ? new Date(selectedTxn.createdAt).toLocaleString() : 'Recent'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Settlement Network:</span>
                <span style={{ color: '#38bdf8', fontWeight: 600 }}>Core Banking JDBC Engine</span>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
              <button 
                onClick={() => setSelectedTxn(null)}
                className="fintech-button fintech-button-primary"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
