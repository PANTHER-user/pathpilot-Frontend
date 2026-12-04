import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  ListGroup,
  Button,
  Alert,
  Accordion,
  Spinner,
} from "react-bootstrap";
import api from "../../services/api";

const InterviewHistory = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    api
      .get("/interviews")
      .then((res) => setSessions(res.data.data))
      .catch(() => setError("Could not load your interviews"))
      .finally(() => setLoading(false));
  }, []);

  const handleOpen = async (id) => {
    setError("");
    setOpening(true);

    try {
      const res = await api.get(`/interviews/${id}`);
      setSelected(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not open this interview.");
    } finally {
      setOpening(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-4">Interview History</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      {selected ? (
        <div style={{ maxWidth: "44rem" }}>
          <Button
            variant="outline-secondary"
            size="sm"
            className="mb-3"
            onClick={() => setSelected(null)}
          >
            ← Back to history
          </Button>
          <h5>
            {selected.category} interview •{" "}
            <span className="text-muted">
              {new Date(selected.createdAt).toLocaleString()}
            </span>
          </h5>

          <Accordion className="mt-3">
            {selected.questions.map((q, i) => (
              <Accordion.Item eventKey={String(i)} key={q._id}>
                <Accordion.Header>
                  Q{i + 1}. {q.question}
                </Accordion.Header>
                <Accordion.Body style={{ whiteSpace: "pre-wrap" }}>
                  {q.answered ? (
                    <>
                      <p className="mb-1 fw-bold">Your answer</p>
                      <p>{q.userAnswer}</p>
                      <p className="mb-1 fw-bold">AI feedback</p>
                      <p>{q.feedback}</p>
                      <p className="mb-1 fw-bold">Suggested answer</p>
                      <p className="mb-0">{q.suggestedAnswer}</p>
                    </>
                  ) : (
                    <span className="text-muted">Not answered</span>
                  )}
                </Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>
        </div>
      ) : sessions.length === 0 ? (
        <Alert variant="info">
          No interviews yet. Start one in{" "}
          <Link to="/interview-practice">Interview Practice</Link>.
        </Alert>
      ) : (
        <Card className="shadow-sm" style={{ maxWidth: "44rem" }}>
          <ListGroup variant="flush">
            {sessions.map((s) => (
              <ListGroup.Item
                key={s._id}
                className="d-flex justify-content-between align-items-center"
              >
                <div>
                  <div className="fw-bold">{s.category} interview</div>
                  <small className="text-muted">
                    {new Date(s.createdAt).toLocaleString()} • {s.answeredCount}{" "}
                    of {s.totalQuestions} answered
                  </small>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleOpen(s._id)}
                  disabled={opening}
                >
                  View
                </Button>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      )}
    </div>
  );
};

export default InterviewHistory;
