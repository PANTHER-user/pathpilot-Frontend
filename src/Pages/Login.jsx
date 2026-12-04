import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import { useAuth } from "../Context/AuthContext";
import GoogleButton from "../components/GoogleButton/GoogleButton";
import PasswordInput from "../components/PasswordInput/PasswordInput";
const Login = () => {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleGoogle = async (credential) => {
    setError("");
    try {
      await googleLogin(credential);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Google sign-in failed. Try again.",
      );
    }
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <Card style={{ width: "24rem" }} className="p-4 shadow">
        <Link to="/" className="text-decoration-none small mb-3 d-inline-block">
          <i className="bi bi-arrow-left me-1" /> Back to home
        </Link>
        <h3 className="text-center mb-1">PathPilot</h3>
        <p className="text-center text-muted">Login to continue</p>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
          </Form.Group>

          <Button type="submit" className="w-100" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </Button>
        </Form>
        <div className="text-center text-muted my-3">or</div>
        <div className="d-flex justify-content-center">
          <GoogleButton onCredential={handleGoogle} />
        </div>
        <p className="text-center mt-3 mb-0">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </Card>
    </Container>
  );
};

export default Login;
