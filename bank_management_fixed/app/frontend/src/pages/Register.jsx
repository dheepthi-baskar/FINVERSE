import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { FiUser, FiLock, FiMail, FiPhone, FiCheck, FiAlertCircle } from 'react-icons/fi';
import Loader from '../components/Loader';

const Register = () => {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setError(null);
    setSubmitting(true);
    try {
      await authAPI.register(data);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed. Username or email may already be registered.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative font-sans">
      {/* Background shapes */}
      <div className="absolute top-10 left-10 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex justify-center items-center space-x-2">
          <span className="text-4xl">🏦</span>
          <span className="font-extrabold text-3xl text-white tracking-wider">FinVerse</span>
        </div>
        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-white">
          Create your bank account
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300 transition-colors">
            Sign in here
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg z-10">
        <div className="bg-slate-950 py-8 px-4 border border-slate-800 shadow-2xl rounded-2xl sm:px-10">
          
          {/* Success Banner */}
          {success && (
            <div className="mb-6 bg-emerald-900/30 border border-emerald-800 text-emerald-300 p-3 rounded-lg flex items-center space-x-3 text-sm">
              <FiCheck className="w-5 h-5 flex-shrink-0" />
              <span>Registration successful! Redirecting to login page...</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mb-6 bg-red-900/30 border border-red-800 text-red-300 p-3 rounded-lg flex items-center space-x-3 text-sm">
              <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register('fullName', { required: 'Full name is required' })}
                  className={`mt-1 block w-full px-3 py-2.5 bg-slate-900/50 border ${errors.fullName ? 'border-red-500' : 'border-slate-800'} rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                  placeholder="John Doe"
                />
                {errors.fullName && <p className="mt-1 text-[11px] text-red-400">{errors.fullName.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                  })}
                  className={`mt-1 block w-full px-3 py-2.5 bg-slate-900/50 border ${errors.email ? 'border-red-500' : 'border-slate-800'} rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                  placeholder="john@example.com"
                />
                {errors.email && <p className="mt-1 text-[11px] text-red-400">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  {...register('username', { 
                    required: 'Username is required',
                    minLength: { value: 3, message: 'Must be at least 3 characters' }
                  })}
                  className={`mt-1 block w-full px-3 py-2.5 bg-slate-900/50 border ${errors.username ? 'border-red-500' : 'border-slate-800'} rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                  placeholder="john_doe"
                />
                {errors.username && <p className="mt-1 text-[11px] text-red-400">{errors.username.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Must be at least 6 characters' }
                  })}
                  className={`mt-1 block w-full px-3 py-2.5 bg-slate-900/50 border ${errors.password ? 'border-red-500' : 'border-slate-800'} rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm`}
                  placeholder="••••••••"
                />
                {errors.password && <p className="mt-1 text-[11px] text-red-400">{errors.password.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 text-slate-300">
                  Phone Number
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  className="mt-1 block w-full px-3 py-2.5 bg-slate-900/50 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="1234567890"
                />
              </div>

              {/* Role Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-350 text-slate-300">
                  Account Purpose / Role
                </label>
                <select
                  {...register('role', { required: 'Please select a role' })}
                  className="mt-1 block w-full px-3 py-2.5 bg-slate-900/50 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none cursor-pointer"
                >
                  <option value="ROLE_CUSTOMER" className="bg-slate-950">Customer Banking</option>
                  <option value="ROLE_ADMIN" className="bg-slate-950">System Administration</option>
                </select>
              </div>
            </div>

            {/* Terms and conditions check */}
            <div className="flex items-center pt-2">
              <input
                id="terms"
                type="checkbox"
                required
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-800 rounded"
              />
              <label htmlFor="terms" className="ml-2 block text-xs text-slate-400">
                I agree to the terms of service and auditing declarations.
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting || success}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all hover:scale-[1.01] disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting ? <Loader size="sm" /> : 'Register Account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
