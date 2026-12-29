import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { ArrowUpRight, Check, ChevronDown, CircleUserRound, Command, LayoutDashboard, LogOut, Menu, Settings2, ShieldCheck, X } from "lucide-react";
import { Brand } from "./ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const items = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/account", label: "Account settings", icon: CircleUserRound },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const initials = (user?.name || user?.username || "N").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  async function signOut() {
    setLoggingOut(true);
    try { await logout(); notify("You’ve signed out securely."); navigate("/login", { replace: true }); }
    catch { notify("Your session was cleared from this device."); navigate("/login", { replace: true }); }
    finally { setLoggingOut(false); }
  }

  return <div className="app-frame">
    <aside className={`dashboard-sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-top"><Link to="/dashboard" onClick={() => setOpen(false)}><Brand /></Link><button className="sidebar-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <div className="workspace-switch"><span className="workspace-icon"><Command size={17} /></span><span><small>WORKSPACE</small><strong>Personal space</strong></span><ChevronDown size={15} /></div>
      <span className="sidebar-label">YOUR SPACE</span>
      <nav className="dashboard-nav" aria-label="Account navigation">{items.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `dashboard-nav-link ${isActive ? "active" : ""}`}><Icon size={17} /><span>{label}</span>{to === "/dashboard/account" && <ArrowUpRight className="nav-arrow" size={13} />}</NavLink>)}</nav>
      <div className="sidebar-security"><div><ShieldCheck size={17} /></div><strong>Security is active</strong><p>Your session is private and protected.</p><span><span /> Session protected</span></div>
      <div className="sidebar-profile"><div className="profile-avatar">{initials}</div><span className="profile-meta"><strong>{user?.name || user?.username}</strong><small>{user?.email}</small></span><button aria-label="Sign out" title="Sign out" disabled={loggingOut} onClick={signOut}><LogOut size={16} /></button></div>
    </aside>
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <div className="dashboard-main"><header className="dashboard-topbar"><button className="dashboard-menu" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><span>/</span><strong>Account</strong></div><div className="topbar-right"><span className={`topbar-status ${user?.verified ? "" : "status-pending"}`}><span />{user?.verified ? "Identity verified" : "Verification pending"}</span><div className="topbar-avatar">{initials}</div></div></header><main className="dashboard-content"><Outlet /></main></div>
  </div>;
}
