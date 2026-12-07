import { useState } from "react";

const API_BASE_URL = "http://localhost:8080/api/auth";

export default function ForgotPassword({ onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    username: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (formData.newPassword !== formData.confirmPassword) {
      setStatus({
        type: "error",
        message: "New password and confirm password do not match.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          newPassword: formData.newPassword,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus({
          type: "error",
          message: data.message || "Could not reset password. Please try again.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: data.message || "Password reset successful! You can now log in.",
      });
      setFormData({
        username: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Unable to reach the server. Make sure the backend is running.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.card}>
      <h2>Forgot Password</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Username
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          New Password
          <input
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Confirm New Password
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            style={styles.input}
          />
        </label>

        <button type="submit" disabled={submitting} style={styles.button}>
          {submitting ? "Resetting..." : "Reset Password"}
        </button>
      </form>

      {status.message && (
        <p
          style={{
            ...styles.message,
            color: status.type === "success" ? "#15803d" : "#b91c1c",
            backgroundColor: status.type === "success" ? "#dcfce7" : "#fee2e2",
          }}
        >
          {status.message}
        </p>
      )}

      <p style={styles.footerText}>
        Remembered your password?{" "}
        <button type="button" onClick={onSwitchToLogin} style={styles.linkButton}>
          Back to Login
        </button>
      </p>
    </div>
  );
}

const styles = {
  card: {
    maxWidth: "380px",
    margin: "40px auto",
    padding: "24px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontFamily: "sans-serif",
  },
  form: { display: "flex", flexDirection: "column", gap: "12px" },
  label: { display: "flex", flexDirection: "column", gap: "4px", fontSize: "14px" },
  input: { padding: "8px 10px", borderRadius: "4px", border: "1px solid #cbd5e1" },
  button: {
    marginTop: "6px",
    padding: "10px",
    borderRadius: "4px",
    border: "none",
    backgroundColor: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },
  message: { marginTop: "14px", padding: "10px", borderRadius: "4px", fontSize: "14px" },
  footerText: { marginTop: "16px", fontSize: "14px", textAlign: "center" },
  linkButton: {
    background: "none",
    border: "none",
    color: "#2563eb",
    cursor: "pointer",
    textDecoration: "underline",
    padding: 0,
    fontSize: "14px",
  },
};