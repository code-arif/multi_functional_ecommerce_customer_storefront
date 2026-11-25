import { apiClient } from '../client';
import {
  ApiSuccessResponse,
  AuthResponseData,
  AuthUser,
  ResetPasswordPayload,
  UpdateProfilePayload,
} from '@/types/auth';

export interface CustomerLoginPayload {
  email: string;
  password: string;
  device_name?: string;
}

export interface CustomerRegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
}

export const authApi = {
  /**
   * Customer Registration
   * POST /api/v1/auth/user/register
   */
  register(payload: CustomerRegisterPayload): Promise<ApiSuccessResponse<AuthResponseData>> {
    return apiClient<ApiSuccessResponse<AuthResponseData>>('auth/user/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Customer Login
   * POST /api/v1/auth/user/login
   */
  login(payload: CustomerLoginPayload): Promise<ApiSuccessResponse<AuthResponseData>> {
    return apiClient<ApiSuccessResponse<AuthResponseData>>('auth/user/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Get Current Authenticated User Profile
   * GET /api/v1/auth/me
   */
  me(token: string): Promise<ApiSuccessResponse<AuthUser>> {
    return apiClient<ApiSuccessResponse<AuthUser>>('auth/me', {
      method: 'GET',
      token,
    });
  },

  /**
   * Update Authenticated User Profile & Password
   * PUT /api/v1/auth/profile
   */
  updateProfile(
    token: string,
    payload: UpdateProfilePayload
  ): Promise<ApiSuccessResponse<AuthUser>> {
    return apiClient<ApiSuccessResponse<AuthUser>>('auth/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    });
  },

  /**
   * Update Authenticated User Avatar
   * POST /api/v1/auth/avatar
   */
  updateAvatar(
    token: string,
    file: File
  ): Promise<ApiSuccessResponse<{ avatar_url: string }>> {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiClient<ApiSuccessResponse<{ avatar_url: string }>>('auth/avatar', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  /**
   * Send Password Reset OTP
   * POST /api/v1/auth/password/forgot
   */
  forgotPassword(email: string): Promise<ApiSuccessResponse<null>> {
    return apiClient<ApiSuccessResponse<null>>('auth/password/forgot', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Reset Password with OTP
   * POST /api/v1/auth/password/reset
   */
  resetPassword(payload: ResetPasswordPayload): Promise<ApiSuccessResponse<null>> {
    return apiClient<ApiSuccessResponse<null>>('auth/password/reset', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Customer Logout (Current Session)
   * POST /api/v1/auth/logout
   */
  logout(token: string): Promise<ApiSuccessResponse<null>> {
    return apiClient<ApiSuccessResponse<null>>('auth/logout', {
      method: 'POST',
      token,
    });
  },

  /**
   * Customer Logout All Devices
   * POST /api/v1/auth/logout-all
   */
  logoutAll(token: string): Promise<ApiSuccessResponse<null>> {
    return apiClient<ApiSuccessResponse<null>>('auth/logout-all', {
      method: 'POST',
      token,
    });
  },
};
