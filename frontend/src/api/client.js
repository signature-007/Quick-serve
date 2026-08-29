import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('qs_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Every backend response follows { statusCode, status, message, data }.
// Unwrap `data` on success, and normalize errors to a plain message string.
const unwrap = (promise) =>
  promise
    .then((res) => res.data.data)
    .catch((err) => {
      const message = err.response?.data?.message || err.message || 'Something went wrong';
      throw new Error(message);
    });

export const authApi = {
  register: (payload) => unwrap(api.post('/shop-owner/register', payload)),
  login: (payload) => unwrap(api.post('/shop-owner/login', payload)),
  me: () => unwrap(api.get('/shop-owner/me')),
};

export const dashboardApi = {
  get: () => unwrap(api.get('/shop-owner/dashboard')),
  qrCode: () => unwrap(api.get('/shop-owner/qr-code')),
};

export const customerApi = {
  list: () => unwrap(api.get('/customer')),
  add: (payload) => unwrap(api.post('/customer/add', payload)),
  notify: (payload) => unwrap(api.post('/customer/notify', payload)),
  confirmReceipt: (deviceId) => unwrap(api.put(`/customer/device/${deviceId}/confirm-receipt`)),
  qrScan: (shopId, payload) => unwrap(api.post('/customer/qr-scan', { shop_id: shopId, ...payload })),
  publicShopInfo: (shopId) => unwrap(api.get(`/customer/shop/${shopId}/public`)),
};

export const deviceApi = {
  list: (status) => unwrap(api.get('/device', { params: status ? { status } : {} })),
  get: (id) => unwrap(api.get(`/device/${id}`)),
  updateStatus: (payload) => unwrap(api.put('/device/update-status', payload)),
};

export const paymentApi = {
  receive: (payload) => unwrap(api.post('/payment/receive', payload)),
  reminder: (deviceId) => unwrap(api.post('/payment/reminder', { device_id: deviceId })),
};

export const invoiceApi = {
  list: () => unwrap(api.get('/invoices')),
  pdfUrl: (id) => `${BASE_URL}/invoices/${id}/pdf`,
};

export default api;
