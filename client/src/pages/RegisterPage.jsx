import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import AuthLayout from "../components/AuthLayout.jsx";
import { ErrorMessage, InputField, PasswordInput, PasswordStrength, PrimaryButton } from "../components/ui.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { getPasswordAssessment } from "../utils/passwordValidation.js";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const passwordAssessment = getPasswordAssessment(form.password);

  function update(key) {
    return (event) => {
      const value = event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
      setTouched((current) => ({ ...current, [key]: true }));
      setServerError("");
    };
  }

  function touch(key) {
    setTouched((current) => ({ ...current, [key]: true }));
  }

  const nameError = (touched.name || submitted) && !form.name.trim() ? "Enter your full name." : "";
  const emailError = (touched.email || submitted)
    ? !form.email.trim() ? "Enter your email address." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? "Enter a valid email address." : ""
    : "";
  const passwordError = submitted && !passwordAssessment.valid ? "Password must meet all five requirements above." : "";
  const confirmPasswordError = form.confirmPassword
    ? form.confirmPassword !== form.password ? "Passwords do not match." : ""
    : (touched.confirmPassword || submitted) ? "Confirm your password." : "";

  async function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    setServerError("");

    const valid = Boolean(form.name.trim())
      && Boolean(form.email.trim())
      && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      && passwordAssessment.valid
      && Boolean(form.confirmPassword)
      && form.password === form.confirmPassword;
    if (!valid) return;

    setLoading(true);
    try {
      await api.post("/auth/register", {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      navigate(`/verify-email?email=${encodeURIComponent(form.email.trim())}`, { state: { justRegistered: true } });
    } catch (requestError) {
      setServerError(getErrorMessage(requestError, "We couldn’t create your account."));
    } finally {
      setLoading(false);
    }
  }

  return <AuthLayout eyebrow="A FRESH START" title="Create your space." description="One small step to a more thoughtful way to manage your access." aside="Your account starts here.">
    <form className="auth-form auth-form-compact" onSubmit={submit} noValidate>
      <InputField label="Full name" autoComplete="name" placeholder="How should we address you?" value={form.name} onChange={update("name")} onBlur={() => touch("name")} error={nameError} />
      <InputField label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update("email")} onBlur={() => touch("email")} error={emailError} />
      <PasswordInput label="Create password" autoComplete="new-password" placeholder="Make it strong" value={form.password} onChange={update("password")} />
      <PasswordStrength password={form.password} error={passwordError} />
      <PasswordInput label="Confirm password" autoComplete="new-password" placeholder="Enter it once more" value={form.confirmPassword} onChange={update("confirmPassword")} onBlur={() => touch("confirmPassword")} error={confirmPasswordError} />
      <ErrorMessage>{serverError}</ErrorMessage>
      <PrimaryButton type="submit" loading={loading} className="button-wide">Create account <ArrowRight size={16} /></PrimaryButton>
      <p className="terms-note"><Check size={13} /> By continuing, you agree to keep your account details secure.</p>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Sign in <ArrowRight size={14} /></Link></p>
  </AuthLayout>;
}
