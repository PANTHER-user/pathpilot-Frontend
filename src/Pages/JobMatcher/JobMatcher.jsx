import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Badge,
  Alert,
  Spinner,
} from "react-bootstrap";
import api from "../../services/api";
import LuxSelect from "../../components/LuxSelect/LuxSelect";

const JobMatcher = () => {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [live, setLive] = useState(false);

  // Load the user's resumes once
  useEffect(() => {
    api
      .get("/resume/mine")
      .then((res) => {
        setResumes(res.data.data);
        if (res.data.data.length > 0) {
          setResumeId(res.data.data[0]._id);
        }
      })
      .catch(() => setError("Could not load your resumes"));
  }, []);
  useEffect(() => {
    api
      .get("/applications")
      .then((res) =>
        setSavedIds(res.data.data.map((a) => a.job).filter(Boolean)),
      )
      .catch(() => {});
  }, []);
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!resumeId) {
      return setError("Please upload a resume first");
    }

    setError("");
    setLoading(true);

    try {
      const res = await api.get(`/jobs/match/${resumeId}`, {
        params: { search, location, live: live ? "true" : undefined },
      });
      setJobs(res.data.data);
      setSearched(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load jobs. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (jobId) => {
    setSavingId(jobId);

    try {
      await api.post("/applications", { jobId });
      setSavedIds((prev) => [...prev, jobId]);
    } catch (err) {
      if (err.response?.status === 409) {
        setSavedIds((prev) => [...prev, jobId]);
      } else {
        setError(err.response?.data?.message || "Could not save job.");
      }
    } finally {
      setSavingId(null);
    }
  };
  return (
    <div>
      <h3 className="mb-4">Job Matcher</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      {resumes.length === 0 ? (
        <Alert variant="info">
          You have no resume yet. Upload one in the{" "}
          <Link to="/resume-analyzer">Resume Analyzer</Link> first.
        </Alert>
      ) : (
        <Form onSubmit={handleSearch} className="mb-4">
          <Row className="g-2">
            <Col md={3}>
              <LuxSelect
                value={resumeId}
                onChange={setResumeId}
                options={resumes.map((r) => ({
                  value: r._id,
                  label: r.originalName,
                }))}
                placeholder="Select a resume..."
              />
            </Col>
            <Col md={3}>
              <Form.Control
                placeholder="Role (e.g. React)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Col>
            <Col md={3}>
              <Form.Control
                placeholder="Location (e.g. Chennai)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Col>
            <Col md={3}>
              <Button type="submit" className="w-100" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    {live ? "Fetching live jobs..." : "Searching..."}
                  </>
                ) : (
                  "Find Jobs"
                )}
              </Button>
            </Col>
          </Row>
          <Form.Check
            className="mt-2"
            type="checkbox"
            id="live-jobs"
            label="Live jobs only (enter a role to fetch fresh jobs from the internet)"
            checked={live}
            onChange={(e) => setLive(e.target.checked)}
          />
        </Form>
      )}
      {loading && (
        <div className="text-center my-4">
          <Spinner animation="border" role="status" />
          <p className="text-muted mt-2">
            {live
              ? "Fetching live jobs, this may take a few seconds..."
              : "Searching jobs..."}
          </p>
        </div>
      )}

      {searched && !loading && jobs.length === 0 && (
        <Alert variant="warning">No jobs found. Try different filters.</Alert>
      )}

      <Row xs={1} md={2} className="g-3">
        {jobs.map((job) => (
          <Col key={job._id}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title className="mb-1">{job.title}</Card.Title>
                <Card.Subtitle className="text-muted mb-2">
                  {job.company} • {job.location}
                </Card.Subtitle>
                <Badge bg="secondary" className="mb-3">
                  {job.jobType}
                </Badge>

                <p className="mb-1 fw-bold">
                  Skills matched: {job.matchedCount} / {job.totalRequired}
                </p>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  {job.matched.map((s) => (
                    <Badge key={s} bg="success">
                      {s}
                    </Badge>
                  ))}
                  {job.missing.map((s) => (
                    <Badge key={s} bg="danger">
                      {s}
                    </Badge>
                  ))}
                </div>

                {openId === job._id && (
                  <p className="mt-3 mb-0">{job.description}</p>
                )}
              </Card.Body>
              <Card.Footer className="d-flex gap-2">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => setOpenId(openId === job._id ? null : job._id)}
                >
                  {openId === job._id ? "Hide details" : "View details"}
                </Button>
                <Button
                  variant={
                    savedIds.includes(job._id) ? "success" : "outline-success"
                  }
                  size="sm"
                  disabled={savedIds.includes(job._id) || savingId === job._id}
                  onClick={() => handleSave(job._id)}
                >
                  {savedIds.includes(job._id)
                    ? "Saved ✓"
                    : savingId === job._id
                      ? "Saving..."
                      : "Save"}
                </Button>
                <Button
                  as="a"
                  href={job.applyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="sm"
                >
                  Apply
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default JobMatcher;
