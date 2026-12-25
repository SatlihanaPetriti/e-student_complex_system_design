import { Container } from "react-bootstrap";
import { Navigate, Route, Routes } from "react-router-dom";
import MyApplications from "../../components/Student/MyApplications";
import NewRequest from "../../components/Student/NewRequest";

// Faqet e studentit (Era). Te gjitha jane nen /student/...
const StudentRouter = () => {
    return (
        <Container>
            <Routes>
                <Route index element={<Navigate to="applications" replace />} />
                <Route path="new" element={<NewRequest />} />
                <Route path="applications" element={<MyApplications />} />
            </Routes>
        </Container>
    );
};

export default StudentRouter;
