import { Container } from "react-bootstrap";
import { Navigate, Route, Routes } from "react-router-dom";
import Reconciliation from "../../components/Secretary/Reconciliation";
import RequestsPanel from "../../components/Secretary/RequestsPanel";

// Paneli i sekretarise (Ina). Te gjitha faqet jane nen /secretary/...
const SecretaryRouter = () => {
    return (
        <Container>
            <Routes>
                <Route index element={<Navigate to="requests" replace />} />
                <Route path="requests" element={<RequestsPanel />} />
                <Route path="reconciliation" element={<Reconciliation />} />
            </Routes>
        </Container>
    );
};

export default SecretaryRouter;
