import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiList, FiSearch, FiArrowUpRight, FiArrowDownLeft, FiRefreshCw } from 'react-icons/fi';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTransactions = async () => {
    try {
      const res = await adminAPI.getTransactions();
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  if (loading) return <Loader fullScreen />;

  // Filter transactions client side
  const filteredTransactions = transactions.filter(tx => 
    tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.sourceAccountNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.targetAccountNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.sourceAccountOwner.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.targetAccountOwner.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.transactionType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">System Ledger Audits</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">Global audit logs of all transaction flows across checking and savings vaults.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="Search memo, account, owner..."
            />
          </div>
          <button 
            onClick={fetchTransactions}
            className="p-2 border border-gray-300 dark:border-slate-800 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-850 transition-colors"
            title="Refresh Ledger"
          >
            <FiRefreshCw className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-slate-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
              <tr>
                <th className="px-6 py-3">Tx ID</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Flow Type</th>
                <th className="px-6 py-3">Source Account</th>
                <th className="px-6 py-3">Recipient Account</th>
                <th className="px-6 py-3">Memo / Description</th>
                <th className="px-6 py-3 text-right">Flow Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-855">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{tx.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs">
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider
                      ${tx.transactionType === 'DEPOSIT' && 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400'}
                      ${tx.transactionType === 'WITHDRAWAL' && 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400'}
                      ${tx.transactionType === 'TRANSFER' && 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400'}
                    `}>
                      {tx.transactionType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-800 dark:text-slate-200">{tx.sourceAccountOwner}</p>
                    <p className="text-[11px] text-gray-400 font-mono">{tx.sourceAccountNumber}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-800 dark:text-slate-200">{tx.targetAccountOwner}</p>
                    <p className="text-[11px] text-gray-400 font-mono">{tx.targetAccountNumber}</p>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-800 dark:text-slate-200">{tx.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-gray-900 dark:text-white">
                    ${tx.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-xs text-gray-400">
                    No transactions currently match search filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
