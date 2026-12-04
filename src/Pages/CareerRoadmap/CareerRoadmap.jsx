import { useState, useEffect } from "react";
import {
  Card,
  Form,
  Button,
  Alert,
  ListGroup,
  Row,
  Col,
} from "react-bootstrap";
import api from "../../services/api";
import LuxSelect from "../../components/LuxSelect/LuxSelect";

const CareerRoadmap = () => {
  const [careers, setCareers] = useState([]);
  const [career, setCareer] = useState("");
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [roadmaps, setRoadmaps] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/roadmaps/careers")
      .then((res) => setCareers(res.data.data))
      .catch(() => setError("Could not load careers"));

    api
      .get("/resume/mine")
      .then((res) => setResumes(res.data.data))
      .catch(() => {});

    api
      .get("/roadmaps")
      .then((res) => {
        setRoadmaps(res.data.data);
        if (res.data.data.length > 0) {
          setActiveId(res.data.data[0]._id);
        }
      })
      .catch(() => setError("Could not load your roadmaps"));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!career) {
      return setError("Please select a career");
    }

    setError("");
    setGenerating(true);

    try {
      const res = await api.post("/roadmaps", {
        career,
        resumeId: resumeId || undefined,
      });
      const roadmap = res.data.data;

      setRoadmaps((prev) =>
        prev.some((r) => r._id === roadmap._id) ? prev : [roadmap, ...prev],
      );
      setActiveId(roadmap._id);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not create roadmap. Try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (roadmapId, topic) => {
    setTogglingId(topic._id);
    setError("");

    try {
      const res = await api.patch(
        `/roadmaps/${roadmapId}/topics/${topic._id}`,
        {
          completed: !topic.completed,
        },
      );
      const updated = res.data.data;
      setRoadmaps((prev) =>
        prev.map((r) => (r._id === updated._id ? updated : r)),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not save progress.");
    } finally {
      setTogglingId(null);
    }
  };

  const active = roadmaps.find((r) => r._id === activeId);

  const total = active
    ? active.stages.reduce((n, s) => n + s.topics.length, 0)
    : 0;
  const done = active
    ? active.stages.reduce(
        (n, s) => n + s.topics.filter((t) => t.completed).length,
        0,
      )
    : 0;

  return (
    <div>
      <h3 className="mb-4">Career Roadmap</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="p-3 shadow-sm mb-4">
        <Form onSubmit={handleGenerate}>
          <Row className="g-2">
            <Col md={4}>
              <LuxSelect
                value={career}
                onChange={setCareer}
                options={careers}
                placeholder="Select target career..."
              />
            </Col>
            <Col md={4}>
              <LuxSelect
                value={resumeId}
                onChange={setResumeId}
                options={[
                  { value: "", label: "No resume (start from zero)" },
                  ...resumes.map((r) => ({
                    value: r._id,
                    label: `Use skills from ${r.originalName}`,
                  })),
                ]}
              />
            </Col>
            <Col md={4}>
              <Button type="submit" className="w-100" disabled={generating}>
                {generating ? "Creating..." : "Generate Roadmap"}
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {active && (
        <div>
          <h5>{active.career}</h5>
          <p className="text-muted">
            {done} of {total} topics completed
          </p>

          {active.stages.map((stage) => (
            <Card key={stage._id} className="mb-3 shadow-sm">
              <Card.Header className="fw-bold">{stage.title}</Card.Header>
              <ListGroup variant="flush">
                {stage.topics.map((topic) => (
                  <ListGroup.Item
                    key={topic._id}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <Form.Check
                      type="checkbox"
                      id={topic._id}
                      label={topic.name}
                      checked={topic.completed}
                      disabled={togglingId === topic._id}
                      onChange={() => handleToggle(active._id, topic)}
                    />
                    {topic.resource && (
                      <a
                        href={topic.resource}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Learn
                      </a>
                    )}
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CareerRoadmap;
