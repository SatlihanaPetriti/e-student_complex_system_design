# e-Studenti — Frontend

React + Vite, me React Router, axios dhe Bootstrap (`react-bootstrap`).
E njëjta strukturë si te `FullStack_Project`: **Services** flasin me backend-in, **Context** mban të dhënat dhe funksionet, faqet përdorin vetëm Context-in.

## Nisja

1. Nis backend-in (shiko `backend/README.md`). Ai punon në `http://localhost:3000`.
2. Në `frontend/`:
   ```bash
   npm install
   npm run dev
   ```
3. Hap `http://localhost:5173`.

Adresa e backend-it është te `.env` (`VITE_BACKEND_URL`). Nëse s'ke `.env`, kopjo `.env.example`.

Përdoruesit testues (fjalëkalimi `test123`):

| Email | Roli |
| --- | --- |
| arta@student.edu.al | student (pa detyrime) |
| blerim@student.edu.al | student (me detyrime: refuzohet automatikisht) |
| klea@student.edu.al | student (pa detyrime) |
| sekretaria1@uni.edu.al | sekretaria |
| sekretaria2@uni.edu.al | sekretaria |

## Struktura

```
src/
  main.jsx                  BrowserRouter + Bootstrap
  index.jsx                 Provider-at dhe rrugët (routes)
  Services/                 thirrjet me axios, nje skedar per cdo pjese te API-se
    config.jsx              adresa e backend-it, cookie me cdo kerkese
    Auth.jsx                login, logout, checkUser
    RequestService.jsx      kerkesat (aplikimi, lista, miratimi, refuzimi)
    DocumentService.jsx     dokumentet e studentit, PDF
    VerifyService.jsx       verifikimi publik i kodit
    ReconciliationService.jsx
    ProtectedRoute.jsx      lejon hyrjen vetem sipas rolit
  Context/
    Auth.jsx                useUserContext()     -> user, login, logout, error
    RequestContext.jsx      useRequestContext()  -> kerkesat e studentit / sekretarise
    DocumentContext.jsx     useDocumentContext() -> dokumentet, downloadPdf
  Pages/                    nje router per cdo rol
    Login/                  gati
    Student/                /student/...
    Secretary/              /secretary/...
    Verify/                 /verify/:code (publike)
  components/
    Header/                 menuja sipas rolit, gati
    Student/                faqet e studentit
    Secretary/              faqet e sekretarise
  Helper/
    labels.jsx              emrat ne shqip per statuset dhe dokumentet
    errorMessage.jsx        mesazhi i gabimit nga backend-i
    homeFor.jsx             faqja e pare sipas rolit
```

## Kush çfarë ndërton

Çdo faqe që mungon ka në krye një koment `TODO` me fushat që kthen backend-i dhe funksionet që duhen thirrur.

| Faqja | Skedari | Kush |
| --- | --- | --- |
| Apliko | `components/Student/NewRequest.jsx` | Era |
| Aplikimet e mia + shkarkimi i PDF | `components/Student/MyApplications.jsx` | Era |
| Paneli i kërkesave (miratim/refuzim) | `components/Secretary/RequestsPanel.jsx` | Ina |
| Rakordimi | `components/Secretary/Reconciliation.jsx` | Ina |
| Verifikimi publik | `Pages/Verify/index.jsx` | Ina |

Gati: login, menuja, rrugët e mbrojtura sipas rolit, të gjitha Services dhe Context-et.

## Si shtohet diçka e re

1. Thirrja te `Services/` (p.sh. `export const x_service = () => axios.get(...)`).
2. Funksioni dhe gjendja te Context-i përkatës; shtoje te `values`.
3. Në faqe: `const { ... } = useXContext();`

Faqet nuk thërrasin axios direkt, përveç faqeve të thjeshta pa gjendje të përbashkët (Verify, Rakordimi), që përdorin Service-in direkt.

## Gjëra që duhen ditur

- **Idempotency-Key**: kur hapet forma e aplikimit krijo një çelës (`crypto.randomUUID()`) dhe përdore të njëjtin në çdo provë. Kështu klikimi i dyfishtë s'krijon dy kërkesa.
- **409 te sekretaria**: nëse dy sekretare veprojnë mbi të njëjtën kërkesë, e dyta merr 409. `error` te `useRequestContext()` mban mesazhin dhe lista rifreskohet vetë.
- **Branch-et**: puno në branch-in tënd (p.sh. `era/student-pages`, `ina/secretary-panel`) dhe hap pull request te `main`.
