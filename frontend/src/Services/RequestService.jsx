import axios from "axios";
import { BACKEND_URL } from "./config";

const URL = `${BACKEND_URL}/requests`;

// Studenti: aplikon per nje dokument.
// document_type: "student_certificate" ose "transcript".
// idempotencyKey: i njejti celes per te njejtin aplikim; nese forma dergohet dy here,
// backend-i kthen te njejten kerkese (201 e re, 200 e perseritur).
export const create_request_service = (document_type, idempotencyKey) =>
    axios.post(URL, { document_type }, { headers: { "Idempotency-Key": idempotencyKey } });

// Studenti: kerkesat e tij
export const get_my_requests_service = () => axios.get(`${URL}/mine`);

// Sekretaria: te gjitha kerkesat, ose vetem ato me nje status (p.sh. "IN_PREPARATION")
export const get_all_requests_service = (status) =>
    axios.get(URL, { params: status ? { status } : {} });

// Sekretaria: version = versioni i kerkeses qe sheh ne ekran.
// Nese dikush tjeter e ka ndryshuar ndermjet, backend-i kthen 409.
export const approve_request_service = (id, version) =>
    axios.post(`${URL}/${id}/approve`, { version });

export const reject_request_service = (id, version, reason) =>
    axios.post(`${URL}/${id}/reject`, { version, reason });
