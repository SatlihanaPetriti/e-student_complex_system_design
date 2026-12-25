// TODO (Era): forma e aplikimit.
//
// Cfare duhet (nga useRequestContext()):
//   - studenti zgjedh dokumentin: DOCUMENT_TYPES nga Helper/labels.jsx
//   - krijo celesin nje here kur hapet forma:
//         const [idempotencyKey] = useState(() => crypto.randomUUID());
//   - ne submit:  const request = await createRequest(documentType, idempotencyKey);
//   - pergjigjja ka status "SUBMITTED"; kontrolli i detyrimeve behet pas pak sekondash,
//     ndaj pas dergimit coje studentin te /student/applications
//     (lista rifreskohet vete derisa statusi te ndryshoje)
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
