import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";
import "./Sidebar.css";

const LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: "bi-grid-1x2-fill" },
  {
    to: "/resume-analyzer",
    label: "Resume Analyzer",
    icon: "bi-file-earmark-text-fill",
  },
  { to: "/job-matcher", label: "Job Matcher", icon: "bi-briefcase-fill" },
  {
    to: "/career-roadmap",
    label: "Career Roadmap",
    icon: "bi-signpost-split-fill",
  },
  {
    to: "/interview-practice",
    label: "Interview Practice",
    icon: "bi-mic-fill",
  },
  {
    to: "/interview-history",
    label: "Interview History",
    icon: "bi-clock-history",
  },
  {
    to: "/resume-builder",
    label: "Resume Builder",
    icon: "bi-file-earmark-person-fill",
  },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false); // desktop: icons only
  const [open, setOpen] = useState(false); // phone: slide-in menu

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();

  return (
    <>
      <button
        type="button"
        className="side-toggle"
        aria-label="Open menu"
        onClick={() => setOpen(true)}
      >
        <i className="bi bi-list" />
      </button>
      {open && <div className="side-backdrop" onClick={() => setOpen(false)} />}

      <aside
        className={`side ${collapsed ? "collapsed" : ""} ${open ? "open" : ""}`}
      >
        <div className="side-head">
          <Link to="/" className="side-home" title="Home page">
            <span className="side-logo">
              <i className="bi bi-compass-fill" />
            </span>
            <span className="side-brand">PathPilot</span>
          </Link>
          <button
            type="button"
            className="side-collapse"
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed((c) => !c)}
          >
            <i
              className={`bi ${collapsed ? "bi-chevron-double-right" : "bi-chevron-double-left"}`}
            />
          </button>
          <button
            type="button"
            className="side-close"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div className="side-user">
          <div className="side-avatar">{initial}</div>
          <div className="side-userinfo">
            <div className="fw-bold text-truncate">{user?.name}</div>
            <small className="text-truncate d-block">{user?.email}</small>
          </div>
        </div>

        <nav className="side-nav">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              title={l.label}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `side-link ${isActive ? "active" : ""}`
              }
            >
              <span className="side-icon">
                <i className={`bi ${l.icon}`} />
              </span>
              <span className="side-label">{l.label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="side-logout"
          title="Logout"
          onClick={handleLogout}
        >
          <span className="side-icon">
            <i className="bi bi-box-arrow-right" />
          </span>
          <span className="side-label">Logout</span>
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
