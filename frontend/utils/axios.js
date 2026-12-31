import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_SERVER_URL || "https://cognexa-ai-murex.vercel.app/",
  withCredentials: true,
});

export default api;
