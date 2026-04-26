export const routes = {
  cmsPages: "/cockpit/cms-pages",
  cmsPageNew: "/cockpit/cms-pages/new",
  cmsPageEditor: (id: number) => `/cockpit/cms-pages/${id}`,
  cmsNavbar: "/cockpit/cms-navbar",
} as const;
