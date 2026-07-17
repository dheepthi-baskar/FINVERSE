import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiFilter, FiSearch, FiDownload, FiInfo, FiLayers } from 'react-icons/fi';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [searchDesc, setSearchDesc] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterAccount, setFilterAccount] = useState('ALL');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txRes, accRes] = await Promise.all([
          customerAPI.getTransactions(),
          customerAPI.getAccounts()
        ]);
        setTransactions(txRes.data);
        setAccounts(accRes.data);
      } catch (err) {
        console.error(err);
        setError('Could not retrieve transaction logs.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader fullScreen />;

  // Filtered transactions computed property
  const filteredTransactions = transactions.filter((tx) => {
    // Description Search
    const matchesSearch = tx.description.toLowerCase().includes(searchDesc.toLowerCase()) ||
                          tx.sourceAccountNumber.toLowerCase().includes(searchDesc.toLowerCase()) ||
                          tx.targetAccountNumber.toLowerCase().includes(searchDesc.toLowerCase());

    // Type Filter
    const matchesType = filterType === 'ALL' || tx.transactionType === filterType;

    // Account Filter
    let matchesAccount = true;
    if (filterAccount !== 'ALL') {
      const selectedAccNum = accounts.find(a => a.id === Number(filterAccount))?.accountNumber;
      matchesAccount = tx.sourceAccountNumber === selectedAccNum || tx.targetAccountNumber === selectedAccNum;
    }

    return matchesSearch && matchesType && matchesAccount;
  });

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Audit Statement Logs</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">Audited historical entries of deposits, withdrawals, and fund wires.</p>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center">
        
        {/* Search */}
        <div className="w-full md:flex-1 relative">
          <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            value={searchDesc}
            onChange={(e) => setSearchDesc(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white"
            placeholder="Search description, account number..."
          />
        </div>

        {/* Type Select */}
        <div className="w-full md:w-48 flex items-center space-x-2">
          <FiFilter className="text-gray-400 flex-shrink-0" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white appearance-none cursor-pointer"
          >
            <option value="ALL">All Flows</option>
            <option value="DEPOSIT">Deposits</option>
            <option value="WITHDRAWAL">Withdrawals</option>
            <option value="TRANSFER">Transfers</option>
          </select>
        </div>

        {/* Account Select */}
        <div className="w-full md:w-56 flex items-center space-x-2">
          <FiLayers className="text-gray-400 flex-shrink-0" />
          <select
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white appearance-none cursor-pointer"
          >
            <option value="ALL">All Vaults</option>
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>
                {acc.accountType} ({acc.accountNumber})
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Transactions Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-slate-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Flow Type</th>
                <th className="px-6 py-3">Accounts Linked</th>
                <th className="px-6 py-3">Memo</th>
                <th className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-850">
              {filteredTransactions.map((tx) => {
                // If it is a transfer, check if the logged in user is the source or recipient
                // to decide whether to render as green(+) or red(-)
                const isDebit = tx.transactionType === 'WITHDRAWAL' ||
                                (tx.transactionType === 'TRANSFER' && accounts.some(a => a.accountNumber === tx.sourceAccountNumber));

                return (
                  <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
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
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-400 dark:text-slate-500">
                      {tx.transactionType === 'TRANSFER' ? (
                        <div className="flex items-center space-x-1.5">
                          <span className="font-semibold text-gray-700 dark:text-slate-350">{tx.sourceAccountNumber}</span>
                          <span>&rarr;</span>
                          <span className="font-semibold text-gray-700 dark:text-slate-350">{tx.targetAccountNumber}</span>
                        </div>
                      ) : (
                        <span>{tx.transactionType === 'DEPOSIT' ? tx.targetAccountNumber : tx.sourceAccountNumber}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-800 dark:text-slate-200 font-medium">
                      {tx.description}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-right font-bold text-sm
                      ${isDebit ? 'text-red-500' : 'text-emerald-500'}
                    `}>
                      {isDebit ? '-' : '+'} ${tx.amount.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-xs text-gray-400">
                    No transactions match current filter configurations.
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
