import axiosClient from './axiosClient.js';

export async function fetchCandidateProfile() {
  const response = await axiosClient.get('/candidate/profile');
  return response.data;
}

export async function saveCandidateProfile(payload) {
  const response = await axiosClient.put('/candidate/profile', payload);
  return response.data;
}

export async function fetchCandidateDashboard() {
  const response = await axiosClient.get('/candidate/dashboard');
  return response.data;
}
