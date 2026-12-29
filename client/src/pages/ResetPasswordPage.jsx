import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorMessage, PasswordInput, PrimaryButton } from "../components/ui.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { getPasswordAssessment } from "../utils/passwordValidation.js";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError("");
    if (!token) return setError("This reset link is missing its token. Request a new one.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (!getPasswordAssessment(password).valid) return setError("Password must include at least 8 characters, uppercase and lowercase letters, a number, and a special character.");
    setLoading(true);
    try { await api.post("/auth/reset-password", { token, password, confirmPassword }); setDone(true); }
    catch (requestError) { setError(getErrorMessage(requestError, "We couldn’t reset your password.")); }
    finally { setLoading(false); }
  }

  return <AuthLayout eyebrow="ACCOUNT RECOVERY" title={done ? "You’re all set." : "Choose a new password."} description={done ? "Your password has been updated. Sign in with your new details." : "Make it strong and unique to keep your account protected."} aside="A secure reset. A fresh start.">
    {done ? <div className="success-panel"><div className="success-icon"><CheckCircle2 size={22} /></div><strong>Password updated</strong><p>For your security, your existing sessions have been signed out.</p><Link to="/login" className="inline-link">Go to sign in <ArrowRight size={14} /></Link></div> : <form className="auth-form" onSubmit={submit} noValidate>
      <PasswordInput label="New password" autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} hint="Include uppercase, lowercase, a number and a symbol." />
      <PasswordInput label="Confirm new password" autoComplete="new-password" placeholder="Enter it once more" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
      <ErrorMessage>{error}</ErrorMessage>
      <PrimaryButton type="submit" loading={loading} className="button-wide">Update password <ArrowRight size={16} /></PrimaryButton>
    </form>}
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </AuthLayout>;
}
