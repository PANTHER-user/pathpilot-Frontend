import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

const Footer = () => (
  <footer className="bg-dark text-white-50 py-4">
    <Container className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
      <span>© {new Date().getFullYear()} PathPilot. Build your skills. Shape your career.</span>
      <span>
        <Link to="/features" className="text-white-50 me-3">Features</Link>
        <Link to="/about" className="text-white-50">About</Link>
      </span>
    </Container>
  </footer>
);

export default Footer;