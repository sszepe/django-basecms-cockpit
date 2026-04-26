import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { ErrorBox } from "../components/layout/ErrorBox";
import { cmsTheme } from "../theme/cmsTheme";

export function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    try { await login(username, password); }
    catch { setError("Login failed. Check your username and password."); }
    finally { setLoading(false); }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1>{cmsTheme.appName}</h1>
        <p>Sign in with your Django staff account.</p>
        <label>Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <ErrorBox message={error} />
        <button className="primary-button" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
