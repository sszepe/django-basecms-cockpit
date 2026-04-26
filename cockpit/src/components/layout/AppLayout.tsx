import { Header } from "./Header";
import { Footer } from "./Footer";
import Nav from "./Nav";

interface SubNavItem { label: string; route: string; key: string; active?: boolean; }
interface AppLayoutProps {
  children: React.ReactNode; activeRoute?: string; onLogout?: () => void;
  subNav?: SubNavItem[]; navTabs?: { label: string; route: string; key: string }[];
  appName?: string;
}

export function AppLayout({ children, activeRoute, onLogout, subNav, navTabs, appName }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Header appName={appName} />
      <Nav activeRoute={activeRoute} subNav={subNav} onLogout={onLogout} navTabs={navTabs} />
      <main className="app-main">{children}</main>
      <Footer />
    </div>
  );
}
