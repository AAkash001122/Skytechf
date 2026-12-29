import { useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Briefcase,
  ExternalLink,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Music,
  Palette,
  X,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { useNotifications } from "./NotificationsContext";
import { excludeThisBrowser } from "../analytics/track";
import { platforms } from "../config/workLinks";
import { timeAgo } from "./ui";
import Logo from "../components/Logo";
import { CircuitBackdrop } from "../components/welcome/WelcomeIntro";
import BinaryRain from "../components/welcome/BinaryRain";
import { CloudDiagram } from "../components/SectionBackdrop";

/** Static navy backdrop with a faint grid, blue glow and slow circuit pulses. No blur filters, so nothing flashes on navigation. */
function AdminBackdrop() {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(
    () => window.matchMedia("(min-width: 1024px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 45% at 75% 0%, color-mix(in srgb, var(--color-blue) 16%, transparent), transparent 70%), radial-gradient(40% 40% at 0% 100%, color-mix(in srgb, var(--color-blue) 9%, transparent), transparent 70%)",
        }}
      />
      <div className="grid-fade absolute inset-0 opacity-[0.18]" />
      <CircuitBackdrop className="opacity-[0.07]" />
      {wide && (
        <>
          {!reduce && (
            <div
              className="absolute inset-y-0 right-0 w-1/4 opacity-[0.16]"
              style={{
                maskImage: "linear-gradient(to left, #000, transparent)",
                WebkitMaskImage: "linear-gradient(to left, #000, transparent)",
              }}
            >
              <BinaryRain
                density={0.2}
                blueRatio={0.6}
                className="opacity-100"
              />
            </div>
          )}
          <CloudDiagram
            idp="adm"
            animateMotion={!reduce}
            className="bottom-16 right-8 hidden w-96 opacity-[0.10] 2xl:block"
          />
        </>
      )}
    </div>
  );
}

const navGroups = [
  {
    title: "Manage",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      {
        to: "/admin/messages",
        label: "Contact messages",
        icon: Inbox,
        badge: true,
      },
      { to: "/admin/activity", label: "Visitor activity", icon: Activity, live: true },
    ],
  },
  {
    title: "My work",
    items: [
      { to: "/admin/work", label: "Work Hub", icon: Briefcase, work: true },
      // These open the platform itself in a new tab.
      ...platforms.map((p) => ({ href: p.url, label: p.name, brand: p.icon, id: p.id })),
    ],
  },
  {
    title: "Settings",
    items: [
      { to: "/admin/colors", label: "Change color", icon: Palette },
      { to: "/admin/audio", label: "Music Management", icon: Music },
      {
        to: "/admin/change-password",
        label: "Change password",
        icon: KeyRound,
      },
    ],
  },
];

// The only place the welcome message is shown. Edit here to change it.
const WELCOME_TEXT = "Welcome to Admin Panel, Mr. Akash Singh";

/**
 * Shows the welcome text ONCE at a time: it enters from the right edge of the bar, crosses it right to left,
 * leaves on the left, then the loop starts again. Hover pauses it. With reduced motion it stays still and truncates.
 */
function WelcomeMarquee() {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3" role="marquee" aria-label={WELCOME_TEXT}>
      <span aria-hidden="true" className="shrink-0 font-mono text-sm text-success drop-shadow-[0_0_6px_rgba(52,211,153,0.7)]">&gt;_</span>
      <div
        className="marquee-viewport relative h-6 min-w-0 flex-1 overflow-hidden"
        style={{ maskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)' }}
      >
        <span className="nav-marquee absolute inset-y-0 left-full flex items-center whitespace-nowrap">
          <span className="neon-text font-mono text-xs font-semibold uppercase tracking-[0.1em] sm:text-sm">{WELCOME_TEXT}</span>
        </span>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }) {
  const { unread, online, workUnread } = useNotifications();
  const workTotal = workUnread.upwork + workUnread.indeed + workUnread.github;
  const { admin } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-2 pt-5">
        <Logo sizeClass="h-11" />
      </div>
      <nav aria-label="Admin" className="flex-1 px-3">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-widest text-muted/80">
              <span aria-hidden="true" className="text-success/70">
                /{" "}
              </span>
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map(({ to, href, label, icon: Icon, brand, badge, live, id, work }) => href ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-all duration-200 hover:translate-x-0.5 hover:bg-white/5 hover:text-ink"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={brand.path} /></svg>
                  <span className="flex-1">{label}</span>
                  {workUnread[id] > 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-bg">{workUnread[id]}</span>
                  )}
                  <ArrowUpRight size={14} aria-hidden="true" className="opacity-50 group-hover:opacity-100" />
                </a>
              ) : (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-primary/10 text-primary shadow-[inset_2px_0_0_var(--color-primary),0_0_24px_-10px_var(--color-primary)]"
                        : "text-muted hover:translate-x-0.5 hover:bg-white/5 hover:text-ink"
                    }`
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {work && workTotal > 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-bg">{workTotal}</span>
                  )}
                  {live && online > 0 && (
                    <span className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                      {online} online
                    </span>
                  )}
                  {badge && unread > 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-bg">
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="mx-3 mb-2 flex items-center gap-3 rounded-2xl border border-line bg-white/3 p-3">
        <span
          aria-hidden="true"
          className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-blue-400 text-sm font-bold text-white shadow-[0_0_18px_-4px_var(--color-blue)]"
        >
          {(admin?.email ?? "A")[0].toUpperCase()}
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#0A1122] bg-success" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">
            {admin?.email}
          </span>
          <span className="block text-xs text-muted">Administrator</span>
        </span>
      </div>
      <div className="p-3 pt-1">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-white/5 hover:text-ink"
        >
          <ExternalLink size={18} aria-hidden="true" /> View website
        </Link>
      </div>
    </div>
  );
}

/** Single bell used by both the navbar and the footer; both read the same NotificationsContext. */
function NotificationBell({ up = false }) {
  const { unread, items } = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        className="relative rounded-xl border border-line p-2.5 text-ink/90 transition-all hover:border-accent/60 hover:bg-white/5"
        data-notification-bell={up ? "footer" : "navbar"}
      >
        <Bell size={18} aria-hidden="true" />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              key={unread}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold leading-5 text-bg"
            >
              {unread > 99 ? "99+" : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: up ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: up ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={`absolute right-0 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/50 ${up ? "bottom-full mb-2 origin-bottom-right" : "mt-2 origin-top-right"}`}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-semibold">New contact messages</p>
              <span className="text-xs text-muted">{unread} unread</span>
            </div>
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted">
                You are all caught up.
              </p>
            ) : (
              <ul className="max-h-96 divide-y divide-line overflow-y-auto">
                {items.map((n) => (
                  <li key={n._id}>
                    <button
                      type="button"
                      onClick={() => go(`/admin/messages/${n._id}`)}
                      className="block w-full px-4 py-3 text-left transition-colors hover:bg-white/5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="size-2 shrink-0 rounded-full bg-primary" />
                          <span className="truncate text-sm font-semibold">
                            {n.name}
                          </span>
                        </span>
                        <span className="shrink-0 text-[11px] text-muted">
                          {timeAgo(n.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate pl-4 text-xs text-primary-text">
                        {n.email}
                      </p>
                      <p className="mt-1 line-clamp-2 pl-4 text-xs text-muted">
                        &ldquo;{n.preview}&rdquo;
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => go("/admin/messages")}
              className="w-full border-t border-line px-4 py-3 text-center text-sm font-medium text-primary transition-colors hover:bg-white/5"
            >
              View all messages
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AdminFooter() {
  const { unread } = useNotifications();
  return (
    <footer className="mt-auto border-t border-line bg-surface/40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <p className="text-xs text-muted">
          &copy; {new Date().getFullYear()} SkyTech Admin Panel
        </p>
        <div className="flex items-center gap-4">
          <Link
            to="/admin/messages"
            className="text-xs text-muted transition-colors hover:text-ink"
          >
            {unread > 0
              ? `${unread} unread message${unread === 1 ? "" : "s"}`
              : "No new messages"}
          </Link>
        </div>
      </div>
    </footer>
  );
}

function Toast() {
  const { toast, dismissToast, visitAlert, dismissVisit } = useNotifications();
  const navigate = useNavigate();
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 w-[min(22rem,calc(100vw-2rem))]"
      aria-live="polite"
    >
      <AnimatePresence>
        {visitAlert && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="pointer-events-auto mb-3 flex items-start gap-3 rounded-2xl border border-success/40 bg-surface p-4 shadow-2xl shadow-black/50"
          >
            <span className="mt-0.5 rounded-lg bg-success/10 p-2 text-success">
              <Activity size={16} aria-hidden="true" />
            </span>
            <button
              type="button"
              className="min-w-0 flex-1 text-left"
              onClick={() => {
                dismissVisit();
                navigate(visitAlert.to ?? "/admin/activity");
              }}
            >
              <p className="text-sm font-semibold">{visitAlert.title}</p>
              <p className="text-xs text-muted">{visitAlert.text}</p>
            </button>
            <button type="button" onClick={dismissVisit} aria-label="Dismiss" className="text-muted hover:text-ink">
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="pointer-events-auto rounded-2xl border border-accent/50 bg-surface p-4 shadow-2xl shadow-black/50"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-lg bg-primary/15 p-2 text-primary">
                <Bell size={16} aria-hidden="true" />
              </span>
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => {
                  dismissToast();
                  navigate(`/admin/messages/${toast._id}`);
                }}
              >
                <p className="text-sm font-semibold">New contact message</p>
                <p className="truncate text-sm">{toast.name}</p>
                <p className="truncate text-xs text-primary-text">
                  {toast.email}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-muted">
                  &ldquo;{toast.preview}&rdquo;
                </p>
              </button>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss"
                className="text-muted hover:text-ink"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Shell() {
  const { admin, logout } = useAuth();
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    setDrawer(false);
  }, [pathname]);

  return (
    <div className="relative min-h-screen bg-bg">
      <AdminBackdrop />
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 overflow-y-auto border-r border-line bg-[#0A1122] lg:block admin-side">
        <Sidebar />
      </aside>

      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72 border-r border-line bg-surface admin-side"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <Sidebar onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg/95 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="shrink-0 rounded-xl border border-line p-2.5 hover:bg-white/5 lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
          <WelcomeMarquee />
          <div className="flex shrink-0 items-center gap-3">
            <NotificationBell />
            <span className="hidden max-w-[14rem] truncate text-sm text-muted md:inline">
              {admin.email}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl border border-line px-3.5 py-2.5 text-sm font-medium transition-all hover:border-accent/60 hover:bg-white/5"
            >
              <LogOut size={16} aria-hidden="true" />{" "}
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>
        <main className="admin-main mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <Outlet />
          </motion.div>
        </main>
        <AdminFooter />
      </div>
      <Toast />
    </div>
  );
}

/** Guards every /admin page except login. */
export default function AdminLayout() {
  const { admin, checking } = useAuth();
  const location = useLocation();

  useEffect(() => {
    document.title = "Admin | SkyTech";
    excludeThisBrowser();
    let meta = document.head.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
  }, []);

  if (checking) return <div className="min-h-screen" aria-busy="true" />;
  if (!admin)
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  return <Shell />;
}
