import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiLayers, FiSearch, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAccounts = async () => {
    try {
      const res = await adminAPI.getAccounts();
      setAccounts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleToggleStatus = async (accountId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await adminAPI.updateAccountStatus(accountId, nextStatus);
      await fetchAccounts();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Loader fullScreen />;

  // Filter accounts client side
  const filteredAccounts = accounts.filter(acc => 
    acc.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.accountNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">System Accounts Ledger</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">View balances and freeze/unfreeze checkings and savings vaults.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            placeholder="Search account, owner name..."
          />
        </div>
      </div>

      <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-slate-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
              <tr>
                <th className="px-6 py-3">Account ID</th>
                <th className="px-6 py-3">Account Owner</th>
                <th className="px-6 py-3">Username</th>
                <th className="px-6 py-3">Account Number</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3 text-right">Balance</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-center">Freeze/Unfreeze</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-855">
              {filteredAccounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{acc.id}</td>
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{acc.fullName}</td>
                  <td className="px-6 py-4">{acc.username}</td>
                  <td className="px-6 py-4 font-mono text-xs">{acc.accountNumber}</td>
                  <td className="px-6 py-4 uppercase text-[10px] tracking-wider font-bold text-indigo-500">{acc.accountType}</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900 dark:text-white">${acc.balance.toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px]
                      ${acc.status === 'ACTIVE' ? 'bg-emerald-105 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400'}
                    `}>
                      {acc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleToggleStatus(acc.id, acc.status)}
                      className="focus:outline-none"
                    >
                      {acc.status === 'ACTIVE' ? (
                        <FiToggleRight className="w-7 h-7 text-blue-600 hover:text-blue-500" />
                      ) : (
                        <FiToggleLeft className="w-7 h-7 text-slate-400 hover:text-slate-500" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Accounts;
