import { useState } from "react";
import { Card, Form, Button, Alert, Spinner } from "react-bootstrap";
import api from "../../services/api";
import LuxSelect from '../../components/LuxSelect/LuxSelect';

const InterviewPractice = () => {
  const [category, setCategory] = useState("Technical");
  const [topic, setTopic] = useState("");
  const [session, setSession] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async (e) => {
    e.preventDefault();
    setError("");
    setStarting(true);

    try {
      const res = await api.post("/interviews", {
        category,
        topic: category !== "HR" && topic.trim() ? topic.trim() : undefined,
      });
      setSession(res.data.data);
      setIndex(0);
      setAnswer("");
      setFinished(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not start the interview. Try again.",
      );
    } finally {
      setStarting(false);
    }
  };

  const current = session ? session.questions[index] : null;

  const handleSubmit = async () => {
    if (!answer.trim()) {
      return setError("Please type your answer first");
    }

    setError("");
    setSubmitting(true);

    try {
      const res = await api.patch(
        `/interviews/${session._id}/questions/${current._id}`,
        { answer },
      );
      setSession(res.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not get feedback. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    setError("");

    if (index + 1 < session.questions.length) {
      setIndex(index + 1);
      setAnswer("");
      return;
    }

    setLoadingMore(true);
    try {
      const res = await api.post(`/interviews/${session._id}/questions`);
      setSession(res.data.data);
      setIndex(index + 1);
      setAnswer("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load more questions.");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleRestart = () => {
    setSession(null);
    setFinished(false);
    setAnswer("");
    setError("");
  };

  return (
    <div>
      <h3 className="mb-4">Interview Practice</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      {!session && (
        <Card className="p-4 shadow-sm" style={{ maxWidth: "32rem" }}>
          <Form onSubmit={handleStart}>
            <Form.Group className="mb-3">
              <Form.Label>Interview type</Form.Label>
              <LuxSelect
                value={category}
                onChange={setCategory}
                options={[
                  "Technical",
                  "HR",
                  "Behavioral",
                  "Frontend",
                  "Backend",
                  "Database",
                  "System Design",
                ]}
              />
            </Form.Group>

            {category !== "HR" && (
              <Form.Group className="mb-3">
                <Form.Label>Topic (optional)</Form.Label>
                <Form.Control
                  placeholder="e.g. React, Node.js, MongoDB"
                  maxLength={50}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </Form.Group>
            )}

            <Button type="submit" disabled={starting}>
              {starting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Preparing questions...
                </>
              ) : (
                "Start Interview"
              )}
            </Button>
          </Form>
        </Card>
      )}

      {session && finished && (
        <Card className="p-4 shadow-sm" style={{ maxWidth: "36rem" }}>
          <h5>Interview completed 🎉</h5>
          <p className="text-muted">
            You answered {session.questions.filter((q) => q.answered).length} of{" "}
            {session.questions.length} questions.
          </p>
          <Button onClick={handleRestart}>Start a new interview</Button>
        </Card>
      )}

      {session && !finished && current && (
        <Card className="p-4 shadow-sm" style={{ maxWidth: "40rem" }}>
          <p className="text-muted mb-1">
            {session.category} • Question {index + 1}
          </p>
          <h5 className="mb-3">{current.question}</h5>

          <Form.Control
            as="textarea"
            rows={5}
            maxLength={2000}
            placeholder="Type your answer here..."
            value={current.answered ? current.userAnswer : answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={current.answered || submitting}
            className="mb-3"
          />

          {!current.answered && (
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Getting AI feedback...
                </>
              ) : (
                "Submit Answer"
              )}
            </Button>
          )}

          {current.answered && (
            <div>
              <Alert variant="info" style={{ whiteSpace: "pre-wrap" }}>
                <strong>AI feedback</strong>
                <br />
                {current.feedback}
              </Alert>
              <Alert variant="success" style={{ whiteSpace: "pre-wrap" }}>
                <strong>Suggested answer</strong>
                <br />
                {current.suggestedAnswer}
              </Alert>
              <Button
                onClick={handleNext}
                disabled={loadingMore}
                className="me-2"
              >
                {loadingMore ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Loading more questions...
                  </>
                ) : (
                  "Next question"
                )}
              </Button>
              <Button
                variant="outline-danger"
                onClick={() => setFinished(true)}
                disabled={loadingMore}
              >
                End interview
              </Button>
            </div>
          )}
          {!current.answered && (
            <Button
              variant="link"
              className="text-danger p-0 ms-3"
              onClick={() => setFinished(true)}
            >
              End interview
            </Button>
          )}
        </Card>
      )}
    </div>
  );
};

export default InterviewPractice;
