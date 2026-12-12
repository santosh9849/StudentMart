import axios from "axios";
import { getApiBaseUrl } from "./apiBase";

const api = axios.create({
    baseURL: getApiBaseUrl("api/users")
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
