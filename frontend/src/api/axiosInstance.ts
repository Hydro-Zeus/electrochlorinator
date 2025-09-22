import axios from 'axios'

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_REACT_APP_BACKEND_API,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

// Request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

// Response interceptor
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        // Global error handling
        if (error.response?.status === 401) {
            // logout user etc.
        }
        return Promise.reject(error)
    }
)

export default axiosInstance
