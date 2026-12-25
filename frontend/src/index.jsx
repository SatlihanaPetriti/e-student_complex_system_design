import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header/index.jsx";
import { UserProvider, useUserContext } from "./Context/Auth.jsx";
import { homeFor } from "./Helper/homeFor.jsx";
import { DocumentProvider } from "./Context/DocumentContext.jsx";
import { RequestProvider } from "./Context/RequestContext.jsx";
import LoginPage from "./Pages/Login/index.jsx";
import SecretaryRouter from "./Pages/Secretary/index.jsx";
import StudentRouter from "./Pages/Student/index.jsx";
import VerifyPage from "./Pages/Verify/index.jsx";
import ProtectedRoute from "./Services/ProtectedRoute.jsx";

// "/" con perdoruesin te faqja e rolit te tij, ose te login-i
const HomeRedirect = () => {
    const { user, isAuthChecked } = useUserContext();
    if (!isAuthChecked) return null;
    return <Navigate to={user ? homeFor(user) : "/login"} replace />;
};

function App() {
    return (
        <UserProvider>
            <RequestProvider>
                <DocumentProvider>
                    <Header />
                    <Routes>
                        <Route path="/" element={<HomeRedirect />} />
                        <Route path="/login" element={<LoginPage />} />

                        {/* Publike: hapet nga QR-ja e PDF-se (PUBLIC_VERIFY_URL te backend-i) */}
                        <Route path="/verify" element={<VerifyPage />} />
                        <Route path="/verify/:code" element={<VerifyPage />} />

                        <Route
                            path="/student/*"
                            element={
                                <ProtectedRoute requiredRole="student">
                                    <StudentRouter />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/secretary/*"
                            element={
                                <ProtectedRoute requiredRole="secretary">
                                    <SecretaryRouter />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </DocumentProvider>
            </RequestProvider>
        </UserProvider>
    );
}

export default App;
