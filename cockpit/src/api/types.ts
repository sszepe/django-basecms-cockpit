export type Json = Record<string, unknown>;

export interface AuthUser { id: number; username: string; is_staff: boolean; is_superuser: boolean; }
export interface SessionInfo { authenticated: boolean; user?: AuthUser; }

export interface CmsPage {
  id: number; title: string; slug: string; content?: string;
  language: string; layout: "grid" | "vertical"; columns: number;
  show_title: boolean; is_published: boolean; published_at?: string | null;
  is_public: boolean; created_at?: string; updated_at?: string; preview_url: string;
}
export interface CmsBlockType {
  id: number; name: string; label: string; description: string;
  template_name: string; config_schema: Record<string, unknown>;
}
export interface CmsColumn {
  id: number; block: number; width: number; order: number;
  horizontal_align: string; vertical_align: string;
  css_class: string; background_color: string; padding: string;
}
export interface CmsAttachment {
  id: number; media_asset?: number | null; media_asset_detail?: CmsMediaAsset | null;
  external_url?: string | null; embed_code?: string; caption?: string;
  display_order: number; attachment_config: Record<string, unknown>;
}
export interface CmsBlock {
  id: number; page: number; block_type: number; block_type_detail: CmsBlockType;
  position: number; span: number; span_order: number;
  config: Record<string, unknown>; content: string;
  parent_column?: number | null; attachments: CmsAttachment[]; columns: CmsColumn[];
}
export interface CmsMediaAsset {
  id: number; title: string; kind: string; mime_type?: string; description?: string;
  source_url?: string; external_url?: string; file?: string; created_at?: string;
}
export interface NavbarItem {
  id: number; title: string; language: string; cms_page?: number | null;
  cms_page_title?: string | null; external_url?: string | null;
  sort_order: number; parent?: number | null; is_public: boolean; level: number;
}
export interface CmsPageVersion {
  id: number; page: number; version_number: number; title: string;
  created_at: string; created_by?: number | null;
  created_by_username?: string; change_summary: string;
}
