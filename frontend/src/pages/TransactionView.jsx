import React, { useState, useEffect } from 'react';
import { transactionAPI, fundAPI } from '../services/api';
import './TransactionView.css';

const TransactionView = () => {
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    type: '',
    search: ''
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchTransactions();
    fetchBalance();
    fetchStats();
  }, [filters.page, filters.limit, filters.type]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await transactionAPI.getAll(filters);
      setTransactions(response.data.data.transactions);
      setPagination(response.data.data.pagination);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await fundAPI.getBalance();
      setBalance(response.data.data.balance);
    } catch (err) {
      console.error('Failed to fetch balance:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fundAPI.getStats();
      setStats(response.data.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleSearch = () => {
    setFilters({ ...filters, page: 1 });
    fetchTransactions();
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value, page: 1 });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatAmount = (amount) => {
    return parseFloat(amount).toFixed(2);
  };

  const getTypeClass = (type) => {
    switch (type) {
      case 'add':
      case 'topup':
        return 'type-credit';
      case 'debit':
        return 'type-debit';
      default:
        return '';
    }
  };

  const getTypeSymbol = (type) => {
    switch (type) {
      case 'add':
      case 'topup':
        return '+';
      case 'debit':
        return '-';
      default:
        return '';
    }
  };

  return (
    <div className="transaction-view">
      <div className="page-header">
        <h1>Transactions</h1>
      </div>

      {/* Balance Card */}
      <div className="balance-card">
        <div className="balance-info">
          <h2>Current Balance</h2>
          <div className="balance-amount">${formatAmount(balance)}</div>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">Total Added</div>
              <div className="stat-value credit">${formatAmount(stats.total_added)}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Total Debited</div>
              <div className="stat-value debit">${formatAmount(stats.total_debited)}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Total Transactions</div>
              <div className="stat-value">{stats.total_transactions}</div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>Type:</label>
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          >
            <option value="">All Types</option>
            <option value="add">Add</option>
            <option value="topup">Top Up</option>
            <option value="debit">Debit</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Search:</label>
          <input
            type="text"
            placeholder="Search description..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn-search">
            Search
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Transactions Table */}
      {loading ? (
        <div className="loading">Loading transactions...</div>
      ) : (
        <>
          <div className="table-container">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance After</th>
                  <th>Description</th>
                  <th>Created By</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="no-data">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{formatDate(transaction.created_at)}</td>
                      <td>
                        <span className={`type-badge ${getTypeClass(transaction.transaction_type)}`}>
                          {transaction.transaction_type.toUpperCase()}
                        </span>
                      </td>
                      <td className={getTypeClass(transaction.transaction_type)}>
                        {getTypeSymbol(transaction.transaction_type)}${formatAmount(transaction.amount)}
                      </td>
                      <td>${formatAmount(transaction.current_balance)}</td>
                      <td>{transaction.description || '-'}</td>
                      <td>{transaction.creator?.username || 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                disabled={filters.page === 1}
                className="btn-page"
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                disabled={filters.page === pagination.pages}
                className="btn-page"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TransactionView;
