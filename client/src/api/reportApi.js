import axiosClient from './axiosClient.js';

export async function synthesizeReport(payload) {
  const response = await axiosClient.post('/reports/synthesize', payload);
  return response.data;
}

export async function fetchMyReports() {
  const response = await axiosClient.get('/reports/my');
  return response.data;
}

export async function fetchReportById(id) {
  const response = await axiosClient.get(`/reports/${id}`);
  return response.data;
}

export async function submitReportReview(id, payload) {
  const response = await axiosClient.patch(`/reports/${id}/review`, payload);
  return response.data;
}

export async function compareJobCandidates(payload) {
  const response = await axiosClient.post('/reports/compare', payload);
  return response.data;
}
