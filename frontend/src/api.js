import axios from "axios";

const DEFAULT_LOCAL_BASE_URL = "http://localhost:5000/api/users";

function resolveApiBaseUrl() {
    const rawEnvUrl = import.meta.env.VITE_API_URL;
    if (!rawEnvUrl || !String(rawEnvUrl).trim()) {
        return DEFAULT_LOCAL_BASE_URL;
    }

    const cleaned = String(rawEnvUrl).trim().replace(/\/+$/, "");
    if (cleaned.endsWith("/api/users")) {
        return cleaned;
    }
    if (cleaned.endsWith("/api")) {
        return `${cleaned}/users`;
    }
    return `${cleaned}/api/users`;
}

const api = axios.create({
    baseURL: resolveApiBaseUrl()
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;