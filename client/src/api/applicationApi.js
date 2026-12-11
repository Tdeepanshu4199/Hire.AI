import axiosClient from './axiosClient.js';

export async function previewJobMatch(payload) {
  const response = await axiosClient.post('/applications/match-preview', payload);
  return response.data;
}

export async function applyToJob(payload) {
  const response = await axiosClient.post('/applications', payload);
  return response.data;
}

export async function fetchMyApplications() {
  const response = await axiosClient.get('/applications/my');
  return response.data;
}

export async function fetchJobApplicants(jobId) {
  const response = await axiosClient.get(`/applications/job/${jobId}`);
  return response.data;
}

export async function fetchApplicationDetail(id) {
  const response = await axiosClient.get(`/applications/${id}`);
  return response.data;
}

export async function submitHumanDecision(id, payload) {
  const response = await axiosClient.patch(`/applications/${id}/decision`, payload);
  return response.data;
}
