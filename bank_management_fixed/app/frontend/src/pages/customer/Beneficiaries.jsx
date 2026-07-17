import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { customerAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiBookOpen, FiUserPlus, FiTrash2, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

const Beneficiaries = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchBeneficiaries = async () => {
    try {
      const response = await customerAPI.getBeneficiaries();
      setBeneficiaries(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve beneficiary listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBeneficiaries();
  }, []);

  const onSubmit = async (data) => {
    setError(null);
    setSuccess(false);
    setSubmitting(true);
    try {
      await customerAPI.addBeneficiary(data);
      setSuccess(true);
      reset();
      await fetchBeneficiaries();
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to add beneficiary.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this beneficiary?')) return;
    setError(null);
    try {
      await customerAPI.deleteBeneficiary(id);
      await fetchBeneficiaries();
    } catch (err) {
      console.error(err);
      setError('Failed to delete beneficiary.');
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Beneficiaries Directory</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">Add payees to send instant internal or external bank wire transfers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Register Beneficiary Card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4 h-fit">
          <h4 className="font-bold text-lg flex items-center space-x-2 border-b border-gray-150 dark:border-slate-850 pb-3">
            <FiUserPlus className="w-5 h-5 text-blue-500" />
            <span>Add Payee</span>
          </h4>

          {/* Feedback Alerts */}
          {error && (
            <div className="p-3 bg-red-950/20 border border-red-800 rounded-lg text-red-400 text-xs flex items-center space-x-2">
              <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-800 rounded-lg text-emerald-400 text-xs flex items-center space-x-2">
              <FiCheckCircle className="w-4 h-4" />
              <span>Payee successfully registered!</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Payee Full Name
              </label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${errors.name ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white`}
                placeholder="Jane Doe"
              />
              {errors.name && <p className="mt-1 text-[11px] text-red-400">{errors.name.message}</p>}
            </div>

            {/* Account Number */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Account Number
              </label>
              <input
                type="text"
                {...register('accountNumber', { required: 'Account number is required' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${errors.accountNumber ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white`}
                placeholder="e.g. FV-XXXXXXXX"
              />
              {errors.accountNumber && <p className="mt-1 text-[11px] text-red-400">{errors.accountNumber.message}</p>}
            </div>

            {/* Bank Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                {...register('bankName', { required: 'Bank name is required' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${errors.bankName ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white`}
                placeholder="e.g. FinVerse Bank"
              />
              {errors.bankName && <p className="mt-1 text-[11px] text-red-400">{errors.bankName.message}</p>}
            </div>

            {/* Confirm Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-bold text-sm transition-all hover:scale-102 flex items-center justify-center"
              >
                {submitting ? <Loader size="sm" /> : 'Confirm Add'}
              </button>
            </div>
          </form>
        </div>

        {/* Payees Directory List */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-lg flex items-center space-x-2 border-b border-gray-150 dark:border-slate-850 pb-3">
            <FiBookOpen className="w-5 h-5 text-indigo-500" />
            <span>Registered Directory</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {beneficiaries.map((ben) => (
              <div 
                key={ben.id} 
                className="p-4 bg-gray-50 dark:bg-slate-850 border border-gray-200 dark:border-slate-800/80 rounded-xl flex justify-between items-start hover:shadow-sm transition-all"
              >
                <div className="space-y-1">
                  <p className="font-bold text-sm text-gray-800 dark:text-white">{ben.name}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 font-mono tracking-wide">{ben.accountNumber}</p>
                  <span className="inline-block px-2 py-0.5 text-[9px] font-semibold bg-blue-105 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded uppercase">
                    {ben.bankName}
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(ben.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  title="Remove Beneficiary"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {beneficiaries.length === 0 && (
              <div className="col-span-2 text-center py-12 text-gray-400 text-sm">
                Your directory is empty. Complete the form to register your first payee.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Beneficiaries;
