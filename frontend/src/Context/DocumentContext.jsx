import { createContext, useContext, useEffect, useState } from "react";
import { download_pdf_service, get_my_documents_service } from "../Services/DocumentService";
import { getErrorMessage } from "../Helper/errorMessage";
import { useUserContext } from "./Auth";

const DocumentContext = createContext({});

const DocumentProvider = ({ children }) => {
    const { user } = useUserContext();
    const [myDocuments, setMyDocuments] = useState([]);
    const [error, setError] = useState(null);

    const getMyDocuments = async () => {
        try {
            const res = await get_my_documents_service();
            setMyDocuments(res.data);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    // Shkarkon PDF-ne e dokumentit me emrin <kodi>.pdf
    const downloadPdf = async (document) => {
        try {
            const res = await download_pdf_service(document.id);
            const url = URL.createObjectURL(res.data);
            const link = window.document.createElement("a");
            link.href = url;
            link.download = `${document.code}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    useEffect(() => {
        if (user?.role === "student") getMyDocuments();
    }, [user]);

    const values = { myDocuments: user ? myDocuments : [], error, setError, getMyDocuments, downloadPdf };

    return <DocumentContext.Provider value={values}>{children}</DocumentContext.Provider>;
};

const useDocumentContext = () => useContext(DocumentContext);

export { DocumentProvider, useDocumentContext };
