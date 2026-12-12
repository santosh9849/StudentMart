import axios from "axios";

const orderAPI = axios.create({
    baseURL: "http://localhost:5000/api/orders"
});

// Attach login token automatically
orderAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default orderAPI;