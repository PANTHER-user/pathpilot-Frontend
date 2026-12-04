import { useState, useEffect, useRef } from "react";
import { Card, Button, Alert, Form, Row, Col, Spinner } from "react-bootstrap";
import api from "../../services/api";
import "./Resume.css";
import LuxSelect from '../../components/LuxSelect/LuxSelect';

const MAX_SIZE = 5 * 1024 * 1024;

// Turns one education/experience item into a readable line
const describe = (item) => {
  if (typeof item === "string") return item;

  return Object.entries(item || {})
    .filter(([key]) => key !== "_id")
    .map(([, value]) => (Array.isArray(value) ? value.join(", ") : value))
    .filter((value) => typeof value === "string" && value.trim())
    .join(" • ");
};

const Chips = ({ items, className, empty }) =>
  items.length > 0 ? (
    <div className="d-flex flex-wrap gap-2">
      {items.map((s, i) => (
        <span key={`${s}-${i}`} className={`chip ${className}`}>
          {s}
        </span>
      ))}
    </div>
  ) : (
    <span className="text-muted">{empty}</span>
  );

const InfoList = ({ items }) =>
  items && items.length > 0 ? (
    <ul className="info-list">
      {items.map((item, i) => (
        <li key={i}>{describe(item)}</li>
      ))}
    </ul>
  ) : (
    <span className="text-muted">None detected</span>
  );

const ResumeAnalyzer = () => {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const [roles, setRoles] = useState([]);
  const [role, setRole] = useState("");
  const [checking, setChecking] = useState(false);
  const [gapError, setGapError] = useState("");
  const [gap, setGap] = useState(null);

  const [suggestions, setSuggestions] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    api
      .get("/resume/roles")
      .then((res) => setRoles(res.data.data))
      .catch(() => setRoles([]));
  }, []);

  const pickFile = (f) => {
    setError("");
    if (!f) return;

    if (
      f.type !== "application/pdf" &&
      !f.name.toLowerCase().endsWith(".pdf")
    ) {
      return setError("Please choose a PDF file");
    }
    if (f.size > MAX_SIZE) {
      return setError("File is too large. Maximum size is 5 MB");
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      return setError("Please choose a PDF file");
    }

    setError("");
    setResult(null);
    setGap(null);
    setSuggestions("");
    setAiError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      const res = await api.post("/resume/upload", formData);
      setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleCheckGap = async () => {
    if (!role) {
      return setGapError("Please select a target role");
    }

    setGapError("");
    setChecking(true);

    try {
      const res = await api.post(`/resume/${result.id}/analyze`, { role });
      setGap(res.data.data);
    } catch (err) {
      setGapError(
        err.response?.data?.message || "Could not check skills. Try again.",
      );
    } finally {
      setChecking(false);
    }
  };

  const handleSuggestions = async () => {
    setAiError("");
    setAiLoading(true);

    try {
      const res = await api.post(`/resume/${result.id}/suggestions`);
      setSuggestions(res.data.data.suggestions);
    } catch (err) {
      setAiError(
        err.response?.data?.message || "Could not get suggestions. Try again.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div className="icon3d">
          <i className="bi bi-file-earmark-text-fill" />
        </div>
        <div>
          <h3>Resume Analyzer</h3>
          <p className="text-muted">
            Upload your resume to see your skills and what is missing for your
            target role.
          </p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* ---------- Upload ---------- */}
      <Card className="p-4 mb-4">
        <div
          className={`dropzone ${dragging ? "drag" : ""}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <i className="bi bi-cloud-arrow-up-fill" />
          <p className="fw-bold mb-1 mt-2 text-break">
            {file ? file.name : "Drag & drop your resume here"}
          </p>
          <p className="text-muted small mb-0">
            {file
              ? "Click to choose a different file"
              : "or click to browse • PDF only • max 5 MB"}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(e) => {
              pickFile(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </div>

        <div className="mt-3 text-center">
          <Button onClick={handleUpload} disabled={!file || uploading}>
            {uploading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Analyzing your resume...
              </>
            ) : (
              <>
                <i className="bi bi-stars me-2" />
                Upload &amp; Analyze
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* ---------- Results ---------- */}
      {result && (
        <Row className="g-4">
          <Col lg={6}>
            <Card className="p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                <span className="file-pill text-truncate">
                  <i className="bi bi-file-earmark-pdf-fill" />{" "}
                  {result.originalName}
                </span>
                <span className="chip chip-soft">
                  {result.analysisSource === "ai"
                    ? "AI analysis"
                    : "Keyword analysis"}
                </span>
              </div>

              <div className="block-title">
                <i className="bi bi-code-slash" /> Technical skills
              </div>
              <Chips
                items={result.skills.technical}
                className="chip-tech"
                empty="None detected"
              />

              <div className="block-title mt-4">
                <i className="bi bi-people-fill" /> Soft skills
              </div>
              <Chips
                items={result.skills.soft}
                className="chip-soft"
                empty="None detected"
              />
            </Card>

            <Card className="p-4">
              <div className="block-title">
                <i className="bi bi-mortarboard-fill" /> Education
              </div>
              <InfoList items={result.education} />

              <div className="block-title mt-4">
                <i className="bi bi-briefcase-fill" /> Experience
              </div>
              <InfoList items={result.experience} />
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="p-4 mb-4">
              <div className="block-title">
                <i className="bi bi-bullseye" /> Skill gap check
              </div>
              {gapError && <Alert variant="danger">{gapError}</Alert>}

              <div className="d-flex gap-2 flex-wrap">
                <LuxSelect
                  value={role}
                  onChange={setRole}
                  options={roles}
                  placeholder="Select a target role..."
                  className="flex-grow-1"
                  style={{ minWidth: "12rem" }}
                />
                <Button onClick={handleCheckGap} disabled={checking}>
                  {checking ? "Checking..." : "Check"}
                </Button>
              </div>

              {gap && (
                <div className="mt-4">
                  <p className="text-muted">
                    For <strong>{gap.role}</strong> you have{" "}
                    {gap.matched.length} of {gap.requiredSkills.length} required
                    skills.
                  </p>

                  <div className="block-title">
                    <i className="bi bi-check-circle-fill text-success" /> You
                    already have
                  </div>
                  <Chips
                    items={gap.matched}
                    className="chip-have"
                    empty="None of the required skills yet"
                  />

                  <div className="block-title mt-4">
                    <i className="bi bi-exclamation-circle-fill text-danger" />{" "}
                    Missing skills
                  </div>
                  {gap.missing.length > 0 ? (
                    <Chips items={gap.missing} className="chip-miss" empty="" />
                  ) : (
                    <span className="text-success">
                      Great! You have all the required skills.
                    </span>
                  )}
                </div>
              )}
            </Card>

            <Card className="p-4">
              <div className="block-title">
                <i className="bi bi-lightbulb-fill" /> AI suggestions
              </div>
              {aiError && <Alert variant="danger">{aiError}</Alert>}

              <div>
                <Button
                  onClick={handleSuggestions}
                  disabled={aiLoading}
                  className="mb-3"
                >
                  {aiLoading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Generating...
                    </>
                  ) : (
                    "Get AI suggestions"
                  )}
                </Button>
              </div>

              {suggestions && <div className="ai-text">{suggestions}</div>}
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
