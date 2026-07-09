import api from './api';

export const projectService = {
  getProjects: async (status = '', search = '') => {
    let queryParams = [];
    if (status) queryParams.push(`status=${encodeURIComponent(status)}`);
    if (search) queryParams.push(`search=${encodeURIComponent(search)}`);
    
    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    const response = await api.get(`/projects${queryString}`);
    return response.data;
  },

  getProjectById: async (id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  createProject: async (projectData) => {
    const response = await api.post('/projects', projectData);
    return response.data;
  },

  updateProject: async (id, projectData) => {
    const response = await api.put(`/projects/${id}`, projectData);
    return response.data;
  },

  deleteProject: async (id) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  reviewProject: async (id, approvalStatus, supervisorComments) => {
    const response = await api.post(`/projects/${id}/review`, { approvalStatus, supervisorComments });
    return response.data;
  }
};
export default projectService;
