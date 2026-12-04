import { useNavigate, Link } from "react-router-dom";
import {
  Navbar as BsNavbar,
  Container,
  Dropdown,
  Button,
} from "react-bootstrap";
import { useAuth } from "../../Context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();

  return (
    <BsNavbar className="top-bar">
      <Container fluid className="justify-content-end ps-5 ps-md-3 gap-2">
        <Button
          as={Link}
          to="/"
          variant="outline-primary"
          size="sm"
          className="d-none d-sm-inline-flex align-items-center"
        >
          <i className="bi bi-house-door-fill me-1" /> Home
        </Button>

        <Dropdown align="end">
          <Dropdown.Toggle variant="light" className="user-toggle">
            <span className="user-avatar">{initial}</span>
            <span className="d-none d-sm-inline ms-2">{user?.name}</span>
          </Dropdown.Toggle>

          <Dropdown.Menu>
            <Dropdown.Item as={Link} to="/">
              <i className="bi bi-house-door me-2" /> Home page
            </Dropdown.Item>
            <Dropdown.Item as={Link} to="/profile">
              <i className="bi bi-person-circle me-2" /> Profile
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item onClick={handleLogout} className="text-danger">
              <i className="bi bi-box-arrow-right me-2" /> Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Container>
    </BsNavbar>
  );
};

export default Navbar;
