import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Setup axios to include auth token in requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Remote API Client
export const remoteClient = {
  auth: {
    login: async (email, password) => {
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
        const { token, user } = response.data;
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
      } catch (error) {
        console.error('Error logging in:', error);
        return null;
      }
    },
    me: async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/auth/me`);
        return response.data;
      } catch (error) {
        console.error('Error fetching current user:', error);
        return null;
      }
    },
    logout: () => {
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      window.location.href = '/';
    },
    redirectToLogin: (returnUrl) => {
      localStorage.setItem('returnUrl', returnUrl || window.location.pathname);
      window.location.href = '/register';
    }
  },
  entities: {
    Property: {
      list: async (sortBy, limit) => {
        try {
          let query = '';
          if (sortBy || limit) {
            const params = new URLSearchParams();
            if (sortBy) params.append('_sort', sortBy);
            if (limit) params.append('_limit', limit);
            query = '?' + params.toString();
          }
          const response = await axios.get(`${API_BASE_URL}/properties${query}`);
          return response.data;
        } catch (error) {
          console.error('Error fetching properties:', error);
          return [];
        }
      },
      filter: async (filters, sort, limit) => {
        try {
          let query = new URLSearchParams();
          Object.entries(filters).forEach(([key, value]) => {
            query.append(key, value);
          });
          if (limit) query.append('_limit', limit);
          const response = await axios.get(`${API_BASE_URL}/properties?${query}`);
          return response.data;
        } catch (error) {
          console.error('Error filtering properties:', error);
          return [];
        }
      },
      get: async (id) => {
        try {
          const response = await axios.get(`${API_BASE_URL}/properties/${id}`);
          return response.data;
        } catch (error) {
          console.error('Error fetching property:', error);
          return null;
        }
      },
      create: async (data) => {
        try {
          const response = await axios.post(`${API_BASE_URL}/properties`, data);
          return response.data;
        } catch (error) {
          console.error('Error creating property:', error);
          return null;
        }
      },
      update: async (id, data) => {
        try {
          const response = await axios.put(`${API_BASE_URL}/properties/${id}`, data);
          return response.data;
        } catch (error) {
          console.error('Error updating property:', error);
          return null;
        }
      },
      delete: async (id) => {
        try {
          await axios.delete(`${API_BASE_URL}/properties/${id}`);
          return true;
        } catch (error) {
          console.error('Error deleting property:', error);
          return false;
        }
      }
    },
    Testimonial: {
      list: async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/testimonials`);
          return response.data;
        } catch (error) {
          console.error('Error fetching testimonials:', error);
          return [];
        }
      },
      filter: async (filters, sort, limit) => {
        try {
          let query = new URLSearchParams();
          Object.entries(filters).forEach(([key, value]) => {
            query.append(key, value);
          });
          if (limit) query.append('_limit', limit);
          const response = await axios.get(`${API_BASE_URL}/testimonials?${query}`);
          return response.data;
        } catch (error) {
          console.error('Error filtering testimonials:', error);
          return [];
        }
      },
      get: async (id) => {
        try {
          const response = await axios.get(`${API_BASE_URL}/testimonials/${id}`);
          return response.data;
        } catch (error) {
          console.error('Error fetching testimonial:', error);
          return null;
        }
      }
    },
    Agent: {
      list: async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/agents`);
          return response.data;
        } catch (error) {
          console.error('Error fetching agents:', error);
          return [];
        }
      },
      filter: async (filters) => {
        try {
          let query = new URLSearchParams();
          Object.entries(filters).forEach(([key, value]) => {
            query.append(key, value);
          });
          const response = await axios.get(`${API_BASE_URL}/agents?${query}`);
          return response.data;
        } catch (error) {
          console.error('Error filtering agents:', error);
          return [];
        }
      },
      get: async (id) => {
        try {
          const response = await axios.get(`${API_BASE_URL}/agents/${id}`);
          return response.data;
        } catch (error) {
          console.error('Error fetching agent:', error);
          return null;
        }
      }
    }
  }
};

export default remoteClient;
