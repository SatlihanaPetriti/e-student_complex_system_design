import { useRequestContext } from "../../Context/RequestContext";

// TODO (Ina): paneli i kerkesave.
//
// Cfare duhet:
//   - allRequests: kerkesat. Fushat: id, document_type, status, version,
//     needs_manual_check, created_at, student { name, lastname, email }
//   - filtri sipas statusit: getAllRequests("IN_PREPARATION") ose getAllRequests() per te gjitha
//   - miratimi:  await approveRequest(request)
//   - refuzimi:  await rejectRequest(request, reason)   (arsyeja e detyrueshme)
//   - nese dy sekretare veprojne njekohesisht, e dyta merr 409: error mban mesazhin
//     dhe lista rifreskohet vete. Shfaqe mesazhin me <Alert>.
//   - needs_manual_check === true -> shenje qe detyrimet duhen kontrolluar me dore
const RequestsPanel = () => {
    const { allRequests } = useRequestContext();

    return (
        <div>
            <h1 className="h4">Kerkesat</h1>
            <p className="text-muted">Faqja ne ndertim. Kerkesa: {allRequests.length}.</p>
        </div>
    );
};

export default RequestsPanel;
