import { useState } from "react";
import { Form } from "react-bootstrap";
import "./PasswordInput.css";

// Works like <Form.Control>: pass value, onChange, placeholder, required...
const PasswordInput = ({ className = "", ...props }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="pw-wrap">
      <Form.Control
        {...props}
        type={show ? "text" : "password"}
        className={className}
      />
      <button
        type="button"
        className="pw-eye"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
      >
        <i key={show ? "on" : "off"} className={`bi ${show ? "bi-eye-slash-fill" : "bi-eye-fill"}`} />
      </button>
    </div>
  );
};

export default PasswordInput;