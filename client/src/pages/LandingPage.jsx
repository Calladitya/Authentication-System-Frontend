import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Fingerprint, LockKeyhole, MailCheck, ShieldCheck, Sparkles, Unplug } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar, { Footer } from "../components/Navbar.jsx";
import { PrimaryButton } from "../components/ui.jsx";

const rise = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: .58, ease: [.22, 1, .36, 1] } } };

export default function LandingPage() {
  return <div className="landing-page"><Navbar />
    <main>
      <section className="hero shell">
        <motion.div className="hero-copy" initial="hidden" animate="visible" variants={rise}>
          <span className="eyebrow"><span className="eyebrow-dot" /> Identity, made clear</span>
          <h1>Access that feels<br /><span>effortless.</span></h1>
          <p className="hero-description">A quieter, more thoughtful way to sign in and stay in control of your account. Security is built in, so you can focus on what’s next.</p>
          <div className="hero-actions"><Link to="/register"><PrimaryButton>Create your account <ArrowUpRight size={16} /></PrimaryButton></Link><Link to="/login" className="text-link">Already a member? <span>Sign in <ArrowRight size={15} /></span></Link></div>
          <div className="hero-trust"><div className="trust-icons"><span><LockKeyhole size={14} /></span><span><BadgeCheck size={14} /></span><span><Fingerprint size={14} /></span></div><p>Private by design <i /> Protected by default</p></div>
        </motion.div>
        <motion.div className="hero-art" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .8, delay: .13 }} aria-label="Illustration of a secure access portal">
          <div className="art-grid" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="portal-card glass-card"><div className="portal-head"><span className="mini-brand"><span className="brand-symbol"><span /></span> northstar</span><span className="portal-menu">•••</span></div>
            <div className="portal-lock"><div className="lock-halo"><LockKeyhole size={24} /></div><span className="ring ring-a" /><span className="ring ring-b" /></div>
            <div className="portal-center"><span className="status-pill"><span /> SECURE SESSION</span><strong>Your access,<br />in good hands.</strong><small>Verified identity · Protected session</small></div>
            <div className="portal-bottom"><span><ShieldCheck size={14} /> Encryption active</span><span className="portal-line" /></div>
          </div>
          <div className="float-chip chip-top"><span className="chip-check"><MailCheck size={14} /></span><span><small>IDENTITY</small><strong>Verified securely</strong></span></div>
          <div className="float-chip chip-bottom"><span className="activity-pulse" /><span><small>SESSION</small><strong>Protected and private</strong></span></div>
          <div className="art-caption"><span>01 / 03</span><span>Thoughtful access, by design</span><ArrowDown size={14} /></div>
        </motion.div>
        <a href="#features" className="hero-scroll" aria-label="Scroll to features"><span /> Scroll to explore</a>
      </section>
      <section id="features" className="features-section"><div className="shell"><div className="section-heading"><span className="eyebrow">THE NORTHSTAR STANDARD</span><h2>Everything you need.<br /><span>Nothing in your way.</span></h2><p>Core identity essentials, thoughtfully connected into one simple experience.</p></div>
        <div className="feature-grid">
          <article className="feature-card"><div className="feature-icon violet"><LockKeyhole size={20} /></div><span className="feature-index">01 — AUTHENTICATION</span><h3>Sign in with confidence</h3><p>Secure password verification and short-lived access tokens protect every session.</p><span className="feature-foot"><span className="feature-dash" /> JWT access control</span></article>
          <article className="feature-card"><div className="feature-icon blue"><MailCheck size={20} /></div><span className="feature-index">02 — VERIFICATION</span><h3>Know it’s really you</h3><p>Email verification adds a clear, dependable step when you first create your account.</p><span className="feature-foot"><span className="feature-dash" /> Email confirmation</span></article>
          <article className="feature-card"><div className="feature-icon teal"><ShieldCheck size={20} /></div><span className="feature-index">03 — CONTINUITY</span><h3>Stay securely signed in</h3><p>Refresh sessions keep your account available while private cookies protect renewal.</p><span className="feature-foot"><span className="feature-dash" /> HTTP-only sessions</span></article>
        </div>
      </div></section>
      <section id="security" className="security-section"><div className="shell security-layout"><div className="security-visual"><div className="security-backdrop" /><div className="security-core"><div className="security-cross">✳</div><span>IDENTITY LAYER</span></div><div className="security-orbit-label label-one"><LockKeyhole size={15} /> Passwords hashed</div><div className="security-orbit-label label-two"><ShieldCheck size={15} /> Sessions protected</div><div className="security-orbit-label label-three"><Unplug size={15} /> Tokens stay private</div></div>
          <div className="security-copy"><span className="eyebrow"><Sparkles size={14} /> A better foundation</span><h2>Security should feel<br /><span>like peace of mind.</span></h2><p>Strong safeguards work quietly behind every interaction. Your password is hashed before it is stored, refresh tokens stay in HTTP-only cookies, and reset links expire after use.</p><div className="security-points"><div><span><ShieldCheck size={17} /></span><p><strong>Protected credentials</strong><small>Passwords are never returned by the API.</small></p></div><div><span><LockKeyhole size={17} /></span><p><strong>Private session renewal</strong><small>Refresh tokens are kept away from browser scripts.</small></p></div></div><Link to="/register" className="security-link">Start with a secure account <ArrowRight size={16} /></Link></div>
        </div></section>
      <section className="cta-section"><div className="shell cta-panel"><div className="cta-glow" /><span className="eyebrow">A GOOD PLACE TO BEGIN</span><h2>Your next chapter<br />starts with a <span>secure sign in.</span></h2><Link to="/register"><PrimaryButton>Create your account <ArrowUpRight size={16} /></PrimaryButton></Link><div className="cta-mark">N<span>.</span></div></div></section>
    </main><Footer />
  </div>;
}
