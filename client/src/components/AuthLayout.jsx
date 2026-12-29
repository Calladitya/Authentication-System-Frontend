import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { Brand } from "./ui.jsx";

export default function AuthLayout({ children, eyebrow = "YOUR SPACE, SECURED", title, description, aside = "Security that stays out of your way." }) {
  return <main className="auth-shell">
    <section className="auth-aside"><Link to="/" className="auth-brand"><Brand /></Link>
      <div className="auth-aside-content"><span className="eyebrow"><Sparkles size={14} /> Built for clarity</span><h2>{aside}</h2><p>One secure place to sign in, manage your account, and stay in control.</p>
        <div className="auth-proof"><span className="proof-icon"><ShieldCheck size={19} /></span><span><strong>Security by default</strong><small>Encrypted credentials · verified access</small></span><span className="proof-dot" /></div>
      </div>
      <span className="auth-aside-foot">A calmer way to manage access.</span>
      <div className="aside-glow" />
    </section>
    <section className="auth-main"><Link to="/" className="back-home"><ArrowLeft size={15} /> Back to home</Link>
      <div className="auth-card"><div className="auth-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{children}</div>
      <div className="auth-legal">Protected by Authentication security <span>·</span> <Link to="/">Privacy-first by design</Link></div>
    </section>
  </main>;
}
