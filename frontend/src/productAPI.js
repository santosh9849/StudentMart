import axios from "axios";

const productAPI = axios.create({
    baseURL: "http://localhost:5000/api/products"
});

productAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default productAPI;