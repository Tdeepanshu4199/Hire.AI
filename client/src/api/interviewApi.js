import axiosClient from './axiosClient.js';

export async function startInterviewSession(payload) {
  const response = await axiosClient.post('/interviews/start', payload);
  return response.data;
}

export async function fetchInterviews() {
  const response = await axiosClient.get('/interviews');
  return response.data;
}

export async function fetchInterviewById(id) {
  const response = await axiosClient.get(`/interviews/${id}`);
  return response.data;
}

export async function submitInterviewAnswer(id, payload) {
  const response = await axiosClient.post(`/interviews/${id}/respond`, payload);
  return response.data;
}

export async function completeInterviewById(id) {
  const response = await axiosClient.post(`/interviews/${id}/complete`);
  return response.data;
}
