import axios from "axios";

const wishlistAPI = axios.create({
    baseURL: "http://localhost:5000/api/wishlist"
});

wishlistAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default wishlistAPI;