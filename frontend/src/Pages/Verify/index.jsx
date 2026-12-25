import { useParams } from "react-router-dom";

// TODO (Ina): faqja publike e verifikimit (pa login).
//
// QR-ja e PDF-se hap /verify/<kodi>. Pa kod (/verify), shfaq nje fushe ku shkruhet kodi.
//
// Cfare duhet:
//   - verify_document_service(code) nga Services/VerifyService.jsx
//   - pergjigjja: { valid: true, code, student_name, document_type, issued_at }
//               ose { valid: false, code }
//   - DOCUMENT_TYPES nga Helper/labels.jsx per emrin e dokumentit
const VerifyPage = () => {
    const { code } = useParams();

    return (
        <div className="container">
            <h1 className="h4">Verifiko dokumentin</h1>
            <p className="text-muted">Faqja ne ndertim.{code ? ` Kodi: ${code}` : ""}</p>
        </div>
    );
};

export default VerifyPage;
