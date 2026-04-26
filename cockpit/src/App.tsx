import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { AppLayout } from "./components/layout/AppLayout";
import { LoginPage } from "./pages/LoginPage";
import { CmsPagesPage } from "./pages/CmsPagesPage";
import { CmsPageEditorPage } from "./pages/CmsPageEditorPage";
import { CmsNavbarPage } from "./pages/CmsNavbarPage";
import { routes } from "./routing/routes";

export type PageKey = "cms-pages" | "cms-page-editor" | "cms-navbar";

interface CockpitRoute {
  page: PageKey;
  cmsPageId?: number;
}

function parsePath(pathname: string): CockpitRoute {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/cockpit" || path === "/cockpit/cms-pages") return { page: "cms-pages" };
  if (path === "/cockpit/cms-navbar") return { page: "cms-navbar" };
  if (path.startsWith("/cockpit/cms-pages/")) {
    const segment = path.split("/").pop() ?? "";
    const id = Number(segment);
    return { page: "cms-page-editor", cmsPageId: Number.isFinite(id) && id > 0 ? id : undefined };
  }
  return { page: "cms-pages" };
}

function routeToPath(route: CockpitRoute): string {
  if (route.page === "cms-navbar") return routes.cmsNavbar;
  if (route.page === "cms-page-editor")
    return route.cmsPageId ? routes.cmsPageEditor(route.cmsPageId) : routes.cmsPageNew;
  return routes.cmsPages;
}

function editorSubNav(cmsPageId?: number) {
  if (!cmsPageId) return undefined;
  return [
    { label: "Editor",   route: routes.cmsPageEditor(cmsPageId), key: "editor",   active: true },
    { label: "Versions", route: `${routes.cmsPageEditor(cmsPageId)}?tab=versions`, key: "versions" },
  ];
}

function CockpitRouter({ page, cmsPageId, onNavigate }: {
  page: PageKey; cmsPageId?: number; onNavigate: (r: CockpitRoute) => void;
}) {
  switch (page) {
    case "cms-pages":
      return <CmsPagesPage
        onCreatePage={() => onNavigate({ page: "cms-page-editor" })}
        onEditPage={(id) => onNavigate({ page: "cms-page-editor", cmsPageId: id })}
      />;
    case "cms-page-editor":
      return <CmsPageEditorPage cmsPageId={cmsPageId} onBack={() => onNavigate({ page: "cms-pages" })} />;
    case "cms-navbar":
      return <CmsNavbarPage />;
    default:
      return null;
  }
}

function AppInner() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const [route, setRoute] = useState<CockpitRoute>(() => parsePath(window.location.pathname));

  function navigate(next: CockpitRoute) {
    setRoute(next);
    window.history.pushState({}, "", routeToPath(next));
  }

  useEffect(() => {
    const handler = () => setRoute(parsePath(window.location.pathname));
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);

  if (isLoading) return <div className="loading-screen">Loading…</div>;
  if (!isAuthenticated) return <LoginPage />;

  return (
    <AppLayout
      activeRoute={route.page}
      onLogout={logout}
      subNav={route.page === "cms-page-editor" ? editorSubNav(route.cmsPageId) : undefined}
    >
      <CockpitRouter page={route.page} cmsPageId={route.cmsPageId} onNavigate={navigate} />
    </AppLayout>
  );
}

export default function App() {
  return <AuthProvider><AppInner /></AuthProvider>;
}
