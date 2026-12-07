import { useState } from "react";

const API_BASE_URL = "http://localhost:8080/api/auth";

export default function Login() {
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStatus({ type: "", message: "" });
    setFormData({
      username: "",
      password: "",
      firstName: "",
      lastName: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handleLogin = async () => {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: formData.username,
        password: formData.password,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setStatus({
        type: "error",
        message: data.message || "Invalid username or password.",
      });
      return;
    }

    setLoggedInUser(data);
    setStatus({ type: "", message: "" });
  };

  const handleRegister = async () => {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: formData.username,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setStatus({
        type: "error",
        message: data.message || "Registration failed. Please try again.",
      });
      return;
    }

    setStatus({
      type: "success",
      message: data.message || "User registered successfully! You can now log in.",
    });
    setFormData((prev) => ({
      ...prev,
      username: "",
      password: "",
      firstName: "",
      lastName: "",
    }));
  };

  const handleForgotPassword = async () => {
    if (formData.newPassword !== formData.confirmPassword) {
      setStatus({
        type: "error",
        message: "New password and confirm password do not match.",
      });
      return;
    }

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
    setFormData((prev) => ({
      ...prev,
      username: "",
      newPassword: "",
      confirmPassword: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    setSubmitting(true);

    try {
      if (mode === "login") {
        await handleLogin();
      } else if (mode === "register") {
        await handleRegister();
      } else if (mode === "forgot") {
        await handleForgotPassword();
      }
    } catch {
      setStatus({
        type: "error",
        message: "Unable to reach the server. Make sure the backend is running.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    switchMode("login");
  };

  // Welcome screen after successful login
  if (loggedInUser) {
    const displayName =
      [loggedInUser.firstName, loggedInUser.lastName].filter(Boolean).join(" ") ||
      loggedInUser.username;

    return (
      <div style={styles.card}>
        <h2>Welcome, {displayName}!</h2>
        <p style={styles.welcomeText}>
          {loggedInUser.message || "You have successfully logged in."}
        </p>
        <p style={styles.metaText}>
          Signed in as <strong>{loggedInUser.username}</strong>
        </p>
        <button type="button" onClick={handleLogout} style={styles.button}>
          Log Out
        </button>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <h2>
        {mode === "login" && "Sign In"}
        {mode === "register" && "Create Account"}
        {mode === "forgot" && "Forgot Password"}
      </h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        {mode === "register" && (
          <>
            <label style={styles.label}>
              First Name
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              Last Name
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </label>
          </>
        )}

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

        {(mode === "login" || mode === "register") && (
          <label style={styles.label}>
            Password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </label>
        )}

        {mode === "forgot" && (
          <>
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
          </>
        )}

        <button type="submit" disabled={submitting} style={styles.button}>
          {submitting
            ? "Please wait..."
            : mode === "login"
            ? "Login"
            : mode === "register"
            ? "Register"
            : "Reset Password"}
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

      {mode === "login" && (
        <>
          <p style={styles.secondaryAction}>
            <button
              type="button"
              onClick={() => switchMode("forgot")}
              style={styles.linkButton}
            >
              Forgot password?
            </button>
          </p>
          <p style={styles.footerText}>
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("register")}
              style={styles.linkButton}
            >
              Register here
            </button>
          </p>
        </>
      )}

      {mode === "register" && (
        <p style={styles.footerText}>
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            style={styles.linkButton}
          >
            Back to Login
          </button>
        </p>
      )}

      {mode === "forgot" && (
        <p style={styles.footerText}>
          Remembered your password?{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            style={styles.linkButton}
          >
            Back to Login
          </button>
        </p>
      )}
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
  welcomeText: { fontSize: "15px", color: "#15803d", marginTop: "8px" },
  metaText: { fontSize: "14px", color: "#475569", marginBottom: "14px" },
  message: { marginTop: "14px", padding: "10px", borderRadius: "4px", fontSize: "14px" },
  secondaryAction: { marginTop: "10px", fontSize: "14px", textAlign: "center" },
  footerText: { marginTop: "12px", fontSize: "14px", textAlign: "center" },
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