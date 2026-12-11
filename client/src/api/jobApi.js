import axiosClient from './axiosClient.js';

export async function fetchJobs(params = {}) {
  const response = await axiosClient.get('/jobs', { params });
  return response.data;
}

export async function fetchJobById(id) {
  const response = await axiosClient.get(`/jobs/${id}`);
  return response.data;
}

export async function createJob(payload) {
  const response = await axiosClient.post('/jobs', payload);
  return response.data;
}

export async function updateJob(id, payload) {
  const response = await axiosClient.patch(`/jobs/${id}`, payload);
  return response.data;
}

export async function deleteJob(id) {
  const response = await axiosClient.delete(`/jobs/${id}`);
  return response.data;
}
