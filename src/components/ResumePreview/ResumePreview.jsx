import "./print.css";
import { getOrder } from "./section";

const Section = ({ title, accent, children }) => (
  <div style={{ marginTop: "1rem" }}>
    <h6
      style={{
        borderBottom: `1px solid ${accent}`,
        color: accent,
        paddingBottom: 2,
        textTransform: "uppercase",
        fontSize: "0.85rem",
        letterSpacing: 1,
      }}
    >
      {title}
    </h6>
    {children}
  </div>
);

const ResumePreview = ({ data }) => {
  const modern = data.template === "modern";
  const accent = modern ? "#0d6efd" : "#333";

  const contact = [data.email, data.phone, data.location]
    .filter(Boolean)
    .join(" • ");
  const links = [data.linkedin, data.github].filter(Boolean).join(" • ");

  const education = data.education.filter((e) => e.degree || e.institution);
  const experience = data.experience.filter((x) => x.role || x.company);
  const projects = data.projects.filter((p) => p.name);

  // Each section is built once, then shown in the chosen order
  const blocks = {
    summary: data.summary && (
      <Section title="Summary" accent={accent}>
        <p style={{ whiteSpace: "pre-wrap", marginBottom: 0 }}>
          {data.summary}
        </p>
      </Section>
    ),
    skills: data.skills.length > 0 && (
      <Section title="Skills" accent={accent}>
        <p style={{ marginBottom: 0 }}>{data.skills.join(", ")}</p>
      </Section>
    ),
    experience: experience.length > 0 && (
      <Section title="Experience" accent={accent}>
        {experience.map((x, i) => (
          <div key={i} style={{ marginBottom: "0.6rem" }}>
            <strong>{x.role}</strong>
            {x.company && ` — ${x.company}`}
            {x.duration && <span style={{ float: "right" }}>{x.duration}</span>}
            {x.description && (
              <div style={{ whiteSpace: "pre-wrap" }}>{x.description}</div>
            )}
          </div>
        ))}
      </Section>
    ),
    projects: projects.length > 0 && (
      <Section title="Projects" accent={accent}>
        {projects.map((p, i) => (
          <div key={i} style={{ marginBottom: "0.6rem" }}>
            <strong>{p.name}</strong>
            {p.techStack && ` | ${p.techStack}`}
            {p.link && <div>{p.link}</div>}
            {p.description && (
              <div style={{ whiteSpace: "pre-wrap" }}>{p.description}</div>
            )}
          </div>
        ))}
      </Section>
    ),
    education: education.length > 0 && (
      <Section title="Education" accent={accent}>
        {education.map((e, i) => (
          <div key={i} style={{ marginBottom: "0.6rem" }}>
            <strong>{e.degree}</strong>
            {e.institution && ` — ${e.institution}`}
            {e.year && <span style={{ float: "right" }}>{e.year}</span>}
            {e.grade && <div>{e.grade}</div>}
          </div>
        ))}
      </Section>
    ),
  };

  (data.customSections || []).forEach((s) => {
    if (s.title && s.content) {
      blocks[s.key] = (
        <Section title={s.title} accent={accent}>
          <div style={{ whiteSpace: "pre-wrap" }}>{s.content}</div>
        </Section>
      );
    }
  });

  return (
    <div
      id="resume-preview"
      style={{
        "--pad": "1.5rem",
        background: "#fff",
        color: "#000",
        padding: "var(--pad)",
        border: "1px solid #ddd",
        fontSize: "0.9rem",
        minHeight: "20rem",
        wordBreak: "break-word",
      }}
    >
      <div
        style={
          modern
            ? {
                background: accent,
                color: "#fff",
                margin: "calc(var(--pad) * -1) calc(var(--pad) * -1) 0",
                padding: "var(--pad)",
              }
            : {}
        }
      >
        <h3 style={{ marginBottom: 4 }}>{data.fullName || "Your Name"}</h3>
        {contact && <div>{contact}</div>}
        {links && <div>{links}</div>}
      </div>

      {getOrder(data).map((key) =>
        blocks[key] ? <div key={key}>{blocks[key]}</div> : null,
      )}
    </div>
  );
};

export default ResumePreview;
