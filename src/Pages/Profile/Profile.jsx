import { useState } from "react";
import { Card, ListGroup, Form, Button, Alert } from "react-bootstrap";
import { useAuth } from "../../Context/AuthContext";
import api from "../../services/api";

const Profile = () => {
  const { user, updateUser } = useAuth();

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : "-";

  // Name form
  const [name, setName] = useState(user?.name || "");
  const [nameMsg, setNameMsg] = useState({ type: "", text: "" });
  const [savingName, setSavingName] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });
  const [savingPw, setSavingPw] = useState(false);

  const handleName = async (e) => {
    e.preventDefault();
    setNameMsg({ type: "", text: "" });

    if (name.trim().length < 2) {
      return setNameMsg({
        type: "danger",
        text: "Name must be at least 2 characters",
      });
    }

    setSavingName(true);
    try {
      const res = await api.patch("/auth/profile", { name });
      updateUser(res.data.data);
      setNameMsg({ type: "success", text: "Name updated ✅" });
    } catch (err) {
      setNameMsg({
        type: "danger",
        text:
          err.response?.data?.message || "Could not update name. Try again.",
      });
    } finally {
      setSavingName(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });

    if (newPassword.length < 8) {
      return setPwMsg({
        type: "danger",
        text: "New password must be at least 8 characters",
      });
    }
    if (newPassword !== confirmPassword) {
      return setPwMsg({ type: "danger", text: "New passwords do not match" });
    }

    setSavingPw(true);
    try {
      await api.put("/auth/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg({ type: "success", text: "Password changed ✅" });
    } catch (err) {
      setPwMsg({
        type: "danger",
        text:
          err.response?.data?.message ||
          "Could not change password. Try again.",
      });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div>
      <h3 className="mb-4">My Profile</h3>

      <Card style={{ maxWidth: "28rem" }} className="shadow-sm mb-4">
        <ListGroup variant="flush">
          <ListGroup.Item>
            <strong>Name:</strong> {user?.name}
          </ListGroup.Item>
          <ListGroup.Item>
            <strong>Email:</strong> {user?.email}
          </ListGroup.Item>
          <ListGroup.Item>
            <strong>Member since:</strong> {joined}
          </ListGroup.Item>
        </ListGroup>
      </Card>

      <Card style={{ maxWidth: "28rem" }} className="shadow-sm mb-4 p-3">
        <h5>Edit name</h5>
        {nameMsg.text && <Alert variant={nameMsg.type}>{nameMsg.text}</Alert>}
        <Form onSubmit={handleName}>
          <Form.Group className="mb-3">
            <Form.Control
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Form.Group>
          <Button type="submit" disabled={savingName}>
            {savingName ? "Saving..." : "Save name"}
          </Button>
        </Form>
      </Card>

      <Card style={{ maxWidth: "28rem" }} className="shadow-sm p-3">
        <h5>Change password</h5>
        {pwMsg.text && <Alert variant={pwMsg.type}>{pwMsg.text}</Alert>}
        <Form onSubmit={handlePassword}>
          <Form.Group className="mb-3">
            <Form.Label>Current password</Form.Label>
            <Form.Control
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>New password</Form.Label>
            <Form.Control
              type="password"
              maxLength={72}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Confirm new password</Form.Label>
            <Form.Control
              type="password"
              maxLength={72}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </Form.Group>
          <Button type="submit" disabled={savingPw}>
            {savingPw ? "Changing..." : "Change password"}
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default Profile;
