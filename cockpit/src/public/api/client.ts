import type { PublicNavbar, PublicPage, PublicPageDetail } from "./types";

const BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { credentials: "include" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const publicApi = {
  pages: (language?: string) =>
    get<{ pages: PublicPage[] }>(`/api/public/pages/${language ? `?language=${language}` : ""}`),
  navbar: (language = "en") => get<PublicNavbar>(`/api/public/navbar/?language=${language}`),
  page: (lang: string, slug: string) => get<PublicPageDetail>(`/${lang}/${slug}/data/`),
} as const;
