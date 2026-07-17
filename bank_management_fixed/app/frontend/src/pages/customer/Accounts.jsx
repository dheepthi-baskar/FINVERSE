import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiPlus, FiGrid, FiLayers, FiDownload, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Create Account states
  const [showForm, setShowForm] = useState(false);
  const [accountType, setAccountType] = useState('SAVINGS');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  const fetchAccounts = async () => {
    try {
      const response = await customerAPI.getAccounts();
      setAccounts(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch accounts list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    setError(null);
    try {
      await customerAPI.createAccount(accountType);
      setFormSuccess(true);
      setTimeout(() => {
        setShowForm(false);
        setFormSuccess(false);
      }, 1500);
      await fetchAccounts();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create new account.');
    } finally {
      setFormSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Bank Accounts</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">View and open checking and savings vaults.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center space-x-2 transition-all hover:scale-103 shadow-md shadow-blue-600/10"
        >
          <FiPlus className="w-4 h-4" />
          <span>Open Account</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-3 bg-red-950/20 border border-red-800 rounded-lg text-red-400 text-sm flex items-center space-x-3">
          <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Account Opening Drawer/Card */}
      {showForm && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm max-w-md animate-fade-in">
          <h4 className="font-bold text-lg mb-4">Open New Financial Vault</h4>
          {formSuccess ? (
            <div className="p-3 bg-emerald-950/20 border border-emerald-800 rounded-lg text-emerald-400 text-xs flex items-center space-x-2">
              <FiCheckCircle className="w-4 h-4" />
              <span>Account initialized successfully!</span>
            </div>
          ) : (
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                  Vault Type
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="SAVINGS">SAVINGS (Standard yields, high security)</option>
                  <option value="CHECKING">CHECKING (Daily ledger audits, direct transfers)</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-semibold text-sm transition-all hover:scale-102 flex items-center justify-center min-w-24"
                >
                  {formSubmitting ? <Loader size="sm" /> : 'Confirm Open'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((acc) => (
          <div 
            key={acc.id} 
            className={`p-6 bg-white dark:bg-slate-900 border rounded-2xl shadow-sm flex flex-col justify-between h-56 transition-all hover:shadow-md relative overflow-hidden
              ${acc.status === 'INACTIVE' ? 'border-dashed border-gray-300 dark:border-slate-800 opacity-60' : 'border-gray-200 dark:border-slate-800'}
            `}
          >
            {/* Design Watermark */}
            <div className="absolute right-0 bottom-0 translate-y-6 translate-x-6 text-gray-200 dark:text-slate-800/10 font-extrabold text-9xl select-none pointer-events-none">
              {acc.accountType.substring(0, 1)}
            </div>

            <div className="flex justify-between items-start z-10">
              <div>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider
                  ${acc.accountType === 'SAVINGS' ? 'bg-emerald-105 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400'}
                `}>
                  {acc.accountType}
                </span>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">{acc.accountNumber}</p>
              </div>
              <FiLayers className="w-6 h-6 text-gray-400 dark:text-slate-500" />
            </div>

            <div className="z-10">
              <p className="text-xs text-gray-500 dark:text-slate-400">Available Balance</p>
              <h3 className="text-3xl font-extrabold mt-0.5 text-gray-800 dark:text-white">
                ${acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>

            <div className="text-[11px] border-t border-gray-150 dark:border-slate-850 pt-3.5 flex justify-between items-center text-gray-500 dark:text-slate-400 z-10">
              <span>Status: <span className={`font-bold uppercase ${acc.status === 'ACTIVE' ? 'text-emerald-500' : 'text-red-500'}`}>{acc.status}</span></span>
              {acc.status === 'ACTIVE' ? (
                <button
                  onClick={() => customerAPI.downloadStatement(acc.id, acc.accountNumber)}
                  className="hover:text-blue-500 flex items-center space-x-1 font-semibold transition-colors focus:outline-none"
                  title="Generate statement PDF"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  <span>Statement PDF</span>
                </button>
              ) : (
                <span className="text-[10px] text-gray-400 italic">Vault Locked</span>
              )}
            </div>
          </div>
        ))}

        {accounts.length === 0 && (
          <div className="col-span-2 text-center py-12 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl text-gray-400">
            No accounts currently associated with this profile. Please click "Open Account" to create a new vault.
          </div>
        )}
      </div>

    </div>
  );
};

export default Accounts;
