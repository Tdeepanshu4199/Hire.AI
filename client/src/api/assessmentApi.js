import axiosClient from './axiosClient.js';

export async function generateAssessmentTask(payload) {
  const response = await axiosClient.post('/assessments/generate', payload);
  return response.data;
}

export async function fetchAssessments() {
  const response = await axiosClient.get('/assessments');
  return response.data;
}

export async function fetchAssessmentById(id) {
  const response = await axiosClient.get(`/assessments/${id}`);
  return response.data;
}

export async function submitAssessmentSolution(id, payload) {
  const response = await axiosClient.post(`/assessments/${id}/submit`, payload);
  return response.data;
}
