import React, { useState } from "react";
import axios from "axios";

const Login = ({ onLoginSuccess }) => {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage]   = useState("");
  const [status, setStatus]     = useState(""); // "success" | "error" | ""
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setStatus("");

    try {
      // FIX: envoyer email+password dans le body (pas en query params)
      // Les query params exposent le mot de passe dans les logs serveur/proxy
      const response = await axios.post(
        `http://localhost:8080/users/login`,
        { email, password }
      );

      const user = response.data;
      console.log("Logged in:", user);

      // FIX: stocker les infos utilisateur pour la session
      localStorage.setItem("user", JSON.stringify(user));

      setStatus("success");
      setMessage(`Welcome back, ${user.firstName ?? ""}!`);

      // FIX: callback pour naviguer après login
      if (typeof onLoginSuccess === "function") onLoginSuccess(user);

    } catch (error) {
      console.error(error);
      const msg =
        error.response?.status === 401 ? "Invalid email or password." :
        error.response?.status === 404 ? "Account not found."          :
        error.response?.data?.message  ?? "Login failed. Please try again.";
      setStatus("error");
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #06060f;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }

        /* ── Ambient mesh background ── */
        .login-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 50% at 20% 20%, rgba(99,102,241,.14) 0%, transparent 60%),
            radial-gradient(ellipse 50% 40% at 80% 80%, rgba(236,72,153,.10) 0%, transparent 60%),
            radial-gradient(ellipse 40% 30% at 50% 50%, rgba(139,92,246,.06) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── Grid overlay ── */
        .login-root::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.015) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
        }

        .login-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 420px;
          margin: 24px;
          background: rgba(15, 15, 26, 0.85);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 24px;
          padding: 48px 40px 40px;
          backdrop-filter: blur(24px);
          box-shadow:
            0 0 0 1px rgba(99,102,241,.08),
            0 32px 64px rgba(0,0,0,.6),
            0 0 80px rgba(99,102,241,.06);
          animation: cardIn .5s cubic-bezier(.16,1,.3,1) both;
        }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(24px) scale(.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);   }
        }

        /* ── Top accent bar ── */
        .login-card::before {
          content: '';
          position: absolute;
          top: 0; left: 20%; right: 20%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(99,102,241,.8), rgba(236,72,153,.6), transparent);
          border-radius: 999px;
        }

        .login-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 32px;
        }

        .login-brand-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 16px rgba(99,102,241,.4);
        }

        .login-brand-icon svg {
          width: 20px;
          height: 20px;
          fill: white;
        }

        .login-brand-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px;
          letter-spacing: 2px;
          color: #f1f5f9;
        }

        .login-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 36px;
          letter-spacing: 2px;
          color: #f1f5f9;
          line-height: 1;
          margin-bottom: 6px;
        }

        .login-sub {
          font-size: 14px;
          color: #475569;
          font-weight: 400;
          margin-bottom: 36px;
        }

        .field-group {
          margin-bottom: 18px;
        }

        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }

        .field-wrap {
          position: relative;
        }

        .field-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #334155;
          display: flex;
          pointer-events: none;
          transition: color .2s;
        }

        .field-wrap:focus-within .field-icon {
          color: #6366f1;
        }

        .field-input {
          width: 100%;
          height: 48px;
          padding: 0 16px 0 42px;
          background: rgba(13,13,20,.8);
          border: 1px solid #1e1e2e;
          border-radius: 12px;
          color: #e2e8f0;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }

        .field-input::placeholder { color: #2d3748; }

        .field-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,.15);
        }

        .field-input.has-toggle { padding-right: 44px; }

        .pwd-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #334155;
          cursor: pointer;
          display: flex;
          padding: 4px;
          border-radius: 6px;
          transition: color .2s;
        }
        .pwd-toggle:hover { color: #818cf8; }

        .login-btn {
          width: 100%;
          height: 50px;
          margin-top: 8px;
          border: none;
          border-radius: 14px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
          background-size: 200% 100%;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 4px 24px rgba(99,102,241,.4);
          transition: transform .15s, box-shadow .15s, background-position .3s;
          letter-spacing: .3px;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(99,102,241,.5);
          background-position: right center;
        }

        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .login-btn:disabled { opacity: .6; cursor: not-allowed; }

        .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin .6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .login-message {
          margin-top: 18px;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          animation: msgIn .25s ease both;
        }
        @keyframes msgIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .login-message.success {
          background: rgba(6,214,160,.1);
          border: 1px solid rgba(6,214,160,.25);
          color: #06d6a0;
        }
        .login-message.error {
          background: rgba(244,63,94,.1);
          border: 1px solid rgba(244,63,94,.25);
          color: #f43f5e;
        }

        .login-footer {
          margin-top: 28px;
          text-align: center;
          font-size: 13px;
          color: #334155;
        }
        .login-footer a {
          color: #818cf8;
          text-decoration: none;
          font-weight: 500;
          transition: color .15s;
        }
        .login-footer a:hover { color: #a5b4fc; }

        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 24px 0;
          color: #1e1e2e;
          font-size: 12px;
        }
        .divider::before, .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #1e1e2e;
        }
      `}</style>

      <div className="login-root">
        <div className="login-card">

          {/* Brand */}
          <div className="login-brand">
            <div className="login-brand-icon">
              <svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            </div>
            <span className="login-brand-name">WORKSPACE</span>
          </div>

          <h1 className="login-title">Welcome Back</h1>
          <p className="login-sub">Sign in to your account to continue</p>

          {/* Form — FIX: onSubmit sur le form, pas sur le bouton */}
          <form onSubmit={handleLogin} noValidate>

            {/* Email */}
            <div className="field-group">
              <label className="field-label" htmlFor="login-email">Email</label>
              <div className="field-wrap">
                <span className="field-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                </span>
                <input
                  id="login-email"
                  className="field-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div className="field-group">
              <label className="field-label" htmlFor="login-password">Password</label>
              <div className="field-wrap">
                <span className="field-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  id="login-password"
                  className={`field-input has-toggle`}
                  type={showPwd ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                />
                {/* FIX: toggle show/hide password */}
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPwd(v => !v)}
                  aria-label={showPwd ? "Hide password" : "Show password"}
                >
                  {showPwd ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Forgot link */}
            <div style={{ textAlign: 'right', marginTop: -8, marginBottom: 24 }}>
              <a href="/forgot-password" style={{ fontSize: 13, color: '#475569', textDecoration: 'none', transition: 'color .15s' }}
                onMouseEnter={e => e.target.style.color = '#818cf8'}
                onMouseLeave={e => e.target.style.color = '#475569'}>
                Forgot password?
              </a>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <><div className="spinner" /> Signing in…</>
              ) : (
                <>
                  Sign In
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>

          </form>

          {/* FIX: message d'erreur avec style conditionnel */}
          {message && (
            <div className={`login-message ${status}`}>
              {status === 'success' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              )}
              {message}
            </div>
          )}

          <div className="divider">or</div>

          <div className="login-footer">
            Don't have an account? <a href="/register">Create one</a>
          </div>

        </div>
      </div>
    </>
  );
};

export default Login;