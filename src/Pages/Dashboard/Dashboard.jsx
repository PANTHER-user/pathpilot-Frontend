import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  ListGroup,
  Row,
  Col,
  Badge,
  Button,
  Spinner,
} from "react-bootstrap";
import { useAuth } from "../../Context/AuthContext";
import CareerTools from "../../components/CareerTools/CareerTools";
import api from "../../services/api";
import "./Dashboard.css";

const EmptyState = ({ icon, text, to, button }) => (
  <Card className="empty-state text-center p-4">
    <div>
      <i className={`bi ${icon}`} />
    </div>
    <p className="text-muted mb-3">{text}</p>
    <div>
      <Button as={Link} to={to} size="sm">
        {button}
      </Button>
    </div>
  </Card>
);

const Loading = ({ text }) => (
  <div className="text-muted">
    <Spinner animation="border" size="sm" className="me-2" />
    {text}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommended, setRecommended] = useState([]);
  const [recLoading, setRecLoading] = useState(true);
  const [hasResume, setHasResume] = useState(true);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    api
      .get("/interviews")
      .then((res) => setInterviews(res.data.data.slice(0, 3)))
      .catch(() => setInterviews([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const loadRecommended = async () => {
      try {
        const mine = await api.get("/resume/mine");
        const latest = mine.data.data[0];

        if (!latest) {
          setHasResume(false);
          return;
        }

        const res = await api.get(`/jobs/match/${latest._id}`);
        setRecommended(
          res.data.data.filter((j) => j.matchedCount > 0).slice(0, 3),
        );
      } catch (err) {
        setRecommended([]);
      } finally {
        setRecLoading(false);
      }
    };

    loadRecommended();
  }, []);

  return (
    <div>
      <div className="welcome-banner mb-4">
        <div>
          <h3 className="mb-1">
            {greeting}, {user?.name}
          </h3>
          <p className="mb-3">Build Your Skills. Shape Your Career.</p>
          <Button as={Link} to="/resume-analyzer" variant="light" size="sm">
            <i className="bi bi-upload me-2" />
            Analyze my resume
          </Button>
        </div>
        <i className="bi bi-rocket-takeoff-fill banner-art d-none d-sm-block" />
      </div>

      <CareerTools />

      <Row className="g-4 mt-1">
        <Col lg={6}>
          <h5 className="section-title">
            <i className="bi bi-stars" /> Recommended jobs
          </h5>

          {recLoading ? (
            <Loading text="Finding jobs for you..." />
          ) : !hasResume ? (
            <EmptyState
              icon="bi-file-earmark-arrow-up"
              text="Upload your resume to get job recommendations."
              to="/resume-analyzer"
              button="Upload resume"
            />
          ) : recommended.length === 0 ? (
            <EmptyState
              icon="bi-search"
              text="No matching jobs yet."
              to="/job-matcher"
              button="Open Job Matcher"
            />
          ) : (
            <Card>
              <ListGroup variant="flush" className="dash-list">
                {recommended.map((job) => (
                  <ListGroup.Item
                    key={job._id}
                    className="d-flex align-items-center gap-3"
                  >
                    <div className="item-icon">
                      <i className="bi bi-building" />
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-bold text-truncate">{job.title}</div>
                      <small className="text-muted text-truncate d-block">
                        {job.company}
                        {job.location && ` • ${job.location}`}
                      </small>
                    </div>
                    <Badge bg="success" pill>
                      {job.matchedCount}/{job.totalRequired} skills
                    </Badge>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <Card.Footer className="bg-transparent">
                <Link to="/job-matcher">
                  See all matches <i className="bi bi-arrow-right" />
                </Link>
              </Card.Footer>
            </Card>
          )}
        </Col>

        <Col lg={6}>
          <h5 className="section-title">
            <i className="bi bi-chat-dots-fill" /> Recent interviews
          </h5>

          {loading ? (
            <Loading text="Loading..." />
          ) : interviews.length === 0 ? (
            <EmptyState
              icon="bi-mic"
              text="No interviews yet."
              to="/interview-practice"
              button="Start practicing"
            />
          ) : (
            <Card>
              <ListGroup variant="flush" className="dash-list">
                {interviews.map((i) => (
                  <ListGroup.Item
                    key={i._id}
                    className="d-flex align-items-center gap-3"
                  >
                    <div className="item-icon">
                      <i className="bi bi-mic-fill" />
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-bold text-truncate">
                        {i.category} interview
                      </div>
                      <small className="text-muted">
                        {new Date(i.createdAt).toLocaleString()}
                      </small>
                    </div>
                    <Badge bg="primary" pill>
                      {i.answeredCount}/{i.totalQuestions} answered
                    </Badge>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <Card.Footer className="bg-transparent">
                <Link to="/interview-history">
                  View all <i className="bi bi-arrow-right" />
                </Link>
              </Card.Footer>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
