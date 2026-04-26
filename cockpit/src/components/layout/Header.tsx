import { cmsTheme } from "../../theme/cmsTheme";
interface HeaderProps { appName?: string; }
export function Header({ appName }: HeaderProps) {
  const title = appName ?? cmsTheme.appName;
  return (
    <header className="app-header">
      <div className="header-title">
        <h1>{title}</h1>
        <div className="header-sub">
          {cmsTheme.appSubtitle}
          {cmsTheme.learnMoreUrl ? <> {" "}<a href={cmsTheme.learnMoreUrl} target="_blank" rel="noopener noreferrer">Learn more</a></> : null}
        </div>
      </div>
      <div className="header-meta">API: {import.meta.env.VITE_API_BASE_URL || "(same origin)"}</div>
    </header>
  );
}
