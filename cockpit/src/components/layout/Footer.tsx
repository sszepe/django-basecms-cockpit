import { cmsTheme } from "../../theme/cmsTheme";
export function Footer() {
  return (
    <footer className="app-footer">
      <span>{cmsTheme.footerText}</span>
      <span className="footer-links">
        {(cmsTheme.footerLinks ?? []).map((link, i) => (
          <a key={`${link.href}-${i}`} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
        ))}
      </span>
    </footer>
  );
}
