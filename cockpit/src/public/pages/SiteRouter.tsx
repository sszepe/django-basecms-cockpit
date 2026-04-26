import { useEffect, useState } from "react";
import { CmsPageView } from "./CmsPageView";

interface SiteRouterProps { languages: string[]; defaultLanguage?: string; }
interface RouteState { lang: string; slug: string; }

function parsePath(path: string, languages: string[], defaultLang: string): RouteState {
  const clean = path.replace(/\/+$/, "").replace(/^\/+/, "");
  const parts = clean.split("/");
  const lang = languages.includes(parts[0]) ? parts[0] : defaultLang;
  const slug = parts[1] || "index";
  return { lang, slug };
}

export function SiteRouter({ languages, defaultLanguage = "en" }: SiteRouterProps) {
  const [route, setRoute] = useState<RouteState>(() =>
    parsePath(window.location.pathname, languages, defaultLanguage)
  );

  useEffect(() => {
    const handler = () => setRoute(parsePath(window.location.pathname, languages, defaultLanguage));
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, [languages, defaultLanguage]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("//") || href.startsWith("#") || href.startsWith("mailto:")) return;
      const parts = href.replace(/^\/|\/$/g, "").split("/");
      if (!languages.includes(parts[0])) return;
      e.preventDefault();
      window.history.pushState({}, "", href);
      setRoute(parsePath(href, languages, defaultLanguage));
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [languages, defaultLanguage]);

  return <CmsPageView lang={route.lang} slug={route.slug} allLanguages={languages} />;
}
