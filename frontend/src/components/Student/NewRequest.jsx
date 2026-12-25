// TODO (Era): forma e aplikimit.
//
// Cfare duhet (nga useRequestContext()):
//   - studenti zgjedh dokumentin: DOCUMENT_TYPES nga Helper/labels.jsx
//   - krijo celesin nje here kur hapet forma:
//         const [idempotencyKey] = useState(() => crypto.randomUUID());
//   - ne submit:  const request = await createRequest(documentType, idempotencyKey);
//   - request.status === "REJECTED" -> refuzuar per detyrime (request.reject_reason)
//   - request.needs_manual_check === true -> kontrolli i finances zgjati shume,
//     sekretaria e kontrollon me dore
//   - gabimet jane te "error" (shfaqi me <Alert>)
const NewRequest = () => {
    return (
        <div>
            <h1 className="h4">Apliko per dokument</h1>
            <p className="text-muted">Faqja ne ndertim.</p>
        </div>
    );
};

export default NewRequest;
