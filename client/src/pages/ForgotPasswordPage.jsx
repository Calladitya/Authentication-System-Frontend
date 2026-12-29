import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorMessage, InputField, PrimaryButton } from "../components/ui.jsx";
import { api, getErrorMessage } from "../services/api.js";

export default function ForgotPasswordPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    setLoading(true);
    try { await api.post("/auth/forgot-password", { email: email.trim() }); setSent(true); }
    catch (requestError) { setError(getErrorMessage(requestError, "We couldn’t send reset instructions.")); }
    finally { setLoading(false); }
  }

  return <AuthLayout eyebrow="ACCOUNT RECOVERY" title={sent ? "Check your inbox." : "Let’s get you back in."} description={sent ? "If an account exists for that email, reset instructions are on the way." : "Enter the email address connected to your account. We’ll send a secure reset link if it’s registered."} aside="Getting back in should feel simple.">
    {sent ? <div className="success-panel"><div className="success-icon"><MailCheck size={22} /></div><strong>Reset instructions requested</strong><p>Check your inbox and spam folder. The reset link expires after 30 minutes and can only be used once.</p><Link to="/login" className="inline-link">Return to sign in <ArrowRight size={14} /></Link></div> : <form className="auth-form" onSubmit={submit} noValidate>
      <InputField label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
      <ErrorMessage>{error}</ErrorMessage>
      <PrimaryButton type="submit" loading={loading} className="button-wide">Send reset link <ArrowRight size={16} /></PrimaryButton>
    </form>}
    <p className="auth-switch"><Link to="/login"><ArrowLeft size={14} /> Back to sign in</Link></p>
  </AuthLayout>;
}
