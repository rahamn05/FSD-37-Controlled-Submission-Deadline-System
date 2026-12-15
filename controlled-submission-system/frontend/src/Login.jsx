import React, { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Lock,
  Mail
} from "lucide-react";
import StudentCharacters from "./components/studentCharacters";

function Login({
  loginData,
  setLoginData,
  handleLogin,
  loading,
  error
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState("idle");
  const [failCount, setFailCount] = useState(0);
  const prevErrorRef = useRef("");

  useEffect(() => {
    if (error && error !== prevErrorRef.current) {
      setFailCount((prev) => prev + 1);
    }
    prevErrorRef.current = error || "";
  }, [error]);

  const characterStatus =
    failCount === 1
      ? "first-error"
      : failCount === 2
        ? "second-error"
        : failCount >= 3
          ? "third-error"
          : "idle";

  const helperCaption = error
    ? "Hmm, those credentials didn't match."
    : focusedField === "password" && !showPassword
      ? "Looking away while you enter your password…"
      : focusedField === "email"
        ? "Ready to sign you in!"
        : "Welcome to SubmitFlow Academic Portal";

  return (
    <div className="login-page">
      <div className="login-decoration">
        <div className="login-decoration-circle circle-one" />
        <div className="login-decoration-circle circle-two" />
        <div className="login-glow" />

        <div className="login-showcase">
          <div className="brand-header-row">
            <div className="brand-mark large">
              <ShieldCheck size={28} />
            </div>
            <div>
              <span className="hero-pill" style={{ marginTop: 0 }}>
                ACADEMIC WORKSPACE
              </span>
              <h1 style={{ margin: "4px 0 0", fontSize: "34px" }}>
                SubmitFlow
              </h1>
            </div>
          </div>

          <StudentCharacters
            status={characterStatus}
            focusedField={
              focusedField === "password" && showPassword
                ? "email"
                : focusedField
            }
          />

          <div className="character-caption">{helperCaption}</div>
        </div>
      </div>

      <div className="login-side">
        <form className="login-card elevated" onSubmit={handleLogin}>
          <span className="eyebrow">WELCOME BACK</span>

          <h2>Sign in to your account</h2>

          <p className="muted">
            Enter your credentials to continue.
          </p>

          {error && (
            <div className="alert error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <label className="form-field">
            <span>Email address</span>

            <div className="input-with-icon">
              <Mail size={16} className="field-icon" />
              <input
                type="email"
                required
                value={loginData.email}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField("idle")}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    email: e.target.value
                  })
                }
                placeholder="you@example.com"
              />
            </div>
          </label>

          <label className="form-field" style={{ marginTop: "16px" }}>
            <span>Password</span>

            <div className="input-with-icon">
              <Lock size={16} className="field-icon" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={loginData.password}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField("idle")}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    password: e.target.value
                  })
                }
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="password-toggle"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button
            className="primary-button full-button login-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loader small-loader" />
                Signing in…
              </>
            ) : (
              <>
                Sign in to Workspace
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <div className="login-footer">
            <ShieldCheck size={14} />
            <span>Protected academic submission portal</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;