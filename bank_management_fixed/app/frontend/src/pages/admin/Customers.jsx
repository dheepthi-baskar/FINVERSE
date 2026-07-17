import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Loader from '../../components/Loader';
import { FiUsers, FiSearch, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

const Customers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getUsers(searchQuery);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchQuery]);

  const handleToggleStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await adminAPI.updateUserStatus(userId, nextStatus);
      await fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="space-y-8 animate-fade-in text-gray-900 dark:text-slate-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Customer Database</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">View and lock customer login profiles.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-905"
            placeholder="Search name or email..."
          />
        </div>
      </div>

      <div className="p-6 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-slate-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-150 dark:border-slate-850">
              <tr>
                <th className="px-6 py-3">Profile ID</th>
                <th className="px-6 py-3">Full Name</th>
                <th className="px-6 py-3">Username</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3">System Role</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-center">Lock/Unlock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-855">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-slate-850/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{u.id}</td>
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{u.fullName}</td>
                  <td className="px-6 py-4">{u.username}</td>
                  <td className="px-6 py-4">{u.email}</td>
                  <td className="px-6 py-4">{u.phone || 'N/A'}</td>
                  <td className="px-6 py-4 uppercase text-[10px] tracking-wider font-bold text-blue-500">{u.role.substring(5)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px]
                      ${u.status === 'ACTIVE' ? 'bg-emerald-105 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400'}
                    `}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleToggleStatus(u.id, u.status)}
                      className="focus:outline-none"
                    >
                      {u.status === 'ACTIVE' ? (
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

export default Customers;
