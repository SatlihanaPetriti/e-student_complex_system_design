import axios from "axios";

// Cookie-ja "jwt" dergohet me cdo kerkese.
axios.defaults.withCredentials = true;

// Nese serveri s'pergjigjet brenda 10 sekondave, kerkesa nderpritet.
axios.defaults.timeout = 10000;

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000";
