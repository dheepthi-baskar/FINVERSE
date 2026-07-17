import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { customerAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiUser, FiKey, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

const Profile = () => {
  const { user, updateProfileInState } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [submittingPassword, setSubmittingPassword] = useState(false);

  const { register: registerProfile, handleSubmit: handleSubmitProfile, setValue, formState: { errors: profileErrors } } = useForm();
  const { register: registerPassword, handleSubmit: handleSubmitPassword, reset: resetPassword, watch, formState: { errors: passwordErrors } } = useForm();

  const newPassword = watch('newPassword');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await customerAPI.getProfile();
        const data = response.data;
        setValue('fullName', data.fullName);
        setValue('email', data.email);
        setValue('phone', data.phone || '');
      } catch (err) {
        console.error(err);
        setProfileError('Failed to load profile details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [setValue]);

  const onUpdateProfile = async (data) => {
    setProfileError(null);
    setProfileSuccess(false);
    setSubmittingProfile(true);
    try {
      const response = await customerAPI.updateProfile(data);
      updateProfileInState(response.data);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setProfileError(err.response?.data?.message || 'Failed to update profile details.');
    } finally {
      setSubmittingProfile(false);
    }
  };

  const onUpdatePassword = async (data) => {
    setPasswordError(null);
    setPasswordSuccess(false);
    setSubmittingPassword(true);
    try {
      await customerAPI.changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      });
      setPasswordSuccess(true);
      resetPassword();
      setTimeout(() => setPasswordSuccess(false), 3500);
    } catch (err) {
      console.error(err);
      setPasswordError(err.response?.data?.message || 'Failed to update password. Verify old password.');
    } finally {
      setSubmittingPassword(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Security & Profile Settings</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">Manage your profile credentials and cryptographic access password keys.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Profile Card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-lg flex items-center space-x-2 border-b border-gray-150 dark:border-slate-850 pb-3">
            <FiUser className="w-5 h-5 text-blue-500" />
            <span>Profile Information</span>
          </h4>

          {/* Feedback alerts */}
          {profileError && (
            <div className="p-3 bg-red-950/20 border border-red-800 rounded-lg text-red-400 text-xs flex items-center space-x-2">
              <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          {profileSuccess && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-800 rounded-lg text-emerald-400 text-xs flex items-center space-x-2">
              <FiCheckCircle className="w-4 h-4" />
              <span>Profile details updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                {...registerProfile('fullName', { required: 'Full name is required' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${profileErrors.fullName ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white`}
              />
              {profileErrors.fullName && <p className="mt-1 text-[11px] text-red-400">{profileErrors.fullName.message}</p>}
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                {...registerProfile('email', { 
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${profileErrors.email ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white`}
              />
              {profileErrors.email && <p className="mt-1 text-[11px] text-red-400">{profileErrors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                {...registerProfile('phone')}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white"
              />
            </div>

            {/* Read-Only Details */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-gray-50 dark:bg-slate-850 p-3.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 dark:text-slate-400">
              <div>
                <p className="font-semibold">Role Tier</p>
                <p className="mt-0.5 text-gray-800 dark:text-white uppercase font-bold text-[10px] tracking-wider text-blue-500">{user.role}</p>
              </div>
              <div>
                <p className="font-semibold">Account Owner ID</p>
                <p className="mt-0.5 text-gray-800 dark:text-white font-mono">{user.id}</p>
              </div>
            </div>

            {/* Confirm Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submittingProfile}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-bold text-sm transition-all hover:scale-102 flex items-center justify-center"
              >
                {submittingProfile ? <Loader size="sm" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-lg flex items-center space-x-2 border-b border-gray-150 dark:border-slate-850 pb-3">
            <FiKey className="w-5 h-5 text-indigo-500" />
            <span>Update Password</span>
          </h4>

          {/* Feedback alerts */}
          {passwordError && (
            <div className="p-3 bg-red-950/20 border border-red-800 rounded-lg text-red-400 text-xs flex items-center space-x-2">
              <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-800 rounded-lg text-emerald-400 text-xs flex items-center space-x-2">
              <FiCheckCircle className="w-4 h-4" />
              <span>Password successfully updated!</span>
            </div>
          )}

          <form onSubmit={handleSubmitPassword(onUpdatePassword)} className="space-y-4">
            {/* Old Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Current Password
              </label>
              <input
                type="password"
                {...registerPassword('oldPassword', { required: 'Old password is required' })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${passwordErrors.oldPassword ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white`}
                placeholder="••••••••"
              />
              {passwordErrors.oldPassword && <p className="mt-1 text-[11px] text-red-400">{passwordErrors.oldPassword.message}</p>}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                New Password
              </label>
              <input
                type="password"
                {...registerPassword('newPassword', { 
                  required: 'New password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${passwordErrors.newPassword ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white`}
                placeholder="••••••••"
              />
              {passwordErrors.newPassword && <p className="mt-1 text-[11px] text-red-400">{passwordErrors.newPassword.message}</p>}
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                {...registerPassword('confirmPassword', { 
                  required: 'Please confirm your password',
                  validate: (val) => val === newPassword || 'Passwords do not match'
                })}
                className={`w-full bg-gray-50 dark:bg-slate-800 border ${passwordErrors.confirmPassword ? 'border-red-500' : 'border-gray-300 dark:border-slate-700'} rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 text-gray-900 dark:text-white`}
                placeholder="••••••••"
              />
              {passwordErrors.confirmPassword && <p className="mt-1 text-[11px] text-red-400">{passwordErrors.confirmPassword.message}</p>}
            </div>

            {/* Confirm Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submittingPassword}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-550 hover:bg-blue-500 rounded-lg text-white font-bold text-sm transition-all hover:scale-102 flex items-center justify-center"
              >
                {submittingPassword ? <Loader size="sm" /> : 'Confirm Update'}
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
};

export default Profile;
