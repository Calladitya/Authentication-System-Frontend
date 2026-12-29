import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorMessage, InputField, PasswordInput, PrimaryButton } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError(""); setNeedsVerification(false);
    if (!email.trim() || !password) return setError("Enter your email and password to continue.");
    setLoading(true);
    try { await login(email.trim(), password); navigate(location.state?.from?.pathname || "/dashboard", { replace: true }); }
    catch (requestError) { setError(getErrorMessage(requestError, "We couldn’t sign you in.")); setNeedsVerification(requestError.response?.status === 403); }
    finally { setLoading(false); }
  }

  return <AuthLayout eyebrow="WELCOME BACK" title="Good to see you." description="Sign in to your Northstar account and pick up where you left off.">
    <form className="auth-form" onSubmit={submit} noValidate>
      <InputField label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
      <PasswordInput label="Password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} />
      <div className="form-row form-row-end"><Link to={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`} className="inline-link">Forgot password?</Link></div>
      <ErrorMessage>{error}</ErrorMessage>
      {needsVerification && <p className="inline-note">Your account needs verification. <Link to={`/verify-email?email=${encodeURIComponent(email)}`}>Enter your code <ArrowRight size={13} /></Link></p>}
      <PrimaryButton type="submit" loading={loading} className="button-wide">Sign in <ArrowRight size={16} /></PrimaryButton>
      <div className="form-secure"><span><Check size={13} /></span> Secure, encrypted sign in</div>
    </form>
    <p className="auth-switch">New to Northstar? <Link to="/register">Create an account <ArrowRight size={14} /></Link></p>
  </AuthLayout>;
}
