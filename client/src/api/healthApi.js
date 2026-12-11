import axiosClient from './axiosClient.js';

export async function fetchSystemHealth() {
  const response = await axiosClient.get('/health');
  return response.data;
}
