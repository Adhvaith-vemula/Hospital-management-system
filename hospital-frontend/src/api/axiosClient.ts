import axios from "axios";

// Create a shared Axios instance pointed at the API
const axiosClient = axios.create({
  baseURL: "http://localhost:5263",
});

// Attach the JWT token to every outgoing request
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;