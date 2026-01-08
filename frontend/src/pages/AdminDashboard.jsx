import React, { useState, useEffect } from 'react';
import { transactionAPI, fundAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [balance, setBalance] = useState(0);
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    transaction_type: 'add',
    amount: '',
    description: ''
  });

  useEffect(() => {
    fetchBalance();
    fetchStats();
    fetchRecentTransactions();
  }, []);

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

  const fetchRecentTransactions = async () => {
    try {
      const response = await transactionAPI.getAll({ page: 1, limit: 5 });
      setTransactions(response.data.data.transactions);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await transactionAPI.create({
        transaction_type: formData.transaction_type,
        amount: parseFloat(formData.amount),
        description: formData.description
      });

      setSuccess('Transaction created successfully!');
      setFormData({ transaction_type: 'add', amount: '', description: '' });

      // Refresh data
      fetchBalance();
      fetchStats();
      fetchRecentTransactions();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      await transactionAPI.delete(id);
      setSuccess('Transaction deleted successfully!');
      fetchBalance();
      fetchStats();
      fetchRecentTransactions();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete transaction');
    }
  };

  const formatAmount = (amount) => {
    return parseFloat(amount).toFixed(2);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="admin-dashboard">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
      </div>

      {/* Balance Overview */}
      <div className="dashboard-grid">
        <div className="card balance-card-admin">
          <h2>Current Balance</h2>
          <div className="balance-amount-admin">${formatAmount(balance)}</div>
        </div>

        {stats && (
          <>
            <div className="card stat-card">
              <h3>Total Added</h3>
              <div className="stat-amount credit">${formatAmount(stats.total_added)}</div>
            </div>
            <div className="card stat-card">
              <h3>Total Debited</h3>
              <div className="stat-amount debit">${formatAmount(stats.total_debited)}</div>
            </div>
            <div className="card stat-card">
              <h3>Total Transactions</h3>
              <div className="stat-amount">{stats.total_transactions}</div>
            </div>
          </>
        )}
      </div>

      {/* Create Transaction Form */}
      <div className="card form-card">
        <h2>Create Transaction</h2>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="transaction_type">Transaction Type</label>
              <select
                id="transaction_type"
                name="transaction_type"
                value={formData.transaction_type}
                onChange={handleInputChange}
                required
              >
                <option value="add">Add Money</option>
                <option value="topup">Top Up</option>
                <option value="debit">Debit</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount ($)</label>
              <input
                type="number"
                id="amount"
                name="amount"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter transaction description..."
            />
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Transaction'}
          </button>
        </form>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h2>Recent Transactions</h2>
        <div className="table-container">
          <table className="transactions-table-admin">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Balance After</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">No transactions yet</td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.created_at)}</td>
                    <td>
                      <span className={`type-badge ${
                        transaction.transaction_type === 'debit' ? 'type-debit' : 'type-credit'
                      }`}>
                        {transaction.transaction_type.toUpperCase()}
                      </span>
                    </td>
                    <td className={transaction.transaction_type === 'debit' ? 'type-debit' : 'type-credit'}>
                      {transaction.transaction_type === 'debit' ? '-' : '+'}
                      ${formatAmount(transaction.amount)}
                    </td>
                    <td>${formatAmount(transaction.current_balance)}</td>
                    <td>{transaction.description || '-'}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(transaction.id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
