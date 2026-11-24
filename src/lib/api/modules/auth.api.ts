import { apiClient } from '../client';

export interface CustomerLoginPayload {
  email: string;
  password?: string;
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
  register(payload: CustomerRegisterPayload) {
    return apiClient('auth/user/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Customer Login
   * POST /api/v1/auth/user/login
   */
  login(payload: CustomerLoginPayload) {
    return apiClient('auth/user/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Get Current Authenticated User Profile
   * GET /api/v1/auth/me
   */
  me(token: string) {
    return apiClient('auth/me', {
      method: 'GET',
      token,
    });
  },

  /**
   * Customer Logout
   * POST /api/v1/auth/logout
   */
  logout(token: string) {
    return apiClient('auth/logout', {
      method: 'POST',
      token,
    });
  },
};
