import { apiClient } from '../client';

export interface CmsBanner {
  id: number;
  uuid: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  badge?: string | null;
  price_note?: string | null;
  image?: string | null;
  image_url?: string | null;
  mobile_image?: string | null;
  mobile_image_url?: string | null;
  link?: string | null;
  button_text?: string | null;
  position: string;
  sort_order: number;
  is_active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface CmsHomepageData {
  seo?: {
    title?: string;
    description?: string;
    keywords?: string;
  };
  hero_banners?: CmsBanner[];
  banners?: Record<string, CmsBanner[]>;
  settings?: Record<string, unknown>;
}

export interface CmsPageItem {
  id?: number;
  uuid: string;
  title: string;
  slug: string;
  content?: string | null;
  excerpt?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  meta_keywords?: string | null;
  og_image?: string | null;
  template?: string;
  status?: string;
  is_published?: boolean;
  published_at?: string | null;
  order?: number;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export const cmsApi = {
  async getHomepage(): Promise<CmsHomepageData> {
    const res = await apiClient<ApiEnvelope<CmsHomepageData>>('cms/homepage', {
      method: 'GET',
    });
    return res?.data ?? {};
  },

  async getBannersByPosition(position: string): Promise<CmsBanner[]> {
    const res = await apiClient<ApiEnvelope<CmsBanner[]>>(
      `cms/banners/${encodeURIComponent(position)}`,
      { method: 'GET' }
    );
    return Array.isArray(res?.data) ? res.data : [];
  },

  async getAllBanners(positions?: string[]): Promise<Record<string, CmsBanner[]>> {
    const query = positions?.length ? `?positions=${encodeURIComponent(positions.join(','))}` : '';
    const res = await apiClient<ApiEnvelope<Record<string, CmsBanner[]>>>(
      `cms/banners${query}`,
      { method: 'GET' }
    );
    return res?.data ?? {};
  },

  async getPages(): Promise<CmsPageItem[]> {
    const res = await apiClient<ApiEnvelope<CmsPageItem[]>>('cms/pages', {
      method: 'GET',
    });
    return Array.isArray(res?.data) ? res.data : [];
  },

  async getPageBySlug(slug: string): Promise<CmsPageItem | null> {
    const res = await apiClient<ApiEnvelope<CmsPageItem>>(
      `cms/pages/${encodeURIComponent(slug)}`,
      { method: 'GET' }
    );
    return res?.data ?? null;
  },
};
