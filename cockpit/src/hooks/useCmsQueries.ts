import { useMutation, useQuery } from "@tanstack/react-query";
import { cmsApi, type CmsPage, type NavbarItem } from "../api/client";
import { queryClient, cmsQueryKeys } from "../lib/queryClient";

export function usePagesQuery() {
  return useQuery({ queryKey: cmsQueryKeys.pages, queryFn: () => cmsApi.pages() });
}
export function usePageQuery(id?: number) {
  return useQuery({
    queryKey: id ? cmsQueryKeys.page(id) : ["cms", "page", "none"],
    queryFn: () => cmsApi.page(id!), enabled: !!id,
  });
}
export function useBlockTypesQuery() {
  return useQuery({ queryKey: cmsQueryKeys.blockTypes, queryFn: () => cmsApi.blockTypes() });
}
export function useBlocksQuery(pageId?: number) {
  return useQuery({
    queryKey: pageId ? cmsQueryKeys.blocks(pageId) : ["cms", "blocks", "none"],
    queryFn: () => cmsApi.blocks(pageId!), enabled: !!pageId,
  });
}
export function useNavbarItemsQuery(language?: string) {
  return useQuery({
    queryKey: cmsQueryKeys.navbarItems(language),
    queryFn: () => cmsApi.navbarItems(language),
  });
}
export function useMediaAssetsQuery(q?: string) {
  return useQuery({ queryKey: cmsQueryKeys.mediaAssets(q), queryFn: () => cmsApi.mediaAssets(q) });
}
export function useCreatePageMutation() {
  return useMutation({
    mutationFn: (payload: Partial<CmsPage>) => cmsApi.createPage(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.pages }),
  });
}
export function usePatchPageMutation(pageId?: number) {
  return useMutation({
    mutationFn: (payload: Partial<CmsPage>) => cmsApi.patchPage(pageId!, payload),
    onSuccess: () => {
      if (pageId) queryClient.invalidateQueries({ queryKey: cmsQueryKeys.page(pageId) });
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.pages });
    },
  });
}
export function usePublishPageMutation() {
  return useMutation({
    mutationFn: ({ id, isPublished }: { id: number; isPublished: boolean }) =>
      isPublished ? cmsApi.unpublishPage(id) : cmsApi.publishPage(id),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.pages });
      queryClient.invalidateQueries({ queryKey: cmsQueryKeys.page(variables.id) });
    },
  });
}
export function useCreateBlockMutation(pageId: number) {
  return useMutation({
    mutationFn: (payload: Parameters<typeof cmsApi.createBlock>[1]) => cmsApi.createBlock(pageId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function usePatchBlockMutation(pageId: number) {
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Parameters<typeof cmsApi.patchBlock>[1] }) =>
      cmsApi.patchBlock(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function useDeleteBlockMutation(pageId: number) {
  return useMutation({
    mutationFn: (id: number) => cmsApi.deleteBlock(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function useDuplicateBlockMutation(pageId: number) {
  return useMutation({
    mutationFn: (id: number) => cmsApi.duplicateBlock(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function useReorderBlocksMutation(pageId: number) {
  return useMutation({
    mutationFn: (blocks: Array<Record<string, unknown>>) => cmsApi.reorderBlocks(pageId, blocks),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function useAddAttachmentMutation(pageId: number) {
  return useMutation({
    mutationFn: ({ blockId, body }: { blockId: number; body: Parameters<typeof cmsApi.addAttachment>[1] }) =>
      cmsApi.addAttachment(blockId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function useDeleteAttachmentMutation(pageId: number) {
  return useMutation({
    mutationFn: (id: number) => cmsApi.deleteAttachment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.blocks(pageId) }),
  });
}
export function useCreateMediaAssetMutation() {
  return useMutation({ mutationFn: (body: FormData) => cmsApi.createMediaAsset(body) });
}
export function useCreateNavbarItemMutation(language?: string) {
  return useMutation({
    mutationFn: (payload: Partial<NavbarItem>) => cmsApi.createNavbarItem(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.navbarItems(language) }),
  });
}
export function usePatchNavbarItemMutation(language?: string) {
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<NavbarItem> }) =>
      cmsApi.patchNavbarItem(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.navbarItems(language) }),
  });
}
export function useDeleteNavbarItemMutation(language?: string) {
  return useMutation({
    mutationFn: (id: number) => cmsApi.deleteNavbarItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsQueryKeys.navbarItems(language) }),
  });
}
