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
