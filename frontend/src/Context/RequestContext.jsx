import { createContext, useContext, useEffect, useState } from "react";
import {
    approve_request_service,
    create_request_service,
    get_all_requests_service,
    get_my_requests_service,
    reject_request_service,
} from "../Services/RequestService";
import { getErrorMessage } from "../Helper/errorMessage";
import { useUserContext } from "./Auth";

const RequestContext = createContext({});

const RequestProvider = ({ children }) => {
    const { user } = useUserContext();
    const [myRequests, setMyRequests] = useState([]); // studenti
    const [allRequests, setAllRequests] = useState([]); // sekretaria
    const [error, setError] = useState(null);

    // ---------- Studenti ----------

    const getMyRequests = async () => {
        try {
            const res = await get_my_requests_service();
            setMyRequests(res.data);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    // idempotencyKey: krijoje nje here kur hapet forma (crypto.randomUUID()) dhe
    // perdore te njejtin celes nese studenti klikon dy here ose provon perseri.
    // Kthen kerkesen e krijuar, ose null nese ndodhi gabim.
    const createRequest = async (document_type, idempotencyKey) => {
        try {
            const res = await create_request_service(document_type, idempotencyKey);
            setError(null);
            await getMyRequests();
            return res.data;
        } catch (err) {
            setError(getErrorMessage(err));
            return null;
        }
    };

    // ---------- Sekretaria ----------

    // status: bosh per te gjitha, ose p.sh. "IN_PREPARATION"
    const getAllRequests = async (status) => {
        try {
            const res = await get_all_requests_service(status);
            setAllRequests(res.data);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    // Kthen true nese u miratua. Nese tjetra sekretare e ndryshoi kerkesen
    // ndermjet, backend-i kthen 409: error mban mesazhin dhe lista rifreskohet.
    const approveRequest = async (request) => {
        try {
            await approve_request_service(request.id, request.version);
            setError(null);
            return true;
        } catch (err) {
            setError(getErrorMessage(err));
            return false;
        } finally {
            await getAllRequests();
        }
    };

    const rejectRequest = async (request, reason) => {
        try {
            await reject_request_service(request.id, request.version, reason);
            setError(null);
            return true;
        } catch (err) {
            setError(getErrorMessage(err));
            return false;
        } finally {
            await getAllRequests();
        }
    };

    // Ngarkon listen sipas rolit kur perdoruesi hyn
    useEffect(() => {
        if (user?.role === "student") getMyRequests();
        if (user?.role === "secretary") getAllRequests();
    }, [user]);

    // Sa kohe ka kerkesa SUBMITTED, lista rifreskohet cdo 2 sekonda
    const waiting = myRequests.some((r) => r.status === "SUBMITTED");
    useEffect(() => {
        if (user?.role !== "student" || !waiting) return;
        const timer = setInterval(getMyRequests, 2000);
        return () => clearInterval(timer);
    }, [user, waiting]);

    const values = {
        // Pas daljes, listat e perdoruesit te meparshem nuk shfaqen
        myRequests: user ? myRequests : [],
        allRequests: user ? allRequests : [],
        error,
        setError,
        getMyRequests,
        createRequest,
        getAllRequests,
        approveRequest,
        rejectRequest,
    };

    return <RequestContext.Provider value={values}>{children}</RequestContext.Provider>;
};

const useRequestContext = () => useContext(RequestContext);

export { RequestProvider, useRequestContext };
