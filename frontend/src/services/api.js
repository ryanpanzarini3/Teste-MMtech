import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getContacts = (search = '') =>
  api.get('/contacts', { params: search ? { search } : {} });

export const getContact = (id) => api.get(`/contacts/${id}`);

export const createContact = (data) => api.post('/contacts', data);

export const updateContact = (id, data) => api.put(`/contacts/${id}`, data);

export const deleteContact = (id) => api.delete(`/contacts/${id}`);
