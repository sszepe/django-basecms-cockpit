import { useRef, useState } from "react";
import { routes } from "../../routing/routes";
import { useAuth } from "../../auth/AuthContext";

interface TopTab { label: string; route: string; key: string; }
interface SubNavItem { label: string; route: string; key: string; active?: boolean; }
interface NavProps { activeRoute?: string; subNav?: SubNavItem[]; onLogout?: () => void; navTabs?: TopTab[]; }

const BASE_TABS: TopTab[] = [
  { label: "Pages", route: routes.cmsPages, key: "cms-pages" },
  { label: "Navigation", route: routes.cmsNavbar, key: "cms-navbar" },
];

function initialsFromName(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function UserMenu({ onLogout }: { onLogout?: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
  };
  const displayName = user?.username ?? "User";
  const initials = initialsFromName(displayName);
  return (
    <div ref={ref} className="user-menu" onBlur={handleBlur} tabIndex={-1}>
      <button className="user-menu-trigger" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}>
        <span className="user-avatar">{initials}</span>
        <span className="user-name">{displayName}</span>
      </button>
      {open && (
        <div className="user-menu-dropdown" role="menu">
          <div className="user-menu-info">
            <div className="user-menu-name">{displayName}</div>
            <div className="user-menu-role">{user?.is_superuser ? "Administrator" : "Staff user"}</div>
          </div>
          <a href={routes.cmsPages} className="user-menu-item" onClick={() => setOpen(false)}>📝 Pages</a>
          <a href={routes.cmsNavbar} className="user-menu-item" onClick={() => setOpen(false)}>🧭 Navigation</a>
          <a href="/api/docs/" target="_blank" rel="noreferrer" className="user-menu-item" onClick={() => setOpen(false)}>📘 Swagger</a>
          <div className="user-menu-divider" />
          {onLogout && (
            <button className="user-menu-item user-menu-item--danger" onClick={() => { setOpen(false); onLogout(); }}>
              ↩ Sign out
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Nav({ activeRoute, subNav, onLogout, navTabs }: NavProps) {
  const tabs = navTabs ?? BASE_TABS;
  return (
    <nav className="multilevel-nav">
      <div className="nav-top">
        <div className="nav-top-items">
          {tabs.map((tab) => (
            <a key={tab.key} href={tab.route}
              className={"nav-top-tab" + (activeRoute === tab.key ? " nav-top-tab--active" : "")}>
              {tab.label}
            </a>
          ))}
        </div>
        <UserMenu onLogout={onLogout} />
      </div>
      {subNav && subNav.length > 0 && (
        <div className="nav-sub">
          {subNav.map((item) => (
            <a key={item.key} href={item.route}
              className={"nav-sub-item" + (item.active ? " nav-sub-item--active" : "")}>
              {item.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
