import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { customerAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { 
  FiLayers, 
  FiArrowUpRight, 
  FiArrowDownLeft, 
  FiSend, 
  FiPlus, 
  FiDownload, 
  FiAlertCircle 
} from 'react-icons/fi';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick Action Modal states
  const [activeModal, setActiveModal] = useState(null); // 'deposit', 'withdraw'
  const [modalAccount, setModalAccount] = useState('');
  const [modalAmount, setModalAmount] = useState('');
  const [modalDesc, setModalDesc] = useState('');
  const [modalError, setModalError] = useState(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [accRes, txRes] = await Promise.all([
        customerAPI.getAccounts(),
        customerAPI.getTransactions(),
      ]);
      setAccounts(accRes.data);
      setTransactions(txRes.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve dashboard statistics. Ensure server is online.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleQuickAction = async (e) => {
    e.preventDefault();
    setModalError(null);
    setModalSubmitting(true);
    try {
      const payload = {
        accountId: Number(modalAccount),
        amount: Number(modalAmount),
        description: modalDesc || `${activeModal === 'deposit' ? 'Quick Deposit' : 'Quick Withdrawal'}`
      };

      if (activeModal === 'deposit') {
        await customerAPI.deposit(payload);
      } else {
        await customerAPI.withdraw(payload);
      }

      // Close modal & reload data
      setActiveModal(null);
      setModalAccount('');
      setModalAmount('');
      setModalDesc('');
      await fetchData();
    } catch (err) {
      console.error(err);
      setModalError(err.response?.data?.message || 'Transaction processing failed.');
    } finally {
      setModalSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.status === 'ACTIVE' ? acc.balance : 0), 0);
  const activeAccounts = accounts.filter(acc => acc.status === 'ACTIVE');

  // Format Recharts data (last 6 transactions)
  const chartData = transactions
    .slice(0, 6)
    .reverse()
    .map(tx => ({
      name: tx.transactionType,
      amount: tx.amount,
      date: new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }));

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Financial Overview</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">Real-time status of your financial ecosystem.</p>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Balance Card */}
        <div className="p-6 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 rounded-2xl text-white shadow-xl flex flex-col justify-between h-48 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-6 translate-x-6 text-white/5 font-extrabold text-9xl select-none pointer-events-none">FV</div>
          <div>
            <p className="text-xs uppercase font-medium tracking-widest text-blue-100/80">Net Worth</p>
            <h3 className="text-4xl font-extrabold tracking-tight mt-1">
              ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4">
            <span className="text-blue-100">{activeAccounts.length} Active Accounts</span>
            <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider">Verified</span>
          </div>
        </div>

        {/* Dynamic Account Split summary cards */}
        {accounts.slice(0, 2).map((acc) => (
          <div key={acc.id} className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-48 transition-all hover:shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider
                  ${acc.accountType === 'SAVINGS' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-300'}
                `}>
                  {acc.accountType}
                </span>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{acc.accountNumber}</p>
              </div>
              <FiLayers className="w-5 h-5 text-gray-400 dark:text-slate-500" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Available Balance</p>
              <h4 className="text-2xl font-extrabold mt-0.5">
                ${acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h4>
            </div>
            <div className="text-[11px] border-t border-gray-100 dark:border-slate-800 pt-3 flex justify-between items-center text-gray-400">
              <span>Status: <span className="font-semibold text-emerald-500">{acc.status}</span></span>
              <button 
                onClick={() => customerAPI.downloadStatement(acc.id, acc.accountNumber)}
                className="hover:text-blue-500 flex items-center space-x-1 font-semibold transition-colors"
                title="Statement PDF"
              >
                <FiDownload className="w-3.5 h-3.5" />
                <span>PDF Statement</span>
              </button>
            </div>
          </div>
        ))}

        {/* Fallback if no accounts */}
        {accounts.length === 0 && (
          <div className="col-span-2 p-6 bg-yellow-50 border border-yellow-150 rounded-2xl dark:bg-slate-900 dark:border-slate-800 flex items-center space-x-4">
            <FiAlertCircle className="w-8 h-8 text-yellow-600" />
            <div>
              <p className="font-bold text-yellow-800 dark:text-yellow-400">No bank accounts registered</p>
              <p className="text-xs text-yellow-600 dark:text-slate-400">Go to My Accounts page to initialize one.</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions & Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Actions panel */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-lg">Quick Actions</h4>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => {
                if (activeAccounts.length > 0) {
                  setActiveModal('deposit');
                  setModalAccount(activeAccounts[0].id.toString());
                }
              }}
              disabled={activeAccounts.length === 0}
              className="flex flex-col items-center justify-center p-3 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl transition-all hover:scale-105 disabled:opacity-50 disabled:pointer-events-none"
            >
              <FiArrowDownLeft className="w-6 h-6 mb-1.5" />
              <span className="text-[11px] font-bold">Deposit</span>
            </button>

            <button
              onClick={() => {
                if (activeAccounts.length > 0) {
                  setActiveModal('withdraw');
                  setModalAccount(activeAccounts[0].id.toString());
                }
              }}
              disabled={activeAccounts.length === 0}
              className="flex flex-col items-center justify-center p-3 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl transition-all hover:scale-105 disabled:opacity-50 disabled:pointer-events-none"
            >
              <FiArrowUpRight className="w-6 h-6 mb-1.5" />
              <span className="text-[11px] font-bold">Withdraw</span>
            </button>

            <a
              href="/transfers"
              className="flex flex-col items-center justify-center p-3 bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl transition-all hover:scale-105"
            >
              <FiSend className="w-6 h-6 mb-1.5" />
              <span className="text-[11px] font-bold">Transfer</span>
            </a>
          </div>

          <div className="pt-2 border-t border-gray-150 dark:border-slate-800 text-xs text-gray-500 dark:text-slate-400">
            Depositing or withdrawing credits is immediate and tracked in the transaction log.
          </div>
        </div>

        {/* Recharts Analytics Panel */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <h4 className="font-bold text-lg mb-4">Transaction Activity</h4>
          <div className="w-full h-44">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" className="opacity-10 dark:opacity-30" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    labelStyle={{ fontWeight: 'bold' }}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={25} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                No recent transaction logs available to plot.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h4 className="font-bold text-lg">Recent Ledger Entries</h4>
          <a href="/transactions" className="text-xs text-blue-500 hover:underline font-semibold">
            View Statement Logs
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-slate-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Source/Target</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-850">
              {transactions.slice(0, 5).map((tx) => {
                const isDebit = tx.transactionType === 'WITHDRAWAL' || 
                  (tx.transactionType === 'TRANSFER' && accounts.some(a => a.accountNumber === tx.sourceAccountNumber));
                
                return (
                  <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      {new Date(tx.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider
                        ${tx.transactionType === 'DEPOSIT' && 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400'}
                        ${tx.transactionType === 'WITHDRAWAL' && 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400'}
                        ${tx.transactionType === 'TRANSFER' && 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400'}
                      `}>
                        {tx.transactionType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-400 dark:text-slate-500">
                      {tx.transactionType === 'TRANSFER' ? (
                        <span>{tx.sourceAccountNumber} &rarr; {tx.targetAccountNumber}</span>
                      ) : (
                        <span>{tx.transactionType === 'DEPOSIT' ? tx.targetAccountNumber : tx.sourceAccountNumber}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-gray-800 dark:text-slate-200 font-medium">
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
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-xs text-gray-400">
                    No transactions recorded on this account yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- QUICK ACTION MODAL (DEPOSIT / WITHDRAWAL) --- */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-250 dark:border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-fade-in text-gray-900 dark:text-slate-100">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-blue-700 to-indigo-700 text-white font-bold flex justify-between items-center">
              <span className="text-lg capitalize">Quick {activeModal}</span>
              <button 
                onClick={() => {
                  setActiveModal(null);
                  setModalError(null);
                }} 
                className="text-white/80 hover:text-white text-lg focus:outline-none"
              >
                &times;
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleQuickAction} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-red-950/20 border border-red-800 rounded-lg text-red-400 text-xs flex items-center space-x-2">
                  <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Account Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                  Target Account
                </label>
                <select
                  value={modalAccount}
                  onChange={(e) => setModalAccount(e.target.value)}
                  required
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  {activeAccounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.accountType} ({acc.accountNumber}) - ${acc.balance}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                  Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={modalAmount}
                  onChange={(e) => setModalAmount(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white"
                  placeholder="0.00"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={modalDesc}
                  onChange={(e) => setModalDesc(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white"
                  placeholder="e.g. Utility fund deposit"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-150 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setModalError(null);
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-505 rounded-lg text-white font-semibold text-sm transition-all hover:scale-102 flex items-center justify-center min-w-24"
                >
                  {modalSubmitting ? <Loader size="sm" /> : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
