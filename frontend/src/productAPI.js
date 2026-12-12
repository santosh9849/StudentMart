import axios from "axios";
import { getApiBaseUrl } from "./apiBase";

const client = axios.create({
    baseURL: getApiBaseUrl("api/products")
});

client.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = Bearer ;
    }
    return config;
});

export default client;
