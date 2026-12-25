import axios from "axios";
import { BACKEND_URL } from "./config";

const URL = `${BACKEND_URL}/documents`;

// Studenti: dokumentet e leshuara
export const get_my_documents_service = () => axios.get(`${URL}/mine`);

// PDF-ja e dokumentit (si Blob)
export const download_pdf_service = (id) => axios.get(`${URL}/${id}/pdf`, { responseType: "blob" });
