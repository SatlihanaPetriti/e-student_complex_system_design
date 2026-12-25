import axios from "axios";
import { BACKEND_URL } from "./config";

// Publike, pa login. Kthen { valid, code, student_name?, document_type?, issued_at? }
export const verify_document_service = (code) =>
    axios.get(`${BACKEND_URL}/verify/${encodeURIComponent(code)}`);
