import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, 
  FiDollarSign, 
  FiUsers, 
  FiList, 
  FiUser, 
  FiSend, 
  FiLayers,
  FiBookOpen,
  FiLogOut
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  
  if (!user) return null;

  const isAdmin = user.role === 'ROLE_ADMIN';

  const customerLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <FiHome className="w-5 h-5" /> },
    { name: 'My Accounts', path: '/accounts', icon: <FiLayers className="w-5 h-5" /> },
    { name: 'Transfer Funds', path: '/transfers', icon: <FiSend className="w-5 h-5" /> },
    { name: 'Beneficiaries', path: '/beneficiaries', icon: <FiBookOpen className="w-5 h-5" /> },
    { name: 'Transactions', path: '/transactions', icon: <FiList className="w-5 h-5" /> },
    { name: 'My Profile', path: '/profile', icon: <FiUser className="w-5 h-5" /> },
  ];

  const adminLinks = [
    { name: 'Admin Home', path: '/admin/dashboard', icon: <FiHome className="w-5 h-5" /> },
    { name: 'View Customers', path: '/admin/customers', icon: <FiUsers className="w-5 h-5" /> },
    { name: 'View Accounts', path: '/admin/accounts', icon: <FiLayers className="w-5 h-5" /> },
    { name: 'All Transactions', path: '/admin/transactions', icon: <FiList className="w-5 h-5" /> },
    { name: 'My Profile', path: '/profile', icon: <FiUser className="w-5 h-5" /> },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-30 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 transform 
        lg:translate-x-0 lg:static
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand */}
        <div className="h-16 flex items-center justify-center border-b border-slate-800 px-6">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🏦</span>
            <span className="font-bold text-xl tracking-wide bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              FinVerse
            </span>
          </div>
        </div>

        {/* Links List */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => {
                if (window.innerWidth < 1024) toggleSidebar();
              }}
              className={({ isActive }) => `
                flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              {link.icon}
              <span>{link.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 truncate">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-white uppercase shadow-inner">
                {user.fullName.charAt(0)}
              </div>
              <div className="truncate">
                <p className="text-sm font-semibold truncate">{user.fullName}</p>
                <p className="text-xs text-slate-500 truncate">{isAdmin ? 'Administrator' : 'Customer'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <FiLogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
