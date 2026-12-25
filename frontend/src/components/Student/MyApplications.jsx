import { useDocumentContext } from "../../Context/DocumentContext";
import { useRequestContext } from "../../Context/RequestContext";

// TODO (Era): "Aplikimet e mia".
//
// Cfare duhet:
//   - myRequests: kerkesat e studentit. Fushat: id, document_type, status,
//     reject_reason, needs_manual_check, created_at, updated_at
//   - statusi: REQUEST_STATUSES nga Helper/labels.jsx
//     (Derguar -> Ne pergatitje -> Gati, ose Refuzuar)
//   - needs_manual_check === true -> kontrolli i finances zgjati, sekretaria e kontrollon me dore
//   - myDocuments: dokumentet e leshuara. Fushat: id, request_id, code, document_type, issued_at
//     Lidhja: document.request_id === request.id
//   - butoni "Shkarko PDF": downloadPdf(document)
//   - getMyRequests() / getMyDocuments() per rifreskim (statusi ndryshon kur sekretaria vepron)
const MyApplications = () => {
    const { myRequests } = useRequestContext();
    const { myDocuments } = useDocumentContext();

    return (
        <div>
            <h1 className="h4">Aplikimet e mia</h1>
            <p className="text-muted">
                Faqja ne ndertim. Kerkesa: {myRequests.length}, dokumente: {myDocuments.length}.
            </p>
        </div>
    );
};

export default MyApplications;
