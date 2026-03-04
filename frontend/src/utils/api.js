import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export const urlApi = {
  create:    (data)   => API.post('/urls', data),
  getAll:    (params) => API.get('/urls', { params }),
  getStats:  ()       => API.get('/urls/stats'),
  getClicks: ()       => API.get('/urls/clicks'),   // lightweight poll for real-time clicks
  update:    (id, data) => API.put(`/urls/${id}`, data),
  delete:    (id)     => API.delete(`/urls/${id}`),
};

export default API;