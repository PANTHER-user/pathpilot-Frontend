import { useRef } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { useAuth } from "../../Context/AuthContext";
import { FEATURES } from "./FeaturesData";
import TiltCard from "../../components/TiltCard/Tilt";
import SpaceBackground from "../../components/SpaceBackground/SpaceBackground";
import "./Landing.css";

const Landing = () => {
  const { user } = useAuth();
  const sceneRef = useRef(null);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    if (sceneRef.current) {
      sceneRef.current.style.transform = `rotateX(${8 - y * 10}deg) rotateY(${-22 + x * 16}deg)`;
    }
  };

  const handleLeave = () => {
    if (sceneRef.current) sceneRef.current.style.transform = "";
  };

  return (
    <div className="space-wrap">
      <SpaceBackground />

      <div className="space-content">
        <section className="hero3d text-white py-5">
          <Container className="py-3">
            <Row className="align-items-center">
              <Col md={6} className="text-center text-md-start mb-4 mb-md-0">
                <h1 className="display-5 fw-bold">
                  Build Your Skills. Shape Your Career.
                </h1>
                <p className="lead">
                  PathPilot reads your resume, matches you with jobs, plans your
                  learning and lets you practice interviews with AI feedback.
                </p>
                <div className="d-flex gap-3 flex-wrap justify-content-center justify-content-md-start mt-4">
                  <Button
                    as={Link}
                    to={user ? "/dashboard" : "/register"}
                    size="lg"
                    className="btn3d"
                  >
                    {user ? "Go to Dashboard" : "Get started"}
                  </Button>
                  <Button
                    as={Link}
                    to="/features"
                    size="lg"
                    variant="outline-light"
                  >
                    See features
                  </Button>
                </div>
              </Col>

              <Col md={6}>
                <div
                  className="scene"
                  onMouseMove={handleMove}
                  onMouseLeave={handleLeave}
                >
                  <div className="cards3d" ref={sceneRef}>
                    <div className="card3d c1">
                      <div className="fw-bold mb-2">
                        <i className="bi bi-file-earmark-text-fill me-1" />{" "}
                        Resume Analyzer
                      </div>
                      <div className="d-flex flex-wrap gap-1">
                        <span className="badge bg-success">React</span>
                        <span className="badge bg-success">Node.js</span>
                        <span className="badge bg-danger">Docker</span>
                      </div>
                    </div>
                    <div className="card3d c2">
                      <div className="fw-bold mb-1">
                        <i className="bi bi-briefcase-fill me-1" /> Job Match
                      </div>
                      <div className="small text-muted">Frontend Developer</div>
                      <div className="small">4 of 6 skills match</div>
                    </div>
                    <div className="card3d c3">
                      <div className="fw-bold mb-1">
                        <i className="bi bi-mic-fill me-1" /> Interview Practice
                      </div>
                      <div className="small text-muted">
                        AI feedback on every answer
                      </div>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        <Container className="py-5">
          <h3 className="text-center mb-4 space-title">
            Everything you need in one place
          </h3>
          <Row xs={1} md={2} lg={3} className="g-4">
            {FEATURES.map((f) => (
              <Col key={f.title}>
                <TiltCard>
                  <Card className="h-100 border-0">
                    <Card.Body>
                      <div className="icon3d">
                        <i className={`bi ${f.icon}`} />
                      </div>
                      <Card.Title>{f.title}</Card.Title>
                      <Card.Text className="text-muted mb-0">
                        {f.short}
                      </Card.Text>
                    </Card.Body>
                  </Card>
                </TiltCard>
              </Col>
            ))}
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default Landing;
