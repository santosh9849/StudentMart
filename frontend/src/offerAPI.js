import axios from "axios";

const offerAPI = axios.create({
    baseURL: "http://localhost:5000/api/offers"
});

offerAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default offerAPI;