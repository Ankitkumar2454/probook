import { Storage } from "@/hooks/useLocalAsyncStorage";
import axios from "axios";

const api = axios.create({
  baseURL: "http://98.89.79.234:5000",
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const currentUserDetails = await Storage.get("user-data");

    const token = currentUserDetails?.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Unauthorized - maybe redirect to login?");
    }
    return Promise.reject(error);
  }
);

export default api;
