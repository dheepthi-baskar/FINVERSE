import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { customerAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiSend, FiAlertCircle, FiCheckCircle, FiUserCheck, FiLayers } from 'react-icons/fi';

const Transfers = () => {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      sourceAccountId: '',
      targetAccountNumber: '',
      amount: '',
      description: ''
    }
  });

  const selectedSourceId = watch('sourceAccountId');
  const activeAccounts = accounts.filter(acc => acc.status === 'ACTIVE');

  // Find selected account balance
  const activeSourceAccount = activeAccounts.find(acc => acc.id === Number(selectedSourceId));
  const availableBalance = activeSourceAccount ? activeSourceAccount.balance : 0;

  const fetchData = async () => {
    try {
      const [accRes, benRes] = await Promise.all([
        customerAPI.getAccounts(),
        customerAPI.getBeneficiaries()
      ]);
      setAccounts(accRes.data);
      setBeneficiaries(benRes.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve transfer details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (data) => {
    setError(null);
    setSuccess(false);
    setSubmitting(true);

    try {
      const payload = {
        sourceAccountId: Number(data.sourceAccountId),
        targetAccountNumber: data.targetAccountNumber,
        amount: Number(data.amount),
        description: data.description || `Transfer to ${data.targetAccountNumber}`
      };

      await customerAPI.transfer(payload);
      setSuccess(true);
      reset({
        sourceAccountId: '',
        targetAccountNumber: '',
        amount: '',
        description: ''
      });
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Transfer failed. Check recipient account number.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Fund Transfer</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">Instantly wire money to internal checkings or savings vaults.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Transfer Form */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
          <h4 className="font-bold text-lg border-b border-gray-100 dark:border-slate-800 pb-3 flex items-center space-x-2">
            <FiSend className="w-5 h-5 text-blue-500" />
            <span>Wire Setup</span>
          </h4>

          {/* Feedback Alerts */}
          {error && (
            <div className="p-3 bg-red-950/20 border border-red-800 rounded-lg text-red-400 text-sm flex items-center space-x-3">
              <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-800 rounded-lg text-emerald-400 text-sm flex items-center space-x-3">
              <FiCheckCircle className="w-5 h-5 flex-shrink-0" />
              <span>Transfer completed successfully! Balances updated.</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Source Account */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Select Source Account
              </label>
              <select
                {...register('sourceAccountId', { required: 'Please select a source account' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${errors.sourceAccountId ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white`}
              >
                <option value="">-- Choose Account --</option>
                {activeAccounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountType} ({acc.accountNumber}) - Available Balance: ${acc.balance.toFixed(2)}
                  </option>
                ))}
              </select>
              {errors.sourceAccountId && <p className="mt-1 text-[11px] text-red-400">{errors.sourceAccountId.message}</p>}
              {activeSourceAccount && (
                <p className="mt-1.5 text-xs text-blue-500 dark:text-blue-400 font-medium">
                  Available to send: ${availableBalance.toFixed(2)}
                </p>
              )}
            </div>

            {/* Recipient Account Number */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Recipient Account Number
              </label>
              <input
                type="text"
                {...register('targetAccountNumber', { required: 'Recipient account number is required' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${errors.targetAccountNumber ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white`}
                placeholder="e.g. FV-XXXXXXXX"
              />
              {errors.targetAccountNumber && <p className="mt-1 text-[11px] text-red-400">{errors.targetAccountNumber.message}</p>}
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
                {...register('amount', { 
                  required: 'Amount is required',
                  min: { value: 0.01, message: 'Amount must be greater than zero' },
                  validate: (val) => Number(val) <= availableBalance || 'Insufficient funds in selected account'
                })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${errors.amount ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white`}
                placeholder="0.00"
              />
              {errors.amount && <p className="mt-1 text-[11px] text-red-400">{errors.amount.message}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Memo / Description
              </label>
              <input
                type="text"
                {...register('description')}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white"
                placeholder="e.g. Rent payment"
              />
            </div>

            {/* Confirm Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || activeAccounts.length === 0}
                className="w-full py-3 bg-blue-600 hover:bg-blue-550 hover:bg-blue-500 rounded-lg text-white font-bold text-sm transition-all hover:scale-102 flex items-center justify-center disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting ? <Loader size="sm" /> : 'Execute Instant Transfer'}
              </button>
            </div>
          </form>
        </div>

        {/* Beneficiaries Sidebar Quick Selection */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-lg border-b border-gray-150 dark:border-slate-850 pb-3 flex items-center space-x-2">
            <FiUserCheck className="w-5 h-5 text-indigo-500" />
            <span>Quick-Select Payees</span>
          </h4>
          
          <div className="space-y-2 overflow-y-auto max-h-96 pr-2">
            {beneficiaries.map((ben) => (
              <div 
                key={ben.id}
                onClick={() => setValue('targetAccountNumber', ben.accountNumber, { shouldValidate: true })}
                className="p-3 bg-gray-50 dark:bg-slate-850 hover:bg-blue-50 dark:hover:bg-blue-950/20 border border-gray-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-900 rounded-xl cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-xs text-gray-800 dark:text-slate-200">{ben.name}</span>
                  <span className="text-[9px] uppercase font-bold text-blue-500">{ben.bankName}</span>
                </div>
                <div className="text-[11px] text-gray-500 dark:text-slate-500 mt-1 font-mono">{ben.accountNumber}</div>
              </div>
            ))}

            {beneficiaries.length === 0 && (
              <div className="text-center py-8 text-xs text-gray-400">
                No payees registered yet.{' '}
                <a href="/beneficiaries" className="text-blue-500 hover:underline">Add Beneficiary</a>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Transfers;
