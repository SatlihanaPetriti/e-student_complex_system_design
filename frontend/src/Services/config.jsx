import axios from "axios";

// Cookie-ja "jwt" dergohet me cdo kerkese.
axios.defaults.withCredentials = true;

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000";
