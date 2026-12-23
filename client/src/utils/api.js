import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://sketchspace-p8gb.onrender.com' 
  : 'http://localhost:4000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`, // ✅ Uses env variable or defaults to localhost
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // ✅ Important: allows cookies / CORS credentials
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
