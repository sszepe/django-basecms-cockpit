import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 10_000, refetchOnWindowFocus: false, retry: 1 },
    mutations: { retry: 0 },
  },
});

export const cmsQueryKeys = {
  pages:       ["cms", "pages"]                                       as const,
  page:        (id: number)        => ["cms", "page", id]            as const,
  blockTypes:  ["cms", "block-types"]                                 as const,
  blocks:      (pageId: number)    => ["cms", "blocks", pageId]      as const,
  mediaAssets: (q?: string)        => ["cms", "media-assets", q ?? ""] as const,
  navbarItems: (language?: string) => ["cms", "navbar-items", language ?? "all"] as const,
  versions:    (pageId: number)    => ["cms", "page-versions", pageId] as const,
};
