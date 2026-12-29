import { useState } from "react";
import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { getPasswordAssessment } from "../utils/passwordValidation.js";

export function Brand({ small = false }) {
  return <span className={`brand-mark ${small ? "brand-small" : ""}`}><span className="brand-symbol"><span /></span><span>Authentication<span className="brand-period">.</span></span></span>;
}

export function PrimaryButton({ children, loading = false, variant = "primary", className = "", ...props }) {
  return <button className={`button button-${variant} ${className}`} disabled={loading || props.disabled} {...props}>
    {loading && <LoaderCircle className="spin" size={17} />}{children}
  </button>;
}

export function InputField({ label, hint, error, className = "", ...props }) {
  return <label className={`field ${className}`}>
    <span className="field-label">{label}</span>
    <input className={`text-input ${error ? "input-error" : ""}`} aria-invalid={Boolean(error)} {...props} />
    {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
  </label>;
}

export function PasswordInput({ label = "Password", error, hint, ...props }) {
  const [visible, setVisible] = useState(false);
  return <label className="field">
    <span className="field-label">{label}</span>
    <span className={`password-wrap ${error ? "input-error" : ""}`}>
      <input className="text-input" type={visible ? "text" : "password"} aria-invalid={Boolean(error)} {...props} />
      <button type="button" className="reveal-button" onClick={() => setVisible((value) => !value)} aria-label={visible ? "Hide password" : "Show password"}>
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </span>
    {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
  </label>;
}

export function ErrorMessage({ children }) { return children ? <div className="form-error" role="alert">{children}</div> : null; }

export function LoadingScreen() {
  return <div className="loading-screen"><span className="loading-orbit" /><span>Restoring your session…</span></div>;
}

export function PasswordStrength({ password, error }) {
  const assessment = getPasswordAssessment(password);
  const strengthLabel = password ? assessment.strength : "Not set";
  const level = password ? assessment.strength.toLowerCase() : "empty";
  return <section className="password-strength" aria-label="Password requirements">
    <div className="strength-heading"><span>Password strength</span><strong className={`strength-label strength-${level}`}>{strengthLabel}</strong></div>
    <div className={`strength-meter strength-meter-${level}`} role="progressbar" aria-label="Password strength" aria-valuemin={0} aria-valuemax={5} aria-valuenow={assessment.score} aria-valuetext={`${strengthLabel}, ${assessment.score} of 5 requirements met`}>
      {assessment.requirements.map((requirement) => <span key={requirement.id} className={requirement.met ? "meter-filled" : ""} />)}
    </div>
    <ul className="password-requirements" aria-label="Password requirements checklist" aria-live="polite">
      {assessment.requirements.map((requirement) => <li key={requirement.id} className={requirement.met ? "requirement-met" : ""}>
        <span className="requirement-check" aria-hidden="true">{requirement.met ? <Check size={11} strokeWidth={2.7} /> : null}</span>
        <span>{requirement.label}</span>
      </li>)}
    </ul>
    {error ? <span className="strength-error" role="alert">{error}</span> : null}
  </section>;
}
