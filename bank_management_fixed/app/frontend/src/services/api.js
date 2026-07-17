import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Inject Bearer Token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Authentication endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
};

// Customer endpoints
export const customerAPI = {
  getProfile: () => api.get('/customer/profile'),
  updateProfile: (data) => api.put('/customer/profile', data),
  changePassword: (data) => api.post('/customer/profile/password', data),
  getAccounts: () => api.get('/customer/accounts'),
  createAccount: (accountType) => api.post(`/customer/accounts/create?accountType=${accountType}`),
  getTransactions: () => api.get('/customer/transactions'),
  deposit: (data) => api.post('/customer/transactions/deposit', data),
  withdraw: (data) => api.post('/customer/transactions/withdraw', data),
  transfer: (data) => api.post('/customer/transactions/transfer', data),
  getBeneficiaries: () => api.get('/customer/beneficiaries'),
  addBeneficiary: (data) => api.post('/customer/beneficiaries/add', data),
  deleteBeneficiary: (id) => api.delete(`/customer/beneficiaries/${id}`),
  downloadStatement: async (accountId, accountNumber) => {
    const response = await api.get(`/customer/statements/${accountId}`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `statement_${accountNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};

// Admin endpoints
export const adminAPI = {
  getUsers: (search) => api.get('/admin/users', { params: { search } }),
  updateUserStatus: (id, status) => api.put(`/admin/users/${id}/status`, null, { params: { status } }),
  getAccounts: () => api.get('/admin/accounts'),
  updateAccountStatus: (id, status) => api.put(`/admin/accounts/${id}/status`, null, { params: { status } }),
  getTransactions: () => api.get('/admin/transactions'),
};

export default api;
