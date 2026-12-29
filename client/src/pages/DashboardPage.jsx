import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, CircleHelp, Clock3, Fingerprint, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function DashboardPage() {
  const { user } = useAuth();
  const greetingName = (user?.name || user?.username || "there").split(" ")[0];
  return <motion.div className="dashboard-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .38 }}>
    <div className="dashboard-welcome"><div><span className="eyebrow"><span className="eyebrow-dot" /> YOUR NORTHSTAR</span><h1>Welcome back, <span>{greetingName}.</span></h1><p>Your account is ready when you are. Here’s a clear view of your identity and security.</p></div><div className="welcome-art"><div className="welcome-art-orbit" /><div className="welcome-art-core"><ShieldCheck size={24} /></div><span>YOU’RE IN CONTROL</span></div></div>
    <div className="account-overview-head"><div><h2>Account overview</h2><p>The essentials, all in one place.</p></div><span className="updated-label"><span /> Live account status</span></div>
    <div className="overview-grid">
      <article className="overview-card identity-card"><div className="overview-card-top"><span className="overview-icon purple"><Fingerprint size={18} /></span><span className="card-kicker">IDENTITY</span><span className="card-corner"><ArrowUpRight size={15} /></span></div><h3>{user?.name || user?.username}</h3><p>Your Northstar profile</p><div className="identity-divider" /><div className="identity-email"><Mail size={15} /><span>{user?.email}</span></div></article>
      <article className="overview-card"><div className="overview-card-top"><span className="overview-icon green"><ShieldCheck size={18} /></span><span className="card-kicker">VERIFICATION</span></div><h3>{user?.verified ? "Verified" : "Pending"}</h3><p>{user?.verified ? "Your email address is confirmed." : "Confirm your email to secure access."}</p><span className={`overview-status ${user?.verified ? "" : "overview-warn"}`}><span />{user?.verified ? "Account confirmed" : "Verification needed"}</span></article>
      <article className="overview-card"><div className="overview-card-top"><span className="overview-icon blue"><LockKeyhole size={18} /></span><span className="card-kicker">SESSION</span></div><h3>Protected</h3><p>Refresh credentials stay in a private browser cookie.</p><span className="overview-status"><span />Session active</span></article>
    </div>
    <div className="dashboard-lower-grid"><section className="next-step-card"><div className="next-step-copy"><span className="eyebrow"><Sparkles size={13} /> KEEP IT SIMPLE</span><h2>Your account, <span>your way.</span></h2><p>Review the details tied to your account and see how your sign-in stays protected.</p><Link to="/dashboard/account" className="button button-secondary">Manage account <ArrowRight size={15} /></Link></div><div className="next-step-visual"><div className="step-visual-halo" /><div className="step-visual-icon"><Check size={22} /></div><span>ACCOUNT<br />IN GOOD HANDS</span></div></section>
      <aside className="security-summary"><div className="summary-heading"><span className="overview-icon green"><ShieldCheck size={18} /></span><span><strong>Security snapshot</strong><small>Your current safeguards</small></span></div><div className="summary-row"><span>Password protection</span><strong><Check size={14} /> Enabled</strong></div><div className="summary-row"><span>Session renewal</span><strong><Check size={14} /> Active</strong></div><div className="summary-row"><span>Recent activity</span><strong className="summary-unavailable"><CircleHelp size={14} /> Not available</strong></div><Link to="/dashboard/account" className="summary-link">Account security details <ArrowRight size={14} /></Link></aside></div>
    <div className="dashboard-footnote"><Clock3 size={14} /><span>Session renews automatically while your refresh cookie remains valid.</span></div>
  </motion.div>;
}
