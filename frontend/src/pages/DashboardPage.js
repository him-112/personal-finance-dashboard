import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import TransactionForm from '../components/TransactionForm';
import SummaryChart from '../components/SummaryChart';

const DashboardPage = () => {
  const { token, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    try {
      const summaryRes = await axios.get('http://localhost:8010/api/transactions/summary', config);
      setSummary(summaryRes.data);

      const transactionsRes = await axios.get('http://localhost:8010/api/transactions', config);
      setTransactions(transactionsRes.data);
    } catch (err) {
      setError('Failed to fetch data');
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token, fetchData]);

  const handleTransactionAdded = (newTransaction) => {
    // Re-fetch all data to ensure summary and list are up-to-date
    fetchData();
  };
  
  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this transaction?')){
        const config = { headers: { Authorization: `Bearer ${token}` } };
        try {
            await axios.delete(`http://localhost:8010/api/transactions/${id}`, config);
            fetchData(); // Re-fetch data after deletion
        } catch (err) {
            console.error('Failed to delete transaction', err);
        }
    }
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <button onClick={logout} className="logout-btn">Logout</button>
      </header>

      {error && <p className="error-message">{error}</p>}

      {summary && (
        <div className="summary-section">
          <div className="summary-card">
            <h4>Total Income</h4>
            <p className="income">${summary.totalIncome.toFixed(2)}</p>
          </div>
          <div className="summary-card">
            <h4>Total Expense</h4>
            <p className="expense">${summary.totalExpense.toFixed(2)}</p>
          </div>
          <div className="summary-card">
            <h4>Balance</h4>
            <p className="balance">${summary.balance.toFixed(2)}</p>
          </div>
        </div>
      )}

      <div className="main-content">
        <div className="form-and-chart">
            <TransactionForm token={token} onTransactionAdded={handleTransactionAdded} />
            {summary && summary.categorySummary.length > 0 && (
                <SummaryChart data={summary.categorySummary} />
            )}
        </div>
        <div className="transactions-list">
            <h3>Recent Transactions</h3>
            <ul>
                {transactions.map(t => (
                    <li key={t._id} className={t.type}>
                        <span>{t.description} ({t.category})</span>
                        <span>${t.amount.toFixed(2)}</span>
                        <button onClick={() => handleDelete(t._id)} className="delete-btn">X</button>
                    </li>
                ))}
            </ul>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;