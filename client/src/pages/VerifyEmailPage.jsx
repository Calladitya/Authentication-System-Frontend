import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorMessage, InputField, PrimaryButton } from "../components/ui.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [email, setEmail] = useState(params.get("email") || "");
  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(300);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function submit(event) {
    event.preventDefault(); setError("");
    if (!email.trim() || !/^\d{6}$/.test(otp)) return setError("Enter your email and the six-digit code from your message.");
    setLoading(true);
    try { const { data } = await api.post("/auth/verify-email", { email: email.trim(), otp }); notify(data.message || "Email verified successfully."); navigate("/login", { replace: true, state: { email } }); }
    catch (requestError) { setError(getErrorMessage(requestError, "We couldn’t verify that code.")); }
    finally { setLoading(false); }
  }

  return <AuthLayout eyebrow="ONE LAST CHECK" title="Check your inbox." description="Enter the six-digit code we sent to your email address." aside="A quick check. Then you’re in.">
    <div className="verify-emblem"><MailCheck size={23} /><span /></div>
    <form className="auth-form" onSubmit={submit} noValidate>
      <InputField label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
      <label className="field"><span className="field-label">Verification code</span><input className="text-input otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} placeholder="000000" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} /><span className={`field-hint ${seconds === 0 ? "field-expired" : ""}`}>{seconds ? `Code expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : "This code may have expired. Return to sign up for a new code."}</span></label>
      <ErrorMessage>{error}</ErrorMessage>
      <PrimaryButton type="submit" loading={loading} className="button-wide">Verify email <ArrowRight size={16} /></PrimaryButton>
      <p className="verify-help">Didn’t receive the email? Check your spam folder. The backend doesn’t currently offer code resending.</p>
    </form>
    <p className="auth-switch"><Link to="/register"><ArrowLeft size={14} /> Back to create an account</Link></p>
  </AuthLayout>;
}
