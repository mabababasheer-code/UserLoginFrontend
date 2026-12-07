import { useState } from "react";
import ForgotPassword from "./ForgotPassword";
import Login from "./Login";
import Register from "./Register";

export default function App() {
  const [view, setView] = useState("login");

  if (view === "register") {
    return <Register onSwitchToLogin={() => setView("login")} />;
  }

  if (view === "forgot-password") {
    return <ForgotPassword onSwitchToLogin={() => setView("login")} />;
  }

  return (
    <Login
      onSwitchToRegister={() => setView("register")}
      onSwitchToForgotPassword={() => setView("forgot-password")}
    />
  );
}