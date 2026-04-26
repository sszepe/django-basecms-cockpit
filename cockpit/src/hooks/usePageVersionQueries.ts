import { useMutation, useQuery } from "@tanstack/react-query";
import { apiFetch, type CmsPageVersion } from "../api/client";
import { queryClient, cmsQueryKeys } from "../lib/queryClient";

export type { CmsPageVersion };

export function usePageVersionsQuery(pageId?: number) {
  return useQuery({
    queryKey: pageId ? cmsQueryKeys.versions(pageId) : ["cms", "page-versions", "none"],
    queryFn: () => apiFetch<CmsPageVersion[]>(`/api/cockpit/cms/pages/${pageId}/versions/`),
    enabled: !!pageId,
  });
}
export function useCreatePageVersionMutation(pageId: number) {
  return useMutation({
    mutationFn: (payload: { change_summary?: string }) =>
      apiFetch<CmsPageVersion>(`/api/cockpit/cms/pages/${pageId}/versions/`, { method: "POST", body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.versions(pageId) }),
  });
}
export function useRestorePageVersionMutation(pageId: number) {
  return useMutation({
    mutationFn: (versionId: number) =>
      apiFetch(`/api/cockpit/cms/pages/${pageId}/versions/${versionId}/restore/`, { method: "POST", body: { confirm: true } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.versions(pageId) });
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.page(pageId) });
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) });
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.pages });
    },
  });
}
