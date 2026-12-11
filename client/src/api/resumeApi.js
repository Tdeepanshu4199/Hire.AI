import axiosClient from './axiosClient.js';

export async function uploadResumeFile(file) {
  const formData = new FormData();
  formData.append('resume', file);

  const response = await axiosClient.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function fetchResumes() {
  const response = await axiosClient.get('/resumes');
  return response.data;
}

export async function fetchResumeDetail(id) {
  const response = await axiosClient.get(`/resumes/${id}`);
  return response.data;
}

export async function activateResumeById(id) {
  const response = await axiosClient.patch(`/resumes/${id}/activate`);
  return response.data;
}

export async function reanalyzeResumeById(id) {
  const response = await axiosClient.post(`/resumes/${id}/analyze`);
  return response.data;
}

export async function deleteResumeById(id) {
  const response = await axiosClient.delete(`/resumes/${id}`);
  return response.data;
}
