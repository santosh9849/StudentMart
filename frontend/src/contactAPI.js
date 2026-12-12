import axios from "axios";

const contactAPI = axios.create({
    baseURL: "http://localhost:5000/api/contact"
});

contactAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default contactAPI;