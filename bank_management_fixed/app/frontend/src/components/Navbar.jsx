import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiSun, FiMoon, FiBell } from 'react-icons/fi';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  }, [darkMode]);

  if (!user) return null;

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-10 transition-colors duration-200">
      <div className="flex items-center space-x-4">
        {/* Toggle Menu button (visible on mobile only) */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-850 dark:text-slate-400 lg:hidden"
        >
          <FiMenu className="w-6 h-6" />
        </button>
        
        {/* Navigation title / greeting */}
        <div className="hidden sm:block">
          <h1 className="text-lg font-semibold text-gray-800 dark:text-white">
            Welcome back, <span className="text-blue-600 dark:text-blue-400 font-bold">{user.fullName}</span>!
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Manage your finances securely and easily.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Role Badge */}
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full uppercase tracking-wider
          ${user.role === 'ROLE_ADMIN' 
            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' 
            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'}
        `}>
          {user.role === 'ROLE_ADMIN' ? 'Admin' : 'Customer'}
        </span>

        {/* Dark Mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Dark Mode"
        >
          {darkMode ? <FiSun className="w-5 h-5 text-yellow-500" /> : <FiMoon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <button className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors relative">
          <FiBell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Profile Avatar */}
        <div className="flex items-center space-x-2 border-l border-gray-200 dark:border-slate-800 pl-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
            {user.fullName.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
