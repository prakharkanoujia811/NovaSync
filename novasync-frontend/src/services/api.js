import axios from 'axios';

// Set VITE_API_URL (e.g. https://api.example.com/api) for deployed builds.
// The login token lives in an httpOnly cookie, so requests must send credentials.
const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
    withCredentials: true,
});

export default API;
