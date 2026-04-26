export interface CmsThemeConfig {
  appName: string; appSubtitle: string; learnMoreUrl?: string;
  accent: string; accentSoft: string; footerText: string;
  footerLinks?: { label: string; href: string }[];
  showDocsLinks?: boolean;
}

export const cmsTheme: CmsThemeConfig = {
  appName: "basecms",
  appSubtitle: "Content management cockpit",
  learnMoreUrl: "",
  accent: "#003b79",
  accentSoft: "#d0e4f7",
  footerText: `© ${new Date().getFullYear()} basecms`,
  footerLinks: [],
  showDocsLinks: true,
};
