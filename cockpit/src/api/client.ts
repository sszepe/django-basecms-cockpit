export type {
  AuthUser, SessionInfo, CmsPage, CmsBlockType, CmsColumn,
  CmsAttachment, CmsBlock, CmsMediaAsset, NavbarItem, CmsPageVersion, Json,
} from "./types";

import type {
  SessionInfo, CmsPage, CmsBlockType, CmsColumn, CmsAttachment,
  CmsBlock, CmsMediaAsset, NavbarItem,
} from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()!.split(";").shift() ?? null;
  return null;
}

async function ensureCsrfCookie(): Promise<void> {
  if (getCookie("csrftoken")) return;
  await fetch(`${API_BASE}/accounts/login/`, { credentials: "include" });
}

export async function apiFetch<T>(
  path: string,
  init?: Omit<RequestInit, "body"> & { body?: unknown }
): Promise<T> {
  await ensureCsrfCookie();
  const headers = new Headers(init?.headers as HeadersInit | undefined);
  const isFormData = init?.body instanceof FormData;
  if (!isFormData) headers.set("Content-Type", "application/json");
  const csrf = getCookie("csrftoken");
  if (csrf) headers.set("X-CSRFToken", csrf);
  const response = await fetch(`${API_BASE}${path}`, {
    ...init, credentials: "include", headers,
    body: init?.body === undefined ? undefined
      : isFormData ? (init.body as FormData)
      : JSON.stringify(init.body),
  });
  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`;
    try { const data: unknown = await response.json(); message = JSON.stringify(data); } catch {}
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function fetchSession(): Promise<SessionInfo> {
  return apiFetch<SessionInfo>("/api/cockpit/auth/me/");
}
export async function login(username: string, password: string): Promise<void> {
  await ensureCsrfCookie();
  const csrf = getCookie("csrftoken") ?? "";
  const body = new URLSearchParams({ username, password, csrfmiddlewaretoken: csrf, next: "/" });
  const response = await fetch(`${API_BASE}/accounts/login/`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "X-CSRFToken": csrf },
    body: body.toString(),
  });
  if (!response.ok) throw new Error("Login failed");
}
export async function logout(): Promise<void> {
  await ensureCsrfCookie();
  const csrf = getCookie("csrftoken") ?? "";
  await fetch(`${API_BASE}/accounts/logout/`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "X-CSRFToken": csrf },
    body: new URLSearchParams({ csrfmiddlewaretoken: csrf }).toString(),
  });
}

export const cmsApi = {
  pages: () => apiFetch<CmsPage[]>("/api/cockpit/cms/pages/"),
  createPage: (body: Partial<CmsPage>) => apiFetch<CmsPage>("/api/cockpit/cms/pages/", { method: "POST", body }),
  page: (id: number) => apiFetch<CmsPage>(`/api/cockpit/cms/pages/${id}/`),
  patchPage: (id: number, body: Partial<CmsPage>) => apiFetch<CmsPage>(`/api/cockpit/cms/pages/${id}/`, { method: "PATCH", body }),
  publishPage: (id: number) => apiFetch(`/api/cockpit/cms/pages/${id}/publish/`, { method: "POST" }),
  unpublishPage: (id: number) => apiFetch(`/api/cockpit/cms/pages/${id}/publish/`, { method: "DELETE" }),
  blockTypes: () => apiFetch<CmsBlockType[]>("/api/cockpit/cms/block-types/"),
  blocks: (pageId: number) => apiFetch<CmsBlock[]>(`/api/cockpit/cms/pages/${pageId}/blocks/`),
  createBlock: (pageId: number, body: Partial<CmsBlock>) =>
    apiFetch<CmsBlock>(`/api/cockpit/cms/pages/${pageId}/blocks/`, { method: "POST", body }),
  patchBlock: (id: number, body: Partial<CmsBlock>) =>
    apiFetch<CmsBlock>(`/api/cockpit/cms/blocks/${id}/`, { method: "PATCH", body }),
  deleteBlock: (id: number) => apiFetch<void>(`/api/cockpit/cms/blocks/${id}/`, { method: "DELETE" }),
  duplicateBlock: (id: number) => apiFetch<CmsBlock>(`/api/cockpit/cms/blocks/${id}/duplicate/`, { method: "POST" }),
  reorderBlocks: (pageId: number, blocks: Array<Record<string, unknown>>) =>
    apiFetch(`/api/cockpit/cms/pages/${pageId}/reorder-blocks/`, { method: "POST", body: { blocks } }),
  patchColumn: (id: number, body: Partial<CmsColumn>) =>
    apiFetch<CmsColumn>(`/api/cockpit/cms/columns/${id}/`, { method: "PATCH", body }),
  mediaAssets: (q?: string) => {
    const suffix = q ? `?q=${encodeURIComponent(q)}` : "";
    return apiFetch<CmsMediaAsset[]>(`/api/cockpit/cms/media-assets/${suffix}`);
  },
  createMediaAsset: (body: FormData) =>
    apiFetch<CmsMediaAsset>("/api/cockpit/cms/media-assets/", { method: "POST", body }),
  addAttachment: (blockId: number, body: Partial<CmsAttachment>) =>
    apiFetch<CmsAttachment>(`/api/cockpit/cms/blocks/${blockId}/attachments/`, { method: "POST", body }),
  patchAttachment: (id: number, body: Partial<CmsAttachment>) =>
    apiFetch<CmsAttachment>(`/api/cockpit/cms/attachments/${id}/`, { method: "PATCH", body }),
  deleteAttachment: (id: number) => apiFetch<void>(`/api/cockpit/cms/attachments/${id}/`, { method: "DELETE" }),
  navbarItems: (language?: string) => {
    const suffix = language ? `?language=${encodeURIComponent(language)}` : "";
    return apiFetch<NavbarItem[]>(`/api/cockpit/cms/navbar-items/${suffix}`);
  },
  createNavbarItem: (body: Partial<NavbarItem>) =>
    apiFetch<NavbarItem>("/api/cockpit/cms/navbar-items/", { method: "POST", body }),
  patchNavbarItem: (id: number, body: Partial<NavbarItem>) =>
    apiFetch<NavbarItem>(`/api/cockpit/cms/navbar-items/${id}/`, { method: "PATCH", body }),
  deleteNavbarItem: (id: number) => apiFetch<void>(`/api/cockpit/cms/navbar-items/${id}/`, { method: "DELETE" }),
} as const;
