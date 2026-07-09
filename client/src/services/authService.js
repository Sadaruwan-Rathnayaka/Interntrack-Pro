import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.token) {
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify({
        _id: response._id,
        name: response.name,
        email: response.email,
        role: response.role,
        designation: response.designation,
        department: response.department,
        university: response.university,
        avatar: response.avatar
      }));
    }
    return response;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.token) {
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify({
        _id: response._id,
        name: response.name,
        email: response.email,
        role: response.role,
        designation: response.designation,
        department: response.department,
        university: response.university,
        avatar: response.avatar
      }));
    }
    return response;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    return await api.get('/auth/profile');
  },

  getInterns: async () => {
    const response = await api.get('/auth/interns');
    return response.data;
  },

  getSupervisors: async () => {
    const response = await api.get('/auth/supervisors');
    return response.data;
  },

  uploadAvatar: async (file) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('avatar', file);

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const response = await fetch(`${baseUrl}/auth/profile/avatar`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload avatar');
    }

    if (data.avatarUrl) {
      const user = JSON.parse(localStorage.getItem('user'));
      
      // If it's a Cloudinary URL (http/https), use it directly. Otherwise, prepend backend URL for local dev.
      if (data.avatarUrl.startsWith('http')) {
        user.avatar = data.avatarUrl;
      } else {
        const backendBase = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
        user.avatar = `${backendBase}${data.avatarUrl}`;
      }
      
      localStorage.setItem('user', JSON.stringify(user));
    }
    return data;
  },

  removeAvatar: async () => {
    const response = await api.delete('/auth/profile/avatar');
    if (response.success) {
      const user = JSON.parse(localStorage.getItem('user'));
      user.avatar = '';
      localStorage.setItem('user', JSON.stringify(user));
    }
    return response;
  }
};
export default authService;
