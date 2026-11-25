export interface UserVendorSummary {
  id?: number;
  uuid: string;
  shop_name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  status: 'pending' | 'active' | 'rejected' | 'suspended' | string;
  rejection_reason?: string | null;
  created_at?: string;
}

export interface AuthUser {
  id: number;
  uuid?: string;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  status: string;
  roles?: string[];
  default_address?: unknown;
  vendor?: UserVendorSummary | null;
  email_verified_at?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponseData {
  user: AuthUser;
  token: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  current_password?: string;
  password?: string;
  password_confirmation?: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  password: string;
  password_confirmation: string;
}
