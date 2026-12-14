import React from "react";
import { ShieldCheck, AlertCircle } from "lucide-react";

function Login({
  loginData,
  setLoginData,
  handleLogin,
  loading,
  error
}) {
  return (
    <div className="login-page">
      <div className="login-decoration">
        <div className="login-decoration-circle circle-one" />
        <div className="login-decoration-circle circle-two" />

        <div className="login-decoration-content">
          <div className="brand-mark large">
            <ShieldCheck size={28} />
          </div>

          <h1>SubmitFlow</h1>

          <p>
            One place for assignments, submissions
            and academic progress.
          </p>
        </div>
      </div>

      <div className="login-side">
        <form className="login-card" onSubmit={handleLogin}>
          <span className="eyebrow">WELCOME BACK</span>

          <h2>Sign in to your account</h2>

          <p className="muted">
            Enter your credentials to continue.
          </p>

          {error && (
            <div className="alert error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          <label className="form-field">
            <span>Email address</span>

            <input
              type="email"
              required
              value={loginData.email}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  email: e.target.value
                })
              }
              placeholder="you@example.com"
            />
          </label>

          <label className="form-field">
            <span>Password</span>

            <input
              type="password"
              required
              value={loginData.password}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value
                })
              }
              placeholder="Enter your password"
            />
          </label>

          <button
            className="primary-button full-button"
            disabled={loading}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <div className="login-footer">
            Secure academic submission portal
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;