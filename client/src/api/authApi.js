import axiosClient from './axiosClient.js';

export async function registerAccount(payload) {
  const response = await axiosClient.post('/auth/register', payload);
  return response.data;
}

export async function loginAccount(payload) {
  const response = await axiosClient.post('/auth/login', payload);
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await axiosClient.get('/auth/me');
  return response.data;
}

export async function updatePassword(payload) {
  const response = await axiosClient.patch('/auth/password', payload);
  return response.data;
}
