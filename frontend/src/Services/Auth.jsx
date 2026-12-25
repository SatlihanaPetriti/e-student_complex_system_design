import axios from "axios";
import { BACKEND_URL } from "./config";

const URL = `${BACKEND_URL}/auth`;

// { email, password } -> perdoruesi; backend-i vendos cookie-n "jwt"
const login_user = (data) => axios.post(`${URL}/login`, data);

const logout_user = () => axios.post(`${URL}/logout`);

// Perdoruesi aktual, ose 401 nese s'eshte i loguar
const checkAuth_user_service = () => axios.get(`${URL}/checkUser`);

export { login_user, logout_user, checkAuth_user_service };
