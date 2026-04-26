import { usePublicNavbarQuery } from "../../hooks/usePublicQueries";
import { SiteNavbar } from "./SiteNavbar";
import { cmsTheme } from "../../../theme/cmsTheme";

interface Props {
  children: React.ReactNode; currentLanguage: string;
  currentSlug: string; allLanguages: string[];
}

export function SiteLayout({ children, currentLanguage, currentSlug, allLanguages }: Props) {
  const { data: navbar } = usePublicNavbarQuery(currentLanguage);
  const otherLanguages = allLanguages.filter((l) => l !== currentLanguage);
  return (
    <div className="site-shell">
      <SiteNavbar items={navbar?.items ?? []} currentLanguage={currentLanguage}
        currentSlug={currentSlug} availableLanguages={otherLanguages} siteName={cmsTheme.appName} />
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>{cmsTheme.footerText}</span>
          {(cmsTheme.footerLinks ?? []).map((link, i) => (
            <a key={i} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}
