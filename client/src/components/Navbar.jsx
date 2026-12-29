import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { Brand, PrimaryButton } from "./ui.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="site-nav shell">
      <Link to="/" aria-label="Authentication home"><Brand /></Link>
      <nav className={`nav-links ${open ? "nav-open" : ""}`} aria-label="Main navigation">
        <Link to="/#features" onClick={() => setOpen(false)}>Platform</Link>
        <Link to="/#security" onClick={() => setOpen(false)}>Security</Link>
        <Link to="/login" onClick={() => setOpen(false)}>Sign in</Link>
        <Link to="/register" onClick={() => setOpen(false)} className="nav-mobile-cta"><PrimaryButton>Get started <ArrowUpRight size={15} /></PrimaryButton></Link>
      </nav>
      <div className="nav-actions"><Link to="/login" className="nav-signin">Sign in</Link><Link to="/register"><PrimaryButton>Get started <ArrowUpRight size={15} /></PrimaryButton></Link></div>
      <button className="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer"><div className="shell footer-inner"><Link to="/"><Brand small /></Link><span>Thoughtful identity infrastructure for the next chapter.</span><span className="footer-copy">© {new Date().getFullYear()} Authentication</span></div></footer>;
}
