import api from './api';

export const logService = {
  getDailyLogs: async (internId = '', projectId = '') => {
    let queryParams = [];
    if (internId) queryParams.push(`internId=${encodeURIComponent(internId)}`);
    if (projectId) queryParams.push(`projectId=${encodeURIComponent(projectId)}`);
    
    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    const response = await api.get(`/logs${queryString}`);
    return response.data;
  },

  createDailyLog: async (logData) => {
    const response = await api.post('/logs', logData);
    return response.data;
  },

  updateDailyLog: async (id, logData) => {
    const response = await api.put(`/logs/${id}`, logData);
    return response.data;
  },

  deleteDailyLog: async (id) => {
    return await api.delete(`/logs/${id}`);
  },

  reviewDailyLog: async (id, status, commentText = '') => {
    const response = await api.post(`/logs/${id}/review`, { status, commentText });
    return response.data;
  },

  addLogComment: async (id, text) => {
    const response = await api.post(`/logs/${id}/comment`, { text });
    return response.data;
  }
};
export default logService;
