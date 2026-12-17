import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  Lock,
  Layers,
  CheckCircle2,
  Clock
} from "lucide-react";
import StudentCharacters from "./components/StudentCharacters";
import "./Login.css";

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
  const [dismissedError, setDismissedError] = useState(false);
  const [faceTouched, setFaceTouched] = useState(false);
  const prevLoadingRef = useRef(loading);
  const faceTouchTimeoutRef = useRef(null);

  useEffect(() => {
    if (prevLoadingRef.current && !loading && error) {
      setFailCount((prev) => prev + 1);
      setDismissedError(false);
    } else if (!prevLoadingRef.current && !loading && error && failCount === 0) {
      setFailCount(1);
      setDismissedError(false);
    }
    prevLoadingRef.current = loading;
  }, [loading, error, failCount]);

  useEffect(() => {
    return () => {
      if (faceTouchTimeoutRef.current) {
        clearTimeout(faceTouchTimeoutRef.current);
      }
    };
  }, []);

  const handleFaceTouch = () => {
    setFaceTouched(true);
    if (faceTouchTimeoutRef.current) {
      clearTimeout(faceTouchTimeoutRef.current);
    }
    faceTouchTimeoutRef.current = setTimeout(() => {
      setFaceTouched(false);
    }, 2500);
  };

  const activeError = error && !dismissedError ? error : "";

  const bubbleMessage = faceTouched
    ? "Don't touch my face!"
    : loading
      ? "Checking your credentials..."
      : activeError
        ? "Oops — check your email or password!"
        : focusedField === "password" && !showPassword
          ? "Don't worry, I'm looking away!"
          : focusedField === "password" && showPassword
            ? "Password visible — peeking!"
            : focusedField === "email"
              ? loginData.email.length > 0
                ? "Looking good!"
                : "Type your university email"
              : "Ready when you are!";

  return (
    <div className="attractive-login-page">
      <div className="attractive-shell">
        {/* Left University Showcase */}
        <div className="attractive-left">
          <div className="stage-arch-backdrop" />

          <div className="attractive-brand">
            <div className="brand-left-group">
              <div className="attractive-brand-badge">
                <Layers size={19} />
              </div>
              <div>
                <span className="attractive-brand-title">SubmitFlow</span>
                <span className="attractive-brand-tag">University Submission System</span>
              </div>
            </div>
          </div>

          <div className="attractive-stage-center">
            <div className={`speech-pill ${activeError || faceTouched ? "is-error" : ""}`}>
              <span className="speech-indicator" />
              <span>{bubbleMessage}</span>
            </div>

            <div className="float-badge float-badge-left">
              <div className="float-icon green">
                <CheckCircle2 size={16} />
              </div>
              <div className="float-badge-text">
                <strong>Instant Check</strong>
                <span>Auto PDF validation</span>
              </div>
            </div>

            <div className="float-badge float-badge-right">
              <div className="float-icon amber">
                <Clock size={16} />
              </div>
              <div className="float-badge-text">
                <strong>Live Deadlines</strong>
                <span>Real-time tracking</span>
              </div>
            </div>

            <StudentCharacters
              hasError={Boolean(activeError)}
              errorTrigger={failCount}
              focusedField={
                focusedField === "password" && showPassword
                  ? "email"
                  : focusedField
              }
              emailLength={loginData.email.length}
              isSubmitting={loading}
              onFaceTouch={handleFaceTouch}
            />
          </div>

          <div className="attractive-left-bottom">
            <p>Submit coursework, track faculty reviews, and manage academic deadlines in one place.</p>
          </div>
        </div>

        {/* Right University Sign-In Form */}
        <div className="attractive-right">
          <form
            className="attractive-form"
            onSubmit={(e) => {
              setDismissedError(false);
              handleLogin(e);
            }}
          >
            <div className="attractive-form-header">
              <span className="welcome-pill">Student &amp; Faculty Login</span>
              <h2>Welcome back</h2>
              <p>Sign in with your university credentials to access your academic workspace.</p>
            </div>

            {activeError && (
              <div className="attractive-error">
                <AlertCircle size={16} />
                <span>{activeError}</span>
              </div>
            )}

            <div className="attractive-field">
              <label htmlFor="login-email">University Email</label>
              <div className="attractive-input-box">
                <Mail size={16} className="attractive-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginData.email}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField("idle")}
                  onChange={(e) => {
                    setDismissedError(true);
                    setLoginData({
                      ...loginData,
                      email: e.target.value
                    });
                  }}
                  placeholder="name@university.edu"
                />
              </div>
            </div>

            <div className="attractive-field">
              <label htmlFor="login-password">Password</label>
              <div className="attractive-input-box">
                <Lock size={16} className="attractive-input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={loginData.password}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField("idle")}
                  onChange={(e) => {
                    setDismissedError(true);
                    setLoginData({
                      ...loginData,
                      password: e.target.value
                    });
                  }}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="attractive-eye-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="attractive-submit-btn"
              disabled={loading}
            >
              <span>{loading ? "Signing in..." : "Sign in to Workspace"}</span>
              {!loading && <ArrowRight size={17} />}
            </button>

            <div className="attractive-divider">
              <span>Official University Academic Portal</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;