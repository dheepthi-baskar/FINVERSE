import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { 
  FiUsers, 
  FiLayers, 
  FiList, 
  FiTrendingUp, 
  FiToggleLeft, 
  FiToggleRight, 
  FiSearch, 
  FiAlertCircle 
} from 'react-icons/fi';

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      const [userRes, accRes, txRes] = await Promise.all([
        adminAPI.getUsers(searchQuery),
        adminAPI.getAccounts(),
        adminAPI.getTransactions()
      ]);
      setUsers(userRes.data);
      setAccounts(accRes.data);
      setTransactions(txRes.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve admin directory details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchQuery]);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await adminAPI.updateUserStatus(userId, nextStatus);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert('Could not update user status.');
    }
  };

  const handleToggleAccountStatus = async (accountId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await adminAPI.updateAccountStatus(accountId, nextStatus);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert('Could not update account status.');
    }
  };

  if (loading) return <Loader fullScreen />;

  // Calculate totals
  const customerCount = users.filter(u => u.role === 'ROLE_CUSTOMER').length;
  const activeAccountsCount = accounts.filter(a => a.status === 'ACTIVE').length;
  const totalReserveLiquidity = accounts.reduce((sum, acc) => sum + (acc.status === 'ACTIVE' ? acc.balance : 0), 0);

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Admin Operations Cockpit</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">System metrics, account lockouts, and transaction registries.</p>
      </div>

      {/* Admin stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Total reserves */}
        <div className="p-6 bg-gradient-to-br from-indigo-700 via-indigo-650 to-blue-700 rounded-2xl text-white shadow-xl flex flex-col justify-between h-36">
          <div>
            <p className="text-xs uppercase font-medium tracking-widest text-indigo-150">Vault Deposits Pool</p>
            <h3 className="text-3xl font-bold tracking-tight mt-1">
              ${totalReserveLiquidity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="text-xs text-indigo-150 flex items-center space-x-1.5">
            <FiTrendingUp className="w-4 h-4" />
            <span>USD Reserves Pool</span>
          </div>
        </div>

        {/* Customer count */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase font-bold text-gray-400">Total Customers</span>
            <FiUsers className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-3xl font-bold text-gray-800 dark:text-white">{customerCount}</h3>
          <div className="text-[11px] text-gray-450 text-gray-400">Registered profiles</div>
        </div>

        {/* Account count */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase font-bold text-gray-400">Total Accounts</span>
            <FiLayers className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-3xl font-bold text-gray-800 dark:text-white">{accounts.length}</h3>
          <div className="text-[11px] text-emerald-500 font-semibold">{activeAccountsCount} active vaults</div>
        </div>

        {/* Transaction count */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase font-bold text-gray-400">Total Transactions</span>
            <FiList className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="text-3xl font-bold text-gray-800 dark:text-white">{transactions.length}</h3>
          <div className="text-[11px] text-gray-400">System ledger size</div>
        </div>
      </div>

      {/* Main grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* User registry management */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-150 dark:border-slate-850">
            <h4 className="font-bold text-lg">Customer Registry</h4>
            <div className="relative w-full sm:w-48">
              <FiSearch className="absolute left-2.5 top-2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-2 py-1 bg-gray-50 dark:bg-slate-850 border border-gray-300 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs text-gray-900 dark:text-white"
                placeholder="Search..."
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-500 dark:text-slate-400">
              <thead className="text-[10px] text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
                <tr>
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Username</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5 text-center">Status</th>
                  <th className="px-4 py-2.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-850">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-800 dark:text-slate-200">
                      {u.fullName}
                      <p className="text-[10px] font-normal text-gray-400 dark:text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">{u.username}</td>
                    <td className="px-4 py-3 uppercase tracking-wider text-[9px] font-bold text-blue-500">{u.role.substring(5)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px]
                        ${u.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400'}
                      `}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleUserStatus(u.id, u.status)}
                        className={`text-lg focus:outline-none transition-colors
                          ${u.status === 'ACTIVE' ? 'text-blue-500 hover:text-blue-600' : 'text-slate-400 hover:text-slate-500'}
                        `}
                        title={u.status === 'ACTIVE' ? 'Lock Account' : 'Unlock Account'}
                      >
                        {u.status === 'ACTIVE' ? <FiToggleRight className="w-6 h-6 inline" /> : <FiToggleLeft className="w-6 h-6 inline" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bank accounts management */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-lg border-b border-gray-150 dark:border-slate-850 pb-3">Financial Accounts Ledger</h4>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-500 dark:text-slate-400">
              <thead className="text-[10px] text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
                <tr>
                  <th className="px-4 py-2.5">Owner</th>
                  <th className="px-4 py-2.5">Acc Number</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5 text-right">Balance</th>
                  <th className="px-4 py-2.5 text-center">Status</th>
                  <th className="px-4 py-2.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-850">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-800 dark:text-slate-200">{acc.fullName}</td>
                    <td className="px-4 py-3 font-mono">{acc.accountNumber}</td>
                    <td className="px-4 py-3 uppercase tracking-wider text-[9px] font-bold text-indigo-500">{acc.accountType}</td>
                    <td className="px-4 py-3 text-right font-bold text-gray-900 dark:text-white">${acc.balance.toFixed(2)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px]
                        ${acc.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400'}
                      `}>
                        {acc.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleAccountStatus(acc.id, acc.status)}
                        className={`text-lg focus:outline-none transition-colors
                          ${acc.status === 'ACTIVE' ? 'text-blue-500 hover:text-blue-600' : 'text-slate-400 hover:text-slate-500'}
                        `}
                        title={acc.status === 'ACTIVE' ? 'Lock Account' : 'Unlock Account'}
                      >
                        {acc.status === 'ACTIVE' ? <FiToggleRight className="w-6 h-6 inline" /> : <FiToggleLeft className="w-6 h-6 inline" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
