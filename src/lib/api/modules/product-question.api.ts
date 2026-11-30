import { apiClient } from '../client';

export interface ProductQuestionItem {
  uuid: string;
  question: string;
  answer: string | null;
  status: 'pending' | 'answered' | 'hidden';
  is_public: boolean;
  helpful_count: number;
  asker_name: string;
  answered_by_role: 'vendor' | 'admin' | null;
  answered_by_name: string | null;
  is_seller_answer: boolean;
  is_admin_fallback: boolean;
  response_seconds: number | null;
  waiting_seconds: number | null;
  is_overdue_24h: boolean;
  answered_at: string | null;
  created_at: string;
}

export interface ProductQuestionSummary {
  total: number;
  answered: number;
  pending: number;
  avg_response_seconds: number | null;
}

export interface ProductQuestionPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export interface ProductQuestionsListResponse {
  success: boolean;
  data: ProductQuestionItem[];
  summary: ProductQuestionSummary;
  pagination: ProductQuestionPagination;
}

export interface ProductQuestionAskResponse {
  success: boolean;
  message?: string;
  data: ProductQuestionItem;
}

export interface ProductQuestionHelpfulResponse {
  success: boolean;
  message?: string;
  data: {
    voted: boolean;
    helpful_count: number;
  };
}

export interface ProductQuestionListParams {
  search?: string;
  page?: number;
  per_page?: number;
}

export const productQuestionApi = {
  /**
   * Fetch public paginated Q&As for a product by slug.
   * GET /api/v1/products/:slug/questions
   */
  list(
    slug: string,
    params?: ProductQuestionListParams
  ): Promise<ProductQuestionsListResponse> {
    const query = new URLSearchParams();
    if (params?.search?.trim()) query.set('search', params.search.trim());
    if (params?.page) query.set('page', String(params.page));
    if (params?.per_page) query.set('per_page', String(params.per_page));
    const qs = query.toString();

    return apiClient<ProductQuestionsListResponse>(
      `products/${encodeURIComponent(slug)}/questions${qs ? `?${qs}` : ''}`
    );
  },

  /**
   * Submit a customer question for a product (requires authenticated customer).
   * POST /api/v1/products/:slug/questions
   */
  ask(
    token: string,
    slug: string,
    payload: { question: string; asker_name?: string }
  ): Promise<ProductQuestionAskResponse> {
    return apiClient<ProductQuestionAskResponse>(
      `products/${encodeURIComponent(slug)}/questions`,
      {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * Mark a question/answer pair as helpful.
   * POST /api/v1/product-questions/:uuid/helpful
   */
  voteHelpful(
    uuid: string,
    token?: string | null
  ): Promise<ProductQuestionHelpfulResponse> {
    return apiClient<ProductQuestionHelpfulResponse>(
      `product-questions/${encodeURIComponent(uuid)}/helpful`,
      {
        method: 'POST',
        ...(token ? { token } : {}),
      }
    );
  },
};
