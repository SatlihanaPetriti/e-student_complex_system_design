import axios from "axios";
import { BACKEND_URL } from "./config";

// Sekretaria: { checked_at, ready_without_document, outbox_pending, outbox_dead, dead_events }
export const get_reconciliation_service = () => axios.get(`${BACKEND_URL}/reconciliation`);
