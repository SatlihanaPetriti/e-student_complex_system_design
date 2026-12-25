import { useState } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import { Navigate } from "react-router-dom";
import { useUserContext } from "../../Context/Auth";
import { homeFor } from "../../Helper/homeFor";

const LoginPage = () => {
    const { user, login, error, setError } = useUserContext();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) return <Navigate to={homeFor(user)} replace />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        await login({ email, password });
        setSubmitting(false);
    };

    return (
        <Container style={{ maxWidth: 420 }}>
            <Card className="p-4 shadow-sm">
                <h1 className="h4 mb-4">Hyr ne e-Studenti</h1>
                {error && (
                    <Alert variant="danger" dismissible onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3" controlId="email">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                    </Form.Group>
                    <Form.Group className="mb-4" controlId="password">
                        <Form.Label>Fjalekalimi</Form.Label>
                        <Form.Control
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Button type="submit" className="w-100" disabled={submitting}>
                        {submitting ? "Duke hyre..." : "Hyr"}
                    </Button>
                </Form>
            </Card>
        </Container>
    );
};

export default LoginPage;
