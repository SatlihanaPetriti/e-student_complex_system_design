import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { checkAuth_user_service, login_user, logout_user } from "../Services/Auth";
import { getErrorMessage } from "../Helper/errorMessage";
import { homeFor } from "../Helper/homeFor";

const UserContext = createContext({});

const UserProvider = ({ children }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);
    const [isAuthChecked, setIsAuthChecked] = useState(false);

    // Ne hapje te faqes: a ka cookie te vlefshme?
    const checkAuthUser = async () => {
        try {
            const result = await checkAuth_user_service();
            setUser(result.data);
        } catch {
            setUser(null);
        } finally {
            setIsAuthChecked(true);
        }
    };

    useEffect(() => {
        checkAuthUser();
    }, []);

    const login = async (data) => {
        try {
            const result = await login_user(data);
            setUser(result.data);
            setError(null);
            navigate(homeFor(result.data));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const logout = async () => {
        try {
            await logout_user();
        } finally {
            setUser(null);
            navigate("/login");
        }
    };

    const values = { user, error, setError, isAuthChecked, login, logout, checkAuthUser };

    return <UserContext.Provider value={values}>{children}</UserContext.Provider>;
};

const useUserContext = () => useContext(UserContext);

export { UserProvider, useUserContext };
