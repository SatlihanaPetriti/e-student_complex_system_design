import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import { useUserContext } from "../../Context/Auth";
import { ROLES } from "../../Helper/labels";

const STUDENT_LINKS = [
    { to: "/student/new", label: "Apliko" },
    { to: "/student/applications", label: "Aplikimet e mia" },
];

const SECRETARY_LINKS = [
    { to: "/secretary/requests", label: "Kerkesat" },
    { to: "/secretary/reconciliation", label: "Rakordimi" },
];

const Header = () => {
    const { user, logout } = useUserContext();
    const links = user?.role === "secretary" ? SECRETARY_LINKS : user ? STUDENT_LINKS : [];

    return (
        <Navbar bg="dark" variant="dark" expand="md" className="mb-4">
            <Container>
                <Navbar.Brand as={NavLink} to="/">
                    e-Studenti
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="main-nav" />
                <Navbar.Collapse id="main-nav">
                    <Nav className="me-auto">
                        {links.map((link) => (
                            <Nav.Link key={link.to} as={NavLink} to={link.to}>
                                {link.label}
                            </Nav.Link>
                        ))}
                        <Nav.Link as={NavLink} to="/verify">
                            Verifiko dokumentin
                        </Nav.Link>
                    </Nav>
                    {user && (
                        <div className="d-flex align-items-center gap-3 text-light">
                            <span>
                                {user.name} {user.lastname} ({ROLES[user.role]})
                            </span>
                            <Button variant="outline-light" size="sm" onClick={logout}>
                                Dil
                            </Button>
                        </div>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Header;
