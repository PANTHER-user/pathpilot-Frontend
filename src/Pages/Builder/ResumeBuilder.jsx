import { useState, useEffect } from "react";
import {
  Card,
  Form,
  Button,
  Alert,
  Row,
  Col,
  ListGroup,
  Spinner,
} from "react-bootstrap";
import api from "../../services/api";
import ResumePreview from "../../components/ResumePreview/ResumePreview";
import { BUILT_IN, getOrder } from "../../components/ResumePreview/section";
import LuxSelect from '../../components/LuxSelect/LuxSelect';

const blankEducation = { degree: "", institution: "", year: "", grade: "" };
const blankExperience = {
  role: "",
  company: "",
  duration: "",
  description: "",
};
const blankProject = { name: "", techStack: "", description: "", link: "" };

const SECTIONS = [
  {
    key: "education",
    label: "Education",
    blank: blankEducation,
    fields: [
      ["degree", "Degree"],
      ["institution", "Institution"],
      ["year", "Year"],
      ["grade", "Grade / CGPA"],
    ],
  },
  {
    key: "experience",
    label: "Experience",
    blank: blankExperience,
    fields: [
      ["role", "Role"],
      ["company", "Company"],
      ["duration", "Duration"],
      ["description", "Description", true],
    ],
  },
  {
    key: "projects",
    label: "Projects",
    blank: blankProject,
    fields: [
      ["name", "Project name"],
      ["techStack", "Tech stack"],
      ["link", "Link"],
      ["description", "Description", true],
    ],
  },
];

const emptyForm = {
  title: "My Resume",
  template: "classic",
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  summary: "",
  skills: "", // typed as "React, Node.js" and split when saving
  education: [{ ...blankEducation }],
  experience: [],
  projects: [],
  customSections: [],
  sectionOrder: [],
};

// Resume from the server -> form values
const toForm = (r) => ({
  title: r.title,
  template: r.template,
  fullName: r.fullName,
  email: r.email,
  phone: r.phone,
  location: r.location,
  linkedin: r.linkedin,
  github: r.github,
  summary: r.summary,
  skills: (r.skills || []).join(", "),
  education: r.education || [],
  experience: r.experience || [],
  projects: r.projects || [],
  customSections: r.customSections || [],
  sectionOrder: r.sectionOrder || [],
});

// Form values -> data for the API and the preview
const toPayload = (f) => ({
  ...f,
  skills: f.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
});

const ResumeBuilder = () => {
  const [mode, setMode] = useState("list");
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadList = async () => {
    try {
      const res = await api.get("/builder");
      setResumes(res.data.data);
    } catch (err) {
      setError("Could not load your resumes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleNew = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
    setMode("edit");
  };

  const handleOpen = async (id) => {
    setError("");
    setMessage("");
    try {
      const res = await api.get(`/builder/${id}`);
      setForm(toForm(res.data.data));
      setEditingId(id);
      setMode("edit");
    } catch (err) {
      setError(err.response?.data?.message || "Could not open this resume.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this resume?")) return;
    setError("");
    try {
      await api.delete(`/builder/${id}`);
      setResumes((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete this resume.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const payload = toPayload(form);
      if (editingId) {
        await api.put(`/builder/${editingId}`, payload);
      } else {
        const res = await api.post("/builder", payload);
        setEditingId(res.data.data._id);
      }
      setMessage("Saved ✅");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleBack = async () => {
    setError("");
    setMessage("");
    await loadList();
    setMode("list");
  };

  // ----- form helpers -----
  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const updateItem = (key, index, field, value) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));

  const addItem = (key, blank) =>
    setForm((prev) => ({ ...prev, [key]: [...prev[key], { ...blank }] }));

  const removeItem = (key, index) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));

  // ----- LIST VIEW -----
  if (mode === "list") {
    return (
      <div>
        <h3 className="mb-4">Resume Builder</h3>
        {error && <Alert variant="danger">{error}</Alert>}

        <Button className="mb-3" onClick={handleNew}>
          + New resume
        </Button>

        {loading ? (
          <div className="text-center mt-4">
            <Spinner animation="border" />
          </div>
        ) : resumes.length === 0 ? (
          <Alert variant="info">
            No resumes yet. Click "New resume" to start.
          </Alert>
        ) : (
          <Card className="shadow-sm" style={{ maxWidth: "40rem" }}>
            <ListGroup variant="flush">
              {resumes.map((r) => (
                <ListGroup.Item
                  key={r._id}
                  className="d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-bold">{r.title}</div>
                    <small className="text-muted">
                      {r.fullName || "No name yet"} •{" "}
                      {new Date(r.updatedAt).toLocaleDateString()}
                    </small>
                  </div>
                  <div>
                    <Button
                      size="sm"
                      className="me-2"
                      onClick={() => handleOpen(r._id)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleDelete(r._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        )}
      </div>
    );
  }

  // ----- EDITOR VIEW -----
  const previewData = toPayload(form);
  const order = getOrder(form);

  const labelOf = (key) =>
    BUILT_IN.find((s) => s.key === key)?.label ||
    form.customSections.find((s) => s.key === key)?.title ||
    "Custom section";

  const moveSection = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setField("sectionOrder", next);
  };

  const addCustom = () =>
    setForm((prev) => ({
      ...prev,
      customSections: [
        ...prev.customSections,
        { key: `c${Date.now()}`, title: "", content: "" },
      ],
    }));

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">{editingId ? "Edit resume" : "New resume"}</h3>
        <Button variant="outline-secondary" size="sm" onClick={handleBack}>
          ← Back to my resumes
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {message && <Alert variant="success">{message}</Alert>}

      <Row>
        <Col lg={6} className="mb-4">
          <Form onSubmit={handleSave}>
            <Card className="p-3 shadow-sm mb-3">
              <Form.Group className="mb-2">
                <Form.Label>Resume title</Form.Label>
                <Form.Control
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => setField("title", e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Template</Form.Label>
                <LuxSelect
                  value={form.template}
                  onChange={(v) => setField("template", v)}
                  options={[
                    { value: "classic", label: "Classic" },
                    { value: "modern", label: "Modern" },
                  ]}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Full name</Form.Label>
                <Form.Control
                  maxLength={100}
                  value={form.fullName}
                  onChange={(e) => setField("fullName", e.target.value)}
                />
              </Form.Group>
              <Row>
                <Col md={6} className="mb-2">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    maxLength={100}
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                  />
                </Col>
                <Col md={6} className="mb-2">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    maxLength={30}
                    value={form.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </Col>
              </Row>
              <Form.Group className="mb-2">
                <Form.Label>Location</Form.Label>
                <Form.Control
                  maxLength={100}
                  value={form.location}
                  onChange={(e) => setField("location", e.target.value)}
                />
              </Form.Group>
              <Row>
                <Col md={6} className="mb-2">
                  <Form.Label>LinkedIn</Form.Label>
                  <Form.Control
                    maxLength={200}
                    value={form.linkedin}
                    onChange={(e) => setField("linkedin", e.target.value)}
                  />
                </Col>
                <Col md={6} className="mb-2">
                  <Form.Label>GitHub</Form.Label>
                  <Form.Control
                    maxLength={200}
                    value={form.github}
                    onChange={(e) => setField("github", e.target.value)}
                  />
                </Col>
              </Row>
              <Form.Group className="mb-2">
                <Form.Label>Summary</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  maxLength={600}
                  value={form.summary}
                  onChange={(e) => setField("summary", e.target.value)}
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Skills (separate with commas)</Form.Label>
                <Form.Control
                  placeholder="React, Node.js, MongoDB"
                  value={form.skills}
                  onChange={(e) => setField("skills", e.target.value)}
                />
              </Form.Group>
            </Card>

            {SECTIONS.map((section) => (
              <Card className="p-3 shadow-sm mb-3" key={section.key}>
                <h6>{section.label}</h6>

                {form[section.key].map((item, index) => (
                  <div key={index} className="border rounded p-2 mb-2">
                    {section.fields.map(([field, label, isTextarea]) => (
                      <Form.Group className="mb-2" key={field}>
                        <Form.Label className="mb-0 small">{label}</Form.Label>
                        <Form.Control
                          as={isTextarea ? "textarea" : "input"}
                          rows={isTextarea ? 3 : undefined}
                          maxLength={isTextarea ? 1000 : 150}
                          value={item[field] || ""}
                          onChange={(e) =>
                            updateItem(
                              section.key,
                              index,
                              field,
                              e.target.value,
                            )
                          }
                        />
                      </Form.Group>
                    ))}
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => removeItem(section.key, index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}

                <div>
                  <Button
                    size="sm"
                    variant="outline-primary"
                    disabled={form[section.key].length >= 10}
                    onClick={() => addItem(section.key, section.blank)}
                  >
                    + Add {section.label.toLowerCase()}
                  </Button>
                </div>
              </Card>
            ))}
            <Card className="p-3 shadow-sm mb-3">
              <h6>Custom sections</h6>

              {form.customSections.map((s, index) => (
                <div key={s.key} className="border rounded p-2 mb-2">
                  <Form.Group className="mb-2">
                    <Form.Label className="mb-0 small">Section name</Form.Label>
                    <Form.Control
                      placeholder="e.g. Certifications"
                      maxLength={60}
                      value={s.title}
                      onChange={(e) =>
                        updateItem(
                          "customSections",
                          index,
                          "title",
                          e.target.value,
                        )
                      }
                    />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label className="mb-0 small">Content</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      maxLength={2000}
                      value={s.content}
                      onChange={(e) =>
                        updateItem(
                          "customSections",
                          index,
                          "content",
                          e.target.value,
                        )
                      }
                    />
                  </Form.Group>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={() => removeItem("customSections", index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}

              <div>
                <Button
                  size="sm"
                  variant="outline-primary"
                  disabled={form.customSections.length >= 5}
                  onClick={addCustom}
                >
                  + Add custom section
                </Button>
              </div>
            </Card>

            <Card className="p-3 shadow-sm mb-3">
              <h6>Section order</h6>
              <ListGroup variant="flush">
                {order.map((key, i) => (
                  <ListGroup.Item
                    key={key}
                    className="d-flex justify-content-between align-items-center px-0"
                  >
                    <span>{labelOf(key)}</span>
                    <span>
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        className="me-1"
                        disabled={i === 0}
                        onClick={() => moveSection(i, -1)}
                      >
                        ↑
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        disabled={i === order.length - 1}
                        onClick={() => moveSection(i, 1)}
                      >
                        ↓
                      </Button>
                    </span>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Card>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save resume"}
            </Button>
          </Form>
        </Col>

        <Col lg={6}>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="text-muted mb-0">Live preview</h6>
            <Button size="sm" variant="success" onClick={() => window.print()}>
              Download PDF
            </Button>
          </div>
          <ResumePreview data={previewData} />
        </Col>
      </Row>
    </div>
  );
};

export default ResumeBuilder;
